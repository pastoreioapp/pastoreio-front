import {
  isPapelLiderancaCelula,
  PapelCelula,
  papelContaComoMembro,
  parsePapelCelula,
} from "../domain/papel-celula";
import {
  celulaEmFuncionamento,
  type StatusCelula,
} from "../domain/status-celula";
import type { CelulaRepository } from "../infra/celula.repository";
import type { MembrosCelulaRepository } from "../infra/membros-celula.repository";
import type {
  GravacaoVinculoLote,
  VinculoCelulaCompleto,
} from "../infra/membros-celula.types";
import type {
  CandidatoVinculoDto,
  MembroDaCelulaListItemDto,
  VinculoCelulaDto,
} from "./dtos";

function hoje(): string {
  return new Date().toISOString().split("T")[0];
}

function agora(): string {
  return new Date().toISOString();
}

function papelInformado(papelRaw: string): PapelCelula {
  return parsePapelCelula(papelRaw) ?? PapelCelula.MEMBRO;
}

export class MembrosCelulaService {
  constructor(
    private readonly repo: MembrosCelulaRepository,
    private readonly celulaRepo: CelulaRepository,
  ) {}

  async listMembros(celulaId: number): Promise<MembroDaCelulaListItemDto[]> {
    return this.repo.findMembrosByCelulaId(celulaId);
  }

  async listTodosMembros(celulaId: number): Promise<MembroDaCelulaListItemDto[]> {
    return this.repo.findTodosMembrosAtivosByCelulaId(celulaId);
  }

  async listMembrosAcompanhados(
    celulaId: number,
  ): Promise<MembroDaCelulaListItemDto[]> {
    const membros = await this.listTodosMembros(celulaId);
    return membros.filter(
      (membro) => membro.funcao !== PapelCelula.LIDER_CELULA,
    );
  }

  async listMembrosNaData(
    celulaId: number,
    data: string,
  ): Promise<MembroDaCelulaListItemDto[]> {
    return this.repo.findMembrosByCelulaIdNaData(celulaId, data);
  }

  async findVinculo(vinculoId: number): Promise<VinculoCelulaDto | null> {
    const vinculo = await this.repo.findVinculoById(vinculoId);
    if (!vinculo) return null;
    return {
      id: vinculo.id,
      celulaId: vinculo.celulaId,
      membroId: vinculo.membroId,
      papelCelula: vinculo.papelCelula,
      dataSaida: vinculo.dataSaida,
    };
  }

  async listMembroIdsLideresAtivos(): Promise<number[]> {
    return this.repo.findMembroIdsLideresAtivos();
  }

  async listCandidatosVinculo(
    celulaId: number,
    busca?: string,
  ): Promise<CandidatoVinculoDto[]> {
    await this.celulaRepo.findEntityById(celulaId);
    return this.repo.findCandidatosVinculo(celulaId, busca);
  }

  async listLideresElegiveis(
    celulaId?: number,
  ): Promise<CandidatoVinculoDto[]> {
    if (celulaId != null) {
      await this.celulaRepo.findEntityById(celulaId);
    }

    const candidatos = await this.repo.findCandidatosVinculo(null);
    return candidatos.filter((candidato) => {
      const lideraEstaCelula = candidato.celulas.some(
        (vinculo) =>
          vinculo.celulaId === celulaId &&
          vinculo.papel === PapelCelula.LIDER_CELULA,
      );
      if (lideraEstaCelula) return false;

      return !candidato.celulas.some(
        (vinculo) =>
          isPapelLiderancaCelula(vinculo.papel) &&
          vinculo.celulaId !== celulaId,
      );
    });
  }

  async desvincular(vinculoId: number, desvinculadoPor: string): Promise<void> {
    const vinculo = await this.exigirVinculoAtivo(vinculoId);
    const celula = await this.celulaRepo.findEntityById(vinculo.celulaId);

    if (vinculo.papelCelula === PapelCelula.LIDER_CELULA) {
      await this.assertPodeDeixarLideranca(
        vinculo.celulaId,
        vinculo.membroId,
        celula.status,
      );
    }

    await this.repo.desvincular(vinculoId, desvinculadoPor);
  }

