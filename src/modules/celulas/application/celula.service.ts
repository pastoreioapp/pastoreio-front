import type { Celula } from "../domain/celula";
import { isCategoriaCelula } from "../domain/categoria-celula";
import { isDiaSemana } from "../domain/dia-semana";
import { PapelCelula } from "../domain/papel-celula";
import { parseStatusCelula, StatusCelula } from "../domain/status-celula";
import { executarComCompensacao } from "@/shared/lib/compensacao";
import type { CelulaRepository } from "../infra/celula.repository";
import type {
  CelulaDetalheDto,
  CelulaListItemDto,
  CreateCelulaDto,
  GrupoListItemDto,
  UpdateCelulaDto,
} from "./dtos";
import type { MembrosCelulaService } from "./membros-celula.service";

function textoOpcional(valor: string | null | undefined): string | null {
  const texto = valor?.trim() ?? "";
  return texto === "" ? null : texto;
}

function grupoIdOpcional(valor: number | null | undefined): number | null {
  if (valor == null) return null;
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error("Grupo inválido.");
  }
  return valor;
}

export class CelulaService {
  constructor(
    private readonly repo: CelulaRepository,
    private readonly membrosCelulaService: MembrosCelulaService,
  ) {}

  async list(): Promise<CelulaListItemDto[]> {
    return this.repo.findAll();
  }

  async get(id: number): Promise<CelulaDetalheDto> {
    return this.repo.findById(id);
  }

  async listGrupos(): Promise<GrupoListItemDto[]> {
    return this.repo.findGrupos();
  }

  async create(dto: CreateCelulaDto, criadoPor: string): Promise<Celula> {
    const dados = await this.validarDados(dto);
    const liderMembroIds = this.idsLideresDoCadastro(dto);

    const statusPedido =
      dto.status != null
        ? parseStatusCelula(dto.status)
        : liderMembroIds.length > 0
          ? StatusCelula.ATIVA
          : StatusCelula.INATIVA;

    if (statusPedido == null) {
      throw new Error("Status da célula inválido.");
    }

    if (statusPedido === StatusCelula.EM_MULTIPLICACAO) {
      throw new Error(
        "A célula não pode ser criada em multiplicação.",
      );
    }

    if (statusPedido === StatusCelula.ATIVA && liderMembroIds.length === 0) {
      throw new Error("Não é possível criar uma célula ativa sem líder.");
    }

    for (const liderMembroId of liderMembroIds) {
      await this.membrosCelulaService.assertPodeLiderar(liderMembroId);
    }

    const now = new Date().toISOString();
    let celulaCriada: Celula | null = null;

    await executarComCompensacao([
      {
        executar: async () => {
          celulaCriada = await this.repo.save({
            id: 0,
            grupoId: dados.grupoId,
            nome: dados.nome,
            categoria: dados.categoria,
            diaSemana: dados.diaSemana,
            horario: dados.horario,
            local: dados.local,
            status: StatusCelula.INATIVA,
            criadoEm: now,
            criadoPor,
            atualizadoEm: null,
            atualizadoPor: null,
            deletado: false,
          });
        },
        desfazer: async () => {
          if (celulaCriada) {
            await this.repo.excluir(celulaCriada.id, criadoPor);
          }
        },
      },
      ...(liderMembroIds.length > 0
        ? [
            {
              executar: async () => {
                if (!celulaCriada) {
                  throw new Error("Não foi possível criar a célula");
                }
                for (const liderMembroId of liderMembroIds) {
                  await this.membrosCelulaService.vincularLider(
                    celulaCriada.id,
                    liderMembroId,
                    criadoPor,
                  );
                }
              },
              desfazer: async () => {
                if (!celulaCriada) return;
                const membros =
                  await this.membrosCelulaService.listTodosMembros(
                    celulaCriada.id,
                  );
                for (const membro of membros) {
                  if (membro.funcao === PapelCelula.LIDER_CELULA) {
                    await this.membrosCelulaService.desvincular(
                      membro.vinculoId,
                      criadoPor,
                    );
                  }
                }
              },
            },
          ]
        : []),
      ...(statusPedido === StatusCelula.ATIVA
        ? [
            {
              executar: async () => {
                if (!celulaCriada) {
                  throw new Error("Não foi possível criar a célula");
                }
                celulaCriada = await this.repo.alterarStatus(
                  celulaCriada.id,
                  StatusCelula.ATIVA,
                  StatusCelula.INATIVA,
                  criadoPor,
                );
              },
              desfazer: async () => {
                if (celulaCriada) {
                  celulaCriada = await this.repo.alterarStatus(
                    celulaCriada.id,
                    StatusCelula.INATIVA,
                    StatusCelula.ATIVA,
                    criadoPor,
                  );
                }
              },
            },
          ]
        : []),
    ]);

    if (!celulaCriada) {
      throw new Error("Não foi possível criar a célula");
    }

    return celulaCriada;
  }

