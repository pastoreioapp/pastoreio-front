import { MembrosCelulaService } from "@/modules/celulas/application/membros-celula.service";
import {
  isPapelLiderancaCelula,
  PapelCelula,
  papelContaComoMembro,
  papelEfetivoNaCelula,
} from "@/modules/celulas/domain/papel-celula";
import { StatusCelula } from "@/modules/celulas/domain/status-celula";
import type { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import type { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import type {
  GravacaoVinculoLote,
  VinculoCelulaCompleto,
} from "@/modules/celulas/infra/membros-celula.types";
import { executarComCompensacao } from "@/shared/lib/compensacao";
import {
  parseStatusMultiplicacao,
  StatusMultiplicacao,
} from "../domain/status-multiplicacao";
import type { MultiplicacaoRepository } from "../infra/multiplicacao.repository";
import type { MultiplicacaoConsulta } from "../infra/multiplicacao.types";
import type {
  CreateMultiplicacaoDto,
  MultiplicacaoEmAnaliseDto,
  MultiplicacaoListItemDto,
  UpdateMultiplicacaoDto,
} from "./dtos";

function agora(): string {
  return new Date().toISOString();
}

function hoje(): string {
  return new Date().toISOString().split("T")[0];
}

function nomeParticipante(
  membroId: number,
  nomes: Map<number, string | null>,
): string {
  const nome = nomes.get(membroId)?.trim();
  return nome && nome.length > 0 ? nome : `membro #${membroId}`;
}

function idsLideresDoDto(dto: CreateMultiplicacaoDto): number[] {
  const ids = [
    ...(dto.liderMembroIds ?? []),
    ...(dto.liderMembroId != null ? [dto.liderMembroId] : []),
  ];
  const unicos: number[] = [];
  for (const id of ids) {
    if (!Number.isFinite(id) || id <= 0) {
      throw new Error("Líder da nova célula inválido.");
    }
    if (!unicos.includes(id)) {
      unicos.push(id);
    }
  }
  return unicos;
}

function idsLideresIndicados(
  liderMembroId: number | null,
  participantes: MultiplicacaoListItemDto["membros"],
): number[] {
  const marcados = participantes
    .filter((membro) => membro.liderNovaCelula)
    .map((membro) => membro.membroId);
  if (marcados.length > 0) {
    return Array.from(new Set(marcados));
  }
  return liderMembroId != null ? [liderMembroId] : [];
}

export class MultiplicacaoService {
  constructor(
    private readonly repo: MultiplicacaoRepository,
    private readonly celulaRepo: CelulaRepository,
    private readonly membrosCelulaRepo: MembrosCelulaRepository,
    private readonly membrosCelulaService: MembrosCelulaService,
  ) {}

  async list(celulaOrigemId: number): Promise<MultiplicacaoListItemDto[]> {
    if (!Number.isFinite(celulaOrigemId)) {
      throw new Error("Célula de origem inválida.");
    }

    return this.repo.listByCelulaOrigemId(celulaOrigemId);
  }

  async listEmAnalise(): Promise<MultiplicacaoEmAnaliseDto[]> {
    return this.repo.listEmAnalise();
  }

  async create(
    dto: CreateMultiplicacaoDto,
    auditUserId: string,
  ): Promise<{ id: number; celulaDestinoId: number | null }> {
    validateMultiplicacaoDto(dto);
    const liderMembroIds = idsLideresDoDto(dto);
    const liderPrincipalId = liderMembroIds[0];
    if (liderPrincipalId == null) {
      throw new Error("Informe ao menos um líder da nova célula.");
    }
    await this.assertLideresElegiveis(liderMembroIds, dto.celulaOrigemId);

    const now = agora();
    const multiplicacaoId = await this.repo.createMultiplicacao({
      celula_origem_id: dto.celulaOrigemId,
      celula_destino_id: null,
      nome_celula_destino: dto.nomeCelulaDestino.trim(),
      lider_membro_id: liderPrincipalId,
      data_multiplicacao: dto.dataMultiplicacao || null,
      status_multiplicacao: StatusMultiplicacao.EM_PLANEJAMENTO,
      observacoes: dto.observacoes?.trim() || null,
      deletado: false,
      criado_em: now,
      criado_por: auditUserId,
    });

    await this.repo.createMultiplicacaoMembros(
      dto.membros.map((membro) => ({
        multiplicacao_id: multiplicacaoId,
        membro_id: membro.membroId,
        papel_celula: membro.papelCelula ?? null,
        lider_nova_celula: liderMembroIds.includes(membro.membroId),
        observacoes: membro.observacoes?.trim() || null,
        deletado: false,
        criado_em: now,
        criado_por: auditUserId,
      })),
    );

    return { id: multiplicacaoId, celulaDestinoId: null };
  }

  async update(dto: UpdateMultiplicacaoDto, auditUserId: string): Promise<void> {
    if (!Number.isFinite(dto.id)) {
      throw new Error("Multiplicação inválida.");
    }

    validateMultiplicacaoDto(dto);
    const liderMembroIds = idsLideresDoDto(dto);
    const liderPrincipalId = liderMembroIds[0];
    if (liderPrincipalId == null) {
      throw new Error("Informe ao menos um líder da nova célula.");
    }
    await this.assertLideresElegiveis(liderMembroIds, dto.celulaOrigemId);

    const multiplicacao = await this.getMultiplicacaoDaOrigem(
      dto.id,
      dto.celulaOrigemId,
    );

    if (
      parseStatusMultiplicacao(multiplicacao.statusMultiplicacao) !==
      StatusMultiplicacao.EM_PLANEJAMENTO
    ) {
      throw new Error("Somente multiplicações em planejamento podem ser editadas.");
    }

    const now = agora();
    await this.repo.updateMultiplicacao(dto.id, dto.celulaOrigemId, {
      nome_celula_destino: dto.nomeCelulaDestino.trim(),
      lider_membro_id: liderPrincipalId,
      data_multiplicacao: dto.dataMultiplicacao || null,
      observacoes: dto.observacoes?.trim() || null,
      atualizado_em: now,
      atualizado_por: auditUserId,
    });

    await this.repo.replaceMultiplicacaoMembros(
      dto.id,
      dto.membros.map((membro) => ({
        multiplicacao_id: dto.id,
        membro_id: membro.membroId,
        papel_celula: membro.papelCelula ?? null,
        lider_nova_celula: liderMembroIds.includes(membro.membroId),
        observacoes: membro.observacoes?.trim() || null,
        deletado: false,
        criado_em: now,
        criado_por: auditUserId,
      })),
      auditUserId,
    );
  }

  async solicitarAnalise(
    multiplicacaoId: number,
    celulaOrigemId: number,
    auditUserId: string,
  ): Promise<void> {
    const multiplicacao = await this.getMultiplicacaoDaOrigem(
      multiplicacaoId,
      celulaOrigemId,
    );
    const status = parseStatusMultiplicacao(multiplicacao.statusMultiplicacao);

    if (status !== StatusMultiplicacao.EM_PLANEJAMENTO) {
      throw new Error(
        "Somente multiplicações em planejamento podem ser enviadas para análise.",
      );
    }

    const origem = await this.celulaRepo.findEntityById(celulaOrigemId);
    if (origem.status !== StatusCelula.ATIVA) {
      throw new Error(
        "A célula precisa estar ativa para enviar a multiplicação para análise.",
      );
    }

    if (await this.repo.existeEmAnalise(celulaOrigemId)) {
      throw new Error(
        "Já existe uma solicitação de multiplicação em análise para esta célula.",
      );
    }

    await this.validarParticipantesNaOrigem(multiplicacao);

    const now = agora();
    await executarComCompensacao([
      {
        executar: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            celulaOrigemId,
            StatusMultiplicacao.EM_PLANEJAMENTO,
            {
              status_multiplicacao: StatusMultiplicacao.EM_ANALISE,
              motivo_rejeicao: null,
              atualizado_em: now,
              atualizado_por: auditUserId,
            },
          );
        },
        desfazer: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            celulaOrigemId,
            StatusMultiplicacao.EM_ANALISE,
            {
              status_multiplicacao: StatusMultiplicacao.EM_PLANEJAMENTO,
              motivo_rejeicao: multiplicacao.motivoRejeicao,
              atualizado_em: agora(),
              atualizado_por: auditUserId,
            },
          );
        },
      },
      {
        executar: async () => {
          await this.celulaRepo.alterarStatus(
            celulaOrigemId,
            StatusCelula.EM_MULTIPLICACAO,
            StatusCelula.ATIVA,
            auditUserId,
          );
        },
        desfazer: async () => {
          await this.celulaRepo.alterarStatus(
            celulaOrigemId,
            StatusCelula.ATIVA,
            StatusCelula.EM_MULTIPLICACAO,
            auditUserId,
          );
        },
      },
    ]);
  }

  async rejeitar(
    multiplicacaoId: number,
    motivoRaw: string,
    auditUserId: string,
  ): Promise<void> {
    const motivo = motivoRaw.trim();
    if (!motivo) {
      throw new Error("Informe o motivo da rejeição.");
    }

    const multiplicacao = await this.getMultiplicacao(multiplicacaoId);
    const status = parseStatusMultiplicacao(multiplicacao.statusMultiplicacao);
    if (status !== StatusMultiplicacao.EM_ANALISE) {
      throw new Error("Somente multiplicações em análise podem ser rejeitadas.");
    }

    if (multiplicacao.celulaDestinoId != null) {
      throw new Error(
        "Esta multiplicação já possui uma aprovação em andamento e não pode ser rejeitada.",
      );
    }

    const origem = await this.celulaRepo.findEntityById(
      multiplicacao.celulaOrigemId,
    );
    if (origem.status !== StatusCelula.EM_MULTIPLICACAO) {
      throw new Error(
        "A célula de origem precisa estar em multiplicação para rejeitar a solicitação.",
      );
    }

    const now = agora();

    await executarComCompensacao([
      {
        executar: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            multiplicacao.celulaOrigemId,
            StatusMultiplicacao.EM_ANALISE,
            {
              status_multiplicacao: StatusMultiplicacao.EM_PLANEJAMENTO,
              motivo_rejeicao: motivo,
              decidido_em: now,
              decidido_por: auditUserId,
              atualizado_em: now,
              atualizado_por: auditUserId,
            },
          );
        },
        desfazer: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            multiplicacao.celulaOrigemId,
            StatusMultiplicacao.EM_PLANEJAMENTO,
            {
              status_multiplicacao: StatusMultiplicacao.EM_ANALISE,
              motivo_rejeicao: multiplicacao.motivoRejeicao,
              decidido_em: multiplicacao.decididoEm,
              decidido_por: multiplicacao.decididoPor,
              atualizado_em: agora(),
              atualizado_por: auditUserId,
            },
          );
        },
      },
      {
        executar: async () => {
          await this.celulaRepo.alterarStatus(
            origem.id,
            StatusCelula.ATIVA,
            StatusCelula.EM_MULTIPLICACAO,
            auditUserId,
          );
        },
        desfazer: async () => {
          await this.celulaRepo.alterarStatus(
            origem.id,
            StatusCelula.EM_MULTIPLICACAO,
            StatusCelula.ATIVA,
            auditUserId,
          );
        },
      },
    ]);
  }

  async aprovar(multiplicacaoId: number, auditUserId: string): Promise<void> {
    const plano = await this.validarAprovacao(multiplicacaoId);
    const now = agora();
    const dataHoje = hoje();

    let celulaDestinoId: number | null = null;
    let vinculosOrigem: VinculoCelulaCompleto[] = [];
    let loteAplicado: GravacaoVinculoLote[] = [];

    await executarComCompensacao([
      {
        executar: async () => {
          const criada = await this.celulaRepo.save({
            id: 0,
            grupoId: plano.origem.grupoId,
            nome: plano.nomeCelulaDestino,
            categoria: plano.origem.categoria,
            diaSemana: null,
            horario: null,
            local: null,
            status: StatusCelula.INATIVA,
            criadoEm: now,
            criadoPor: auditUserId,
            atualizadoEm: null,
            atualizadoPor: null,
            deletado: false,
          });
          celulaDestinoId = criada.id;
        },
        desfazer: async () => {
          if (celulaDestinoId != null) {
            await this.celulaRepo.excluir(celulaDestinoId, auditUserId);
          }
        },
      },
      {
        executar: async () => {
          if (celulaDestinoId == null) {
            throw new Error("Não foi possível criar a nova célula.");
          }
          await this.repo.preencherCelulaDestinoSeNulo(
            multiplicacaoId,
            plano.origem.id,
            celulaDestinoId,
            auditUserId,
          );
        },
        desfazer: async () => {
          if (celulaDestinoId != null) {
            await this.repo.limparCelulaDestino(
              multiplicacaoId,
              plano.origem.id,
              celulaDestinoId,
              auditUserId,
            );
          }
        },
      },
      {
        executar: async () => {
          if (celulaDestinoId == null) {
            throw new Error("Não foi possível criar a nova célula.");
          }

          vinculosOrigem = plano.vinculosOrigem;
          loteAplicado = this.montarLoteAprovacao(
            vinculosOrigem,
            plano.participantes,
            plano.liderMembroIds,
            celulaDestinoId,
            auditUserId,
            now,
            dataHoje,
          );
          await this.membrosCelulaRepo.gravarVinculosEmLote(loteAplicado);
        },
        desfazer: async () => {
          if (celulaDestinoId == null) return;
          const loteDesfazer: GravacaoVinculoLote[] = [];

          for (const vinculo of vinculosOrigem) {
            loteDesfazer.push({
              id: vinculo.id,
              celulaId: vinculo.celulaId,
              membroId: vinculo.membroId,
              papelCelula: papelEfetivoNaCelula(vinculo.papelCelula),
              dataEntrada: vinculo.dataEntrada,
              dataSaida: null,
              desvinculadoPor: null,
              deletado: vinculo.deletado,
              criadoEm: vinculo.criadoEm,
              criadoPor: vinculo.criadoPor,
              atualizadoEm: agora(),
              atualizadoPor: auditUserId,
            });
          }

          for (const participante of plano.participantes) {
            const destino =
              await this.membrosCelulaRepo.findVinculoAtivoNaCelula(
                celulaDestinoId,
                participante.membroId,
              );
            if (!destino) continue;
            loteDesfazer.push({
              id: destino.id,
              celulaId: destino.celulaId,
              membroId: destino.membroId,
              papelCelula: papelEfetivoNaCelula(destino.papelCelula),
              dataEntrada: destino.dataEntrada,
              dataSaida: dataHoje,
              desvinculadoPor: auditUserId,
              deletado: true,
              criadoEm: destino.criadoEm,
              criadoPor: destino.criadoPor,
              atualizadoEm: agora(),
              atualizadoPor: auditUserId,
            });
          }

          await this.membrosCelulaRepo.gravarVinculosEmLote(loteDesfazer);
        },
      },
      {
        executar: async () => {
          if (celulaDestinoId == null) {
            throw new Error("Não foi possível criar a nova célula.");
          }
          await this.celulaRepo.alterarStatus(
            celulaDestinoId,
            StatusCelula.ATIVA,
            StatusCelula.INATIVA,
            auditUserId,
          );
        },
        desfazer: async () => {
          if (celulaDestinoId == null) return;
          await this.celulaRepo.alterarStatus(
            celulaDestinoId,
            StatusCelula.INATIVA,
            StatusCelula.ATIVA,
            auditUserId,
          );
        },
      },
      {
        executar: async () => {
          await this.celulaRepo.alterarStatus(
            plano.origem.id,
            StatusCelula.ATIVA,
            StatusCelula.EM_MULTIPLICACAO,
            auditUserId,
          );
        },
        desfazer: async () => {
          await this.celulaRepo.alterarStatus(
            plano.origem.id,
            StatusCelula.EM_MULTIPLICACAO,
            StatusCelula.ATIVA,
            auditUserId,
          );
        },
      },
      {
        executar: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            plano.origem.id,
            StatusMultiplicacao.EM_ANALISE,
            {
              status_multiplicacao: StatusMultiplicacao.FINALIZADA,
              celula_destino_id: celulaDestinoId,
              motivo_rejeicao: null,
              decidido_em: now,
              decidido_por: auditUserId,
              atualizado_em: now,
              atualizado_por: auditUserId,
            },
          );
        },
        desfazer: async () => {
          await this.repo.updateStatus(
            multiplicacaoId,
            plano.origem.id,
            StatusMultiplicacao.FINALIZADA,
            {
              status_multiplicacao: StatusMultiplicacao.EM_ANALISE,
              celula_destino_id: celulaDestinoId,
              motivo_rejeicao: plano.multiplicacao.motivoRejeicao,
              decidido_em: plano.multiplicacao.decididoEm,
              decidido_por: plano.multiplicacao.decididoPor,
              atualizado_em: agora(),
              atualizado_por: auditUserId,
            },
          );
        },
      },
    ]);
  }

  async delete(
    multiplicacaoId: number,
    celulaOrigemId: number,
    auditUserId: string,
  ): Promise<void> {
    const multiplicacao = await this.getMultiplicacaoDaOrigem(
      multiplicacaoId,
      celulaOrigemId,
    );
    const status = parseStatusMultiplicacao(multiplicacao.statusMultiplicacao);

    if (status === StatusMultiplicacao.FINALIZADA) {
      throw new Error("Uma multiplicação finalizada não pode ser excluída.");
    }

    if (
      status !== StatusMultiplicacao.EM_PLANEJAMENTO &&
      status !== StatusMultiplicacao.EM_ANALISE
    ) {
      throw new Error(
        "Somente multiplicações em planejamento ou em análise podem ser excluídas.",
      );
    }

    const origem = await this.celulaRepo.findEntityById(celulaOrigemId);
    const estavaEmAnalise = status === StatusMultiplicacao.EM_ANALISE;

    await executarComCompensacao([
      {
        executar: async () => {
          await this.repo.softDeleteMultiplicacaoMembros(
            multiplicacaoId,
            auditUserId,
          );
        },
        desfazer: async () => {
          await this.repo.restaurarMultiplicacaoMembros(
            multiplicacaoId,
            auditUserId,
          );
        },
      },
      {
        executar: async () => {
          await this.repo.softDeleteMultiplicacao(
            multiplicacaoId,
            celulaOrigemId,
            auditUserId,
          );
        },
        desfazer: async () => {
          await this.repo.restaurarMultiplicacao(
            multiplicacaoId,
            celulaOrigemId,
            auditUserId,
          );
        },
      },
      ...(estavaEmAnalise
        ? [
            {
              executar: async () => {
                await this.celulaRepo.alterarStatus(
                  origem.id,
                  StatusCelula.ATIVA,
                  StatusCelula.EM_MULTIPLICACAO,
                  auditUserId,
                );
              },
              desfazer: async () => {
                await this.celulaRepo.alterarStatus(
                  origem.id,
                  StatusCelula.EM_MULTIPLICACAO,
                  StatusCelula.ATIVA,
                  auditUserId,
                );
              },
            },
          ]
        : []),
    ]);
  }

  private async validarAprovacao(multiplicacaoId: number): Promise<{
    multiplicacao: MultiplicacaoConsulta;
    origem: Awaited<ReturnType<CelulaRepository["findEntityById"]>>;
    nomeCelulaDestino: string;
    liderMembroIds: number[];
    participantes: MultiplicacaoListItemDto["membros"];
    vinculosOrigem: VinculoCelulaCompleto[];
  }> {
    const multiplicacao = await this.getMultiplicacao(multiplicacaoId);
    const status = parseStatusMultiplicacao(multiplicacao.statusMultiplicacao);

    if (status !== StatusMultiplicacao.EM_ANALISE) {
      throw new Error("Somente multiplicações em análise podem ser aprovadas.");
    }

    if (multiplicacao.celulaDestinoId != null) {
      throw new Error(
        "Esta multiplicação já possui uma aprovação em andamento.",
      );
    }

    const nomeCelulaDestino = multiplicacao.nomeCelulaDestino?.trim() ?? "";
    if (!nomeCelulaDestino) {
      throw new Error("Informe o nome da nova célula.");
    }

    const detalhePrevio = await this.repo.findDetalheById(multiplicacaoId);
    const liderMembroIds = idsLideresIndicados(
      multiplicacao.liderMembroId,
      detalhePrevio?.membros ?? [],
    );
    if (liderMembroIds.length === 0) {
      throw new Error("Informe ao menos um líder da nova célula.");
    }

    const origem = await this.celulaRepo.findEntityById(
      multiplicacao.celulaOrigemId,
    );
    if (origem.status !== StatusCelula.EM_MULTIPLICACAO) {
      throw new Error(
        "A célula de origem precisa estar em multiplicação para aprovar a solicitação.",
      );
    }

    const detalhe = detalhePrevio ?? (await this.repo.findDetalheById(multiplicacaoId));
    const participantes = detalhe?.membros ?? [];
    if (participantes.length === 0) {
      throw new Error("Selecione pelo menos um membro para multiplicar.");
    }

    const participanteIds = new Set(
      participantes.map((membro) => membro.membroId),
    );
    if (liderMembroIds.some((id) => !participanteIds.has(id))) {
      throw new Error(
        "Os líderes da nova célula devem estar entre os membros selecionados.",
      );
    }

    const nomes = new Map(
      participantes.map((membro) => [membro.membroId, membro.nome]),
    );
    const vinculosOrigem: VinculoCelulaCompleto[] = [];
    const foraDaOrigem: string[] = [];

    for (const participante of participantes) {
      const cadastro = await this.membrosCelulaRepo.findCadastroAtivo(
        participante.membroId,
      );
      if (!cadastro) {
        throw new Error(
          `O participante ${nomeParticipante(participante.membroId, nomes)} não possui cadastro ativo.`,
        );
      }

      const vinculo = await this.membrosCelulaRepo.findVinculoAtivoNaCelula(
        origem.id,
        participante.membroId,
      );
      if (!vinculo) {
        foraDaOrigem.push(nomeParticipante(participante.membroId, nomes));
        continue;
      }

      if (vinculo.papelCelula === PapelCelula.LIDER_CELULA) {
        throw new Error(
          `O líder da célula de origem (${nomeParticipante(participante.membroId, nomes)}) não pode integrar a nova célula.`,
        );
      }

      vinculosOrigem.push(vinculo);
    }

    if (foraDaOrigem.length > 0) {
      throw new Error(
        `Não é possível aprovar: ${foraDaOrigem.join(", ")} não está mais na célula de origem.`,
      );
    }

    await this.assertLideresElegiveis(liderMembroIds, origem.id);

    for (const vinculo of vinculosOrigem) {
      const papelDestino = liderMembroIds.includes(vinculo.membroId)
        ? PapelCelula.LIDER_CELULA
        : papelEfetivoNaCelula(vinculo.papelCelula);

      if (papelDestino === PapelCelula.LIDER_CELULA) {
        continue;
      }

      await this.assertExclusividadeAposSaida(
        vinculo.membroId,
        papelDestino,
        origem.id,
      );
    }

    const lideresOrigem =
      await this.membrosCelulaRepo.findLideresAtivosByCelulaId(origem.id);
    if (lideresOrigem.length === 0) {
      throw new Error(
        "A célula de origem precisa ter ao menos um líder para concluir a multiplicação.",
      );
    }

    return {
      multiplicacao,
      origem,
      nomeCelulaDestino,
      liderMembroIds,
      participantes,
      vinculosOrigem,
    };
  }

  private async validarParticipantesNaOrigem(
    multiplicacao: MultiplicacaoConsulta,
  ): Promise<void> {
    const detalhe = await this.repo.findDetalheById(multiplicacao.id);
    const participantes = detalhe?.membros ?? [];
    if (participantes.length === 0) {
      throw new Error("Selecione pelo menos um membro para multiplicar.");
    }

    const liderMembroIds = idsLideresIndicados(
      multiplicacao.liderMembroId,
      participantes,
    );
    if (liderMembroIds.length === 0) {
      throw new Error("Informe ao menos um líder da nova célula.");
    }

    const participanteIds = new Set(
      participantes.map((membro) => membro.membroId),
    );
    if (liderMembroIds.some((id) => !participanteIds.has(id))) {
      throw new Error(
        "Os líderes da nova célula devem estar entre os membros selecionados.",
      );
    }

    await this.assertLideresElegiveis(
      liderMembroIds,
      multiplicacao.celulaOrigemId,
    );

    const nomes = new Map(
      participantes.map((membro) => [membro.membroId, membro.nome]),
    );
    const foraDaOrigem: string[] = [];

    for (const participante of participantes) {
      const vinculo = await this.membrosCelulaRepo.findVinculoAtivoNaCelula(
        multiplicacao.celulaOrigemId,
        participante.membroId,
      );
      if (!vinculo) {
        foraDaOrigem.push(nomeParticipante(participante.membroId, nomes));
      }
    }

    if (foraDaOrigem.length > 0) {
      throw new Error(
        `Não é possível enviar: ${foraDaOrigem.join(", ")} não está mais na célula de origem.`,
      );
    }
  }

  private async assertExclusividadeAposSaida(
    membroId: number,
    papel: PapelCelula,
    celulaOrigemId: number,
  ): Promise<void> {
    const vinculos = (
      await this.membrosCelulaRepo.findVinculosAtivosByMembroId(membroId)
    ).filter((vinculo) => vinculo.celulaId !== celulaOrigemId);

    if (papelContaComoMembro(papel)) {
      const jaEMembro = vinculos.some((vinculo) =>
        papelContaComoMembro(vinculo.papelCelula),
      );
      if (jaEMembro) {
        throw new Error(
          "Esta pessoa já é membro de outra célula. A transferência cabe à Secretaria.",
        );
      }
    }

    if (isPapelLiderancaCelula(papel)) {
      const jaLidera = vinculos.some((vinculo) =>
        isPapelLiderancaCelula(vinculo.papelCelula),
      );
      if (jaLidera) {
        throw new Error(
          "Esta pessoa já é líder ou auxiliar de outra célula.",
        );
      }
    }
  }

  private montarLoteAprovacao(
    vinculosOrigem: VinculoCelulaCompleto[],
    participantes: MultiplicacaoListItemDto["membros"],
    liderMembroIds: number[],
    celulaDestinoId: number,
    auditUserId: string,
    agoraIso: string,
    dataHoje: string,
  ): GravacaoVinculoLote[] {
    const lote: GravacaoVinculoLote[] = [];

    for (const vinculo of vinculosOrigem) {
      lote.push({
        id: vinculo.id,
        celulaId: vinculo.celulaId,
        membroId: vinculo.membroId,
        papelCelula: papelEfetivoNaCelula(vinculo.papelCelula),
        dataEntrada: vinculo.dataEntrada,
        dataSaida: dataHoje,
        desvinculadoPor: auditUserId,
        deletado: vinculo.deletado,
        criadoEm: vinculo.criadoEm,
        criadoPor: vinculo.criadoPor,
        atualizadoEm: agoraIso,
        atualizadoPor: auditUserId,
      });
    }

    for (const participante of participantes) {
      const vinculoOrigem = vinculosOrigem.find(
        (vinculo) => vinculo.membroId === participante.membroId,
      );
      const papelDestino = liderMembroIds.includes(participante.membroId)
        ? PapelCelula.LIDER_CELULA
        : papelEfetivoNaCelula(
            vinculoOrigem?.papelCelula ?? participante.papelCelula,
          );

      lote.push({
        celulaId: celulaDestinoId,
        membroId: participante.membroId,
        papelCelula: papelDestino,
        dataEntrada: dataHoje,
        dataSaida: null,
        desvinculadoPor: null,
        deletado: false,
        criadoEm: agoraIso,
        criadoPor: auditUserId,
        atualizadoEm: null,
        atualizadoPor: null,
      });
    }

    return lote;
  }

  private async assertLideresElegiveis(
    liderMembroIds: number[],
    celulaOrigemId: number,
  ): Promise<void> {
    for (const liderMembroId of liderMembroIds) {
      await this.membrosCelulaService.assertPodeLiderar(
        liderMembroId,
        celulaOrigemId,
      );
    }
  }

  private async getMultiplicacao(
    multiplicacaoId: number,
  ): Promise<MultiplicacaoConsulta> {
    if (!Number.isFinite(multiplicacaoId)) {
      throw new Error("Multiplicação inválida.");
    }

    const multiplicacao = await this.repo.findById(multiplicacaoId);
    if (!multiplicacao) {
      throw new Error("Multiplicação não encontrada.");
    }

    return multiplicacao;
  }

  private async getMultiplicacaoDaOrigem(
    multiplicacaoId: number,
    celulaOrigemId: number,
  ): Promise<MultiplicacaoConsulta> {
    if (!Number.isFinite(multiplicacaoId)) {
      throw new Error("Multiplicação inválida.");
    }

    if (!Number.isFinite(celulaOrigemId)) {
      throw new Error("Célula de origem inválida.");
    }

    const multiplicacao = await this.repo.findByIdAndCelulaOrigemId(
      multiplicacaoId,
      celulaOrigemId,
    );

    if (!multiplicacao) {
      throw new Error("Multiplicação não encontrada para esta célula.");
    }

    return multiplicacao;
  }
}

function validateMultiplicacaoDto(dto: CreateMultiplicacaoDto): void {
  if (!Number.isFinite(dto.celulaOrigemId)) {
    throw new Error("Célula de origem inválida.");
  }

  if (!dto.nomeCelulaDestino.trim()) {
    throw new Error("Informe o nome da nova célula.");
  }

  if (dto.membros.length === 0) {
    throw new Error("Selecione pelo menos um membro para multiplicar.");
  }

  const membroIds = dto.membros.map((membro) => membro.membroId);
  const liderMembroIds = idsLideresDoDto(dto);
  if (liderMembroIds.length === 0) {
    throw new Error("Informe ao menos um líder da nova célula.");
  }

  if (liderMembroIds.some((id) => !membroIds.includes(id))) {
    throw new Error(
      "Os líderes da nova célula devem estar entre os membros selecionados.",
    );
  }

  const uniqueMembroIds = new Set(membroIds);
  if (uniqueMembroIds.size !== membroIds.length) {
    throw new Error("Existem membros duplicados na multiplicação.");
  }
}