  async atualizarPapel(
    vinculoId: number,
    papelRaw: string,
    atualizadoPor: string,
  ): Promise<void> {
    const vinculo = await this.exigirVinculoAtivo(vinculoId);
    await this.celulaRepo.findEntityById(vinculo.celulaId);

    if (vinculo.papelCelula === PapelCelula.LIDER_CELULA) {
      throw new Error(
        "Não é possível alterar o papel do líder. Use acrescentar, trocar ou remover líder.",
      );
    }

    const papel = papelInformado(papelRaw);
    if (papel === PapelCelula.LIDER_CELULA) {
      throw new Error(
        "O papel de líder só é atribuído pela designação de líder.",
      );
    }

    if (papel === vinculo.papelCelula) return;

    await this.assertExclusividade(
      vinculo.membroId,
      papel,
      vinculo.celulaId,
    );

    await this.repo.atualizarPapel(vinculoId, papel, atualizadoPor);
  }

  async vincularMembro(
    celulaId: number,
    membroId: number,
    papelRaw: string,
    criadoPor: string,
  ): Promise<void> {
    await this.celulaRepo.findEntityById(celulaId);
    await this.exigirCadastroAtivo(membroId);

    const papel = papelInformado(papelRaw);
    if (papel === PapelCelula.LIDER_CELULA) {
      throw new Error(
        "O papel de líder só é atribuído pela designação de líder.",
      );
    }

    const existente = await this.repo.findVinculoAtivoNaCelula(
      celulaId,
      membroId,
    );
    if (existente) {
      throw new Error("Esta pessoa já possui vínculo ativo nesta célula.");
    }

    await this.assertExclusividade(membroId, papel, celulaId);
    await this.repo.vincular(celulaId, membroId, papel, criadoPor);
  }

  async vincularLider(
    celulaId: number,
    membroId: number,
    criadoPor: string,
  ): Promise<void> {
    await this.acrescentarLider(celulaId, membroId, criadoPor);
  }

  async acrescentarLider(
    celulaId: number,
    membroId: number,
    criadoPor: string,
  ): Promise<void> {
    await this.celulaRepo.findEntityById(celulaId);
    await this.exigirCadastroAtivo(membroId);

    const existente = await this.repo.findVinculoAtivoNaCelula(
      celulaId,
      membroId,
    );
    if (existente?.papelCelula === PapelCelula.LIDER_CELULA) {
      throw new Error("Esta pessoa já é líder desta célula.");
    }

    await this.assertPodeLiderar(membroId, celulaId);

    if (existente) {
      await this.repo.atualizarPapel(
        existente.id,
        PapelCelula.LIDER_CELULA,
        criadoPor,
      );
      return;
    }

    await this.repo.vincular(
      celulaId,
      membroId,
      PapelCelula.LIDER_CELULA,
      criadoPor,
    );
  }

  async assertPodeLiderar(
    membroId: number,
    celulaIdExcecao?: number,
  ): Promise<void> {
    await this.exigirCadastroAtivo(membroId);
    const vinculos = await this.repo.findVinculosAtivosByMembroId(membroId);
    const liderancaOutra = vinculos.find(
      (vinculo) =>
        isPapelLiderancaCelula(vinculo.papelCelula) &&
        vinculo.celulaId !== celulaIdExcecao,
    );

    if (liderancaOutra) {
      throw new Error(
        "Esta pessoa já é líder ou auxiliar de outra célula.",
      );
    }
  }

  async trocarLider(
    celulaId: number,
    liderAtualMembroId: number,
    novoLiderMembroId: number,
    papelLiderAnteriorRaw: string | null,
    atualizadoPor: string,
  ): Promise<void> {
    await this.celulaRepo.findEntityById(celulaId);
    await this.exigirCadastroAtivo(novoLiderMembroId);

    const liderAtual = await this.exigirLiderDaCelula(
      celulaId,
      liderAtualMembroId,
    );
    if (liderAtual.membroId === novoLiderMembroId) {
      return;
    }

    const lideres = await this.repo.findLideresAtivosByCelulaId(celulaId);
    if (lideres.some((lider) => lider.membroId === novoLiderMembroId)) {
      throw new Error("Esta pessoa já é líder desta célula.");
    }

    await this.assertPodeLiderar(novoLiderMembroId, celulaId);

    const vinculoNovo = await this.repo.findVinculoAtivoNaCelula(
      celulaId,
      novoLiderMembroId,
    );

    const agoraIso = agora();
    const dataHoje = hoje();
    const papelAnterior = await this.papelAposDeixarLideranca(
      celulaId,
      liderAtual.membroId,
      papelLiderAnteriorRaw,
    );

    const lote: GravacaoVinculoLote[] = [
      this.atualizarVinculoNoLote(liderAtual, {
        papelCelula: papelAnterior,
        atualizadoPor,
        atualizadoEm: agoraIso,
      }),
    ];

    if (vinculoNovo) {
      lote.push(
        this.atualizarVinculoNoLote(vinculoNovo, {
          papelCelula: PapelCelula.LIDER_CELULA,
          atualizadoPor,
          atualizadoEm: agoraIso,
        }),
      );
    } else {
      lote.push({
        celulaId,
        membroId: novoLiderMembroId,
        papelCelula: PapelCelula.LIDER_CELULA,
        dataEntrada: dataHoje,
        dataSaida: null,
        desvinculadoPor: null,
        deletado: false,
        criadoEm: agoraIso,
        criadoPor: atualizadoPor,
        atualizadoEm: null,
        atualizadoPor: null,
      });
    }

    await this.repo.gravarVinculosEmLote(lote);
  }