  async update(
    id: number,
    dto: UpdateCelulaDto,
    atualizadoPor: string,
  ): Promise<Celula> {
    await this.repo.findEntityById(id);
    const dados = await this.validarDados(dto);
    return this.repo.update(id, dados, atualizadoPor);
  }

  async alterarStatus(
    id: number,
    statusRaw: string,
    atualizadoPor: string,
  ): Promise<Celula> {
    const novoStatus = parseStatusCelula(statusRaw);
    if (
      novoStatus !== StatusCelula.ATIVA &&
      novoStatus !== StatusCelula.INATIVA
    ) {
      throw new Error("A Secretaria só pode ativar ou inativar a célula.");
    }

    const celula = await this.repo.findEntityById(id);
    if (celula.status === novoStatus) {
      return celula;
    }

    if (novoStatus === StatusCelula.ATIVA) {
      if (celula.status === StatusCelula.EM_MULTIPLICACAO) {
        throw new Error(
          "Não é possível ativar a célula enquanto houver solicitação de multiplicação em análise.",
        );
      }
      const temLider = await this.temLiderAtivo(id);
      if (!temLider) {
        throw new Error("Não é possível ativar uma célula sem líder.");
      }
    }

    if (novoStatus === StatusCelula.INATIVA) {
      const pendente =
        celula.status === StatusCelula.EM_MULTIPLICACAO ||
        (await this.repo.existeSolicitacaoEmAnalise(id));
      if (pendente) {
        throw new Error(
          "Não é possível inativar a célula enquanto houver solicitação de multiplicação em análise.",
        );
      }
    }

    return this.repo.alterarStatus(
      id,
      novoStatus,
      celula.status,
      atualizadoPor,
    );
  }

  async excluir(id: number, atualizadoPor: string): Promise<void> {
    const celula = await this.repo.findEntityById(id);

    if (celula.status !== StatusCelula.INATIVA) {
      throw new Error("Só é possível excluir uma célula inativa.");
    }

    const membros = await this.membrosCelulaService.listTodosMembros(id);
    if (membros.length > 0) {
      throw new Error(
        "Não é possível excluir a célula enquanto houver vínculos ativos. Transfira ou encerre os vínculos antes.",
      );
    }

    await this.repo.excluir(id, atualizadoPor);
  }

  private async validarDados(dto: {
    nome: string;
    categoria: string;
    grupoId?: number | null;
    diaSemana?: string | null;
    horario?: string | null;
    local?: string | null;
  }): Promise<{
    nome: string;
    categoria: string;
    grupoId: number | null;
    diaSemana: string | null;
    horario: string | null;
    local: string | null;
  }> {
    const nome = dto.nome.trim();
    if (!nome) {
      throw new Error("Informe o nome da célula.");
    }

    if (!isCategoriaCelula(dto.categoria)) {
      throw new Error("Informe a categoria da célula.");
    }

    const diaSemana = textoOpcional(dto.diaSemana);
    if (diaSemana != null && !isDiaSemana(diaSemana)) {
      throw new Error("Dia da semana inválido.");
    }

    const grupoId = grupoIdOpcional(dto.grupoId);
    if (grupoId != null) {
      const grupos = await this.repo.findGrupos();
      if (!grupos.some((grupo) => grupo.id === grupoId)) {
        throw new Error("Grupo inválido.");
      }
    }

    return {
      nome,
      categoria: dto.categoria,
      grupoId,
      diaSemana,
      horario: textoOpcional(dto.horario),
      local: textoOpcional(dto.local),
    };
  }

  private idsLideresDoCadastro(dto: CreateCelulaDto): number[] {
    const ids = [
      ...(dto.liderMembroIds ?? []),
      ...(dto.liderMembroId != null ? [dto.liderMembroId] : []),
    ];
    const unicos: number[] = [];

    for (const id of ids) {
      if (!Number.isFinite(id) || id <= 0) {
        throw new Error("Líder inválido.");
      }
      if (!unicos.includes(id)) {
        unicos.push(id);
      }
    }

    return unicos;
  }

  private async temLiderAtivo(celulaId: number): Promise<boolean> {
    const membros = await this.membrosCelulaService.listTodosMembros(celulaId);
    return membros.some((membro) => membro.funcao === PapelCelula.LIDER_CELULA);
  }
}