  async removerLider(
    celulaId: number,
    liderMembroId: number,
    papelRaw: string,
    atualizadoPor: string,
  ): Promise<void> {
    const celula = await this.celulaRepo.findEntityById(celulaId);
    const lider = await this.exigirLiderDaCelula(celulaId, liderMembroId);
    await this.assertPodeDeixarLideranca(
      celulaId,
      liderMembroId,
      celula.status,
    );

    const papel = await this.papelAposDeixarLideranca(
      celulaId,
      liderMembroId,
      papelRaw,
    );

    await this.repo.atualizarPapel(lider.id, papel, atualizadoPor);
  }

  async transferir(
    vinculoId: number,
    celulaDestinoId: number,
    papelRaw: string,
    atualizadoPor: string,
  ): Promise<void> {
    const origem = await this.exigirVinculoAtivo(vinculoId);
    await this.celulaRepo.findEntityById(origem.celulaId);
    await this.celulaRepo.findEntityById(celulaDestinoId);

    if (origem.celulaId === celulaDestinoId) {
      throw new Error("Não é possível transferir a pessoa para a mesma célula.");
    }

    if (origem.papelCelula === PapelCelula.LIDER_CELULA) {
      throw new Error(
        "Não é possível transferir um líder da célula. Remova ou substitua a liderança antes.",
      );
    }

    if (
      origem.papelCelula !== PapelCelula.AUXILIAR_CELULA &&
      origem.papelCelula !== PapelCelula.MEMBRO &&
      origem.papelCelula != null
    ) {
      throw new Error("Só é possível transferir auxiliar ou membro.");
    }

    const papelDestino = parsePapelCelula(papelRaw);
    if (
      papelDestino !== PapelCelula.AUXILIAR_CELULA &&
      papelDestino !== PapelCelula.MEMBRO
    ) {
      throw new Error(
        "A transferência só admite os papéis de auxiliar ou membro.",
      );
    }

    const vinculoDestino = await this.repo.findVinculoAtivoNaCelula(
      celulaDestinoId,
      origem.membroId,
    );
    if (vinculoDestino?.papelCelula === PapelCelula.LIDER_CELULA) {
      throw new Error(
        "Quem lidera a célula de destino não pode ser transferido para ela.",
      );
    }

    await this.assertExclusividade(origem.membroId, papelDestino, origem.celulaId, [
      origem.id,
      vinculoDestino?.id,
    ]);

    const agoraIso = agora();
    const dataHoje = hoje();
    const lote: GravacaoVinculoLote[] = [
      this.atualizarVinculoNoLote(origem, {
        dataSaida: dataHoje,
        desvinculadoPor: atualizadoPor,
        atualizadoPor,
        atualizadoEm: agoraIso,
      }),
    ];

    if (vinculoDestino) {
      lote.push(
        this.atualizarVinculoNoLote(vinculoDestino, {
          dataSaida: dataHoje,
          desvinculadoPor: atualizadoPor,
          atualizadoPor,
          atualizadoEm: agoraIso,
        }),
      );
    }

    lote.push({
      celulaId: celulaDestinoId,
      membroId: origem.membroId,
      papelCelula: papelDestino,
      dataEntrada: dataHoje,
      dataSaida: null,
      desvinculadoPor: null,
      deletado: false,
      criadoEm: agoraIso,
      criadoPor: atualizadoPor,
      atualizadoEm: null,
      atualizadoPor: null,
    });

    await this.repo.gravarVinculosEmLote(lote);
  }

  private async exigirLiderDaCelula(
    celulaId: number,
    membroId: number,
  ): Promise<VinculoCelulaCompleto> {
    const lideres = await this.repo.findLideresAtivosByCelulaId(celulaId);
    const lider = lideres.find((item) => item.membroId === membroId);
    if (!lider) {
      throw new Error("O líder indicado não pertence a esta célula.");
    }
    return lider;
  }

  private async assertPodeDeixarLideranca(
    celulaId: number,
    membroId: number,
    status: StatusCelula,
  ): Promise<void> {
    if (!celulaEmFuncionamento(status)) return;

    const lideres = await this.repo.findLideresAtivosByCelulaId(celulaId);
    const restantes = lideres.filter((lider) => lider.membroId !== membroId);
    if (restantes.length === 0) {
      throw new Error(
        "Não é possível remover o último líder de uma célula em funcionamento. Acrescente ou designe outro líder antes.",
      );
    }
  }

  private async papelAposDeixarLideranca(
    celulaId: number,
    membroId: number,
    papelRaw: string | null,
  ): Promise<PapelCelula> {
    const papel = parsePapelCelula(papelRaw ?? "");
    if (
      papel !== PapelCelula.AUXILIAR_CELULA &&
      papel !== PapelCelula.MEMBRO
    ) {
      throw new Error(
        "Informe se o líder permanece como auxiliar ou membro.",
      );
    }

    const vinculos = await this.repo.findVinculosAtivosByMembroId(membroId);
    const membroDeOutra = vinculos.some(
      (vinculo) =>
        vinculo.celulaId !== celulaId &&
        papelContaComoMembro(vinculo.papelCelula),
    );

    if (membroDeOutra && papel !== PapelCelula.AUXILIAR_CELULA) {
      throw new Error(
        "O líder é membro de outra célula e só pode permanecer como auxiliar.",
      );
    }

    if (!membroDeOutra) {
      await this.assertExclusividade(membroId, papel, celulaId);
    }

    return papel;
  }

  private async exigirVinculoAtivo(
    vinculoId: number,
  ): Promise<VinculoCelulaCompleto> {
    const vinculo = await this.repo.findVinculoCompletoById(vinculoId);
    if (!vinculo) throw new Error("Vínculo não encontrado.");
    if (vinculo.dataSaida) {
      throw new Error("Este membro já foi desvinculado desta célula.");
    }
    return vinculo;
  }

  private async exigirCadastroAtivo(membroId: number): Promise<void> {
    const cadastro = await this.repo.findCadastroAtivo(membroId);
    if (!cadastro) {
      throw new Error("A pessoa indicada não possui cadastro ativo.");
    }
  }

  private async assertExclusividade(
    membroId: number,
    papel: PapelCelula,
    celulaId: number,
    vinculoIdsIgnorados: Array<number | undefined> = [],
  ): Promise<void> {
    const ignorados = new Set(
      vinculoIdsIgnorados.filter((id): id is number => id != null),
    );
    const vinculos = (
      await this.repo.findVinculosAtivosByMembroId(membroId)
    ).filter(
      (vinculo) =>
        vinculo.celulaId !== celulaId && !ignorados.has(vinculo.id),
    );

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

  private atualizarVinculoNoLote(
    vinculo: VinculoCelulaCompleto,
    alteracao: {
      papelCelula?: PapelCelula;
      dataSaida?: string | null;
      desvinculadoPor?: string | null;
      atualizadoPor: string;
      atualizadoEm: string;
    },
  ): GravacaoVinculoLote {
    return {
      id: vinculo.id,
      celulaId: vinculo.celulaId,
      membroId: vinculo.membroId,
      papelCelula:
        alteracao.papelCelula ??
        vinculo.papelCelula ??
        PapelCelula.MEMBRO,
      dataEntrada: vinculo.dataEntrada,
      dataSaida:
        alteracao.dataSaida !== undefined
          ? alteracao.dataSaida
          : vinculo.dataSaida,
      desvinculadoPor:
        alteracao.desvinculadoPor !== undefined
          ? alteracao.desvinculadoPor
          : vinculo.desvinculadoPor,
      deletado: vinculo.deletado,
      criadoEm: vinculo.criadoEm,
      criadoPor: vinculo.criadoPor,
      atualizadoEm: alteracao.atualizadoEm,
      atualizadoPor: alteracao.atualizadoPor,
    };
  }
}