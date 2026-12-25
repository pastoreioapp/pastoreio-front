import { montarArvoreGrupos, validarPosicaoGrupo } from "../domain/hierarquia-grupo";
import type { Grupo } from "../domain/grupo";
import { parseTipoGrupo } from "../domain/tipo-grupo";
import type { CelulaRepository } from "../infra/celula.repository";
import type { VinculoGrupoCelula } from "../infra/celula.types";
import type { GrupoRepository } from "../infra/grupo.repository";
import type { DadosGrupo, GrupoPersistido } from "../infra/grupo.types";
import { ErroVinculo, gravarEConferirVinculos } from "./compensacao-vinculos";
import type {
  CreateGrupoDto,
  EstruturaGruposDto,
  GrupoListItemDto,
  UpdateGrupoDto,
} from "./dtos";
import {
  buildGruposApresentacaoDto,
  enriquecerCelulaParaGrupos,
  toGrupoEstruturaDto,
  toGrupoListItemDto,
} from "./grupo.mapper";

function idValido(id: number): boolean {
  return Number.isSafeInteger(id) && id > 0;
}

function validarDados(dto: CreateGrupoDto): DadosGrupo {
  const nome = typeof dto.nome === "string" ? dto.nome.trim() : "";
  if (!nome) throw new ErroVinculo("Informe o nome do grupo.");
  const tipo = parseTipoGrupo(dto.tipo);
  if (tipo === null) throw new ErroVinculo("Informe um tipo de grupo válido.");
  const grupoPai = dto.grupoPai ?? null;
  if (grupoPai !== null && !idValido(grupoPai)) {
    throw new ErroVinculo("Grupo superior inválido.");
  }
  return { nome, tipo, grupoPai };
}

function validarPosicao(grupos: readonly Grupo[], dados: DadosGrupo, id?: number) {
  try {
    validarPosicaoGrupo(grupos, { ...dados, id });
  } catch (erro) {
    if (!(erro instanceof Error)) throw erro;
    throw new ErroVinculo(erro.message);
  }
}

function conflitoGrupo() {
  return new ErroVinculo("O grupo foi alterado por outra pessoa. Atualize e tente novamente.");
}

export class GrupoService {
  constructor(
    private readonly grupos: GrupoRepository,
    private readonly celulas: CelulaRepository,
  ) {}

  async getEstrutura(): Promise<EstruturaGruposDto> {
    const [grupos, celulas] = await Promise.all([this.grupos.findAll(), this.celulas.findAll()]);
    const { sedes, celulasSemGrupo } = montarArvoreGrupos(grupos, celulas);
    return {
      sedes: sedes.map(toGrupoEstruturaDto),
      celulasSemGrupo: celulasSemGrupo.map(enriquecerCelulaParaGrupos),
      apresentacao: buildGruposApresentacaoDto(),
    };
  }

  async listOpcoes(): Promise<GrupoListItemDto[]> {
    const grupos = await this.grupos.findAll();
    const porId = new Map(grupos.map((grupo) => [grupo.id, grupo]));
    return grupos.map((grupo) => toGrupoListItemDto(grupo, porId));
  }

  async create(dto: CreateGrupoDto, criadoPor: string): Promise<{ id: number }> {
    const dados = validarDados(dto);
    validarPosicao(await this.grupos.findAll(), dados);
    const grupo = await gravarEConferirVinculos(
      () => this.grupos.save(dados, criadoPor),
      (gravado) => this.conferirPosicao(gravado),
      async (gravado) => {
        await this.exigirSemDependentes(gravado.id);
        if (!await this.grupos.setDeletado(gravado, true, criadoPor)) throw conflitoGrupo();
      },
    );
    return { id: grupo.id };
  }

  async update(id: number, dto: UpdateGrupoDto, atualizadoPor: string): Promise<void> {
    const dados = validarDados(dto);
    const grupos = await this.grupos.findAll();
    const anterior = grupos.find((grupo) => grupo.id === id);
    if (!anterior) throw new ErroVinculo("Grupo não encontrado.");
    validarPosicao(grupos, dados, id);

    await gravarEConferirVinculos(
      async () => {
        const gravado = await this.grupos.update(anterior, dados, atualizadoPor);
        if (!gravado) throw conflitoGrupo();
        return gravado;
      },
      (gravado) => this.conferirPosicao(gravado, anterior),
      async (gravado) => {
        await this.exigirGrupoDisponivel(anterior.grupoPai);
        if (
          anterior.tipo !== gravado.tipo &&
          await this.grupos.countSubgrupos(anterior.id) > 0
        ) {
          throw new ErroVinculo("O grupo passou a ter subgrupos após a mudança de tipo.");
        }
        if (!await this.grupos.update(gravado, anterior, atualizadoPor)) throw conflitoGrupo();
      },
    );
  }

  async vincularCelulas(
    grupoId: number,
    celulaIds: number[],
    atualizadoPor: string,
  ): Promise<void> {
    if (!idValido(grupoId)) throw new ErroVinculo("Grupo inválido.");
    if (!Array.isArray(celulaIds) || celulaIds.length === 0 || !celulaIds.every(idValido)) {
      throw new ErroVinculo("Selecione ao menos uma célula válida.");
    }

    const ids = Array.from(new Set(celulaIds));
    await this.exigirGrupoDisponivel(grupoId);
    const anteriores = await this.celulas.findVinculosGrupo(ids);
    if (anteriores.length !== ids.length) {
      throw new ErroVinculo("Uma ou mais células não existem ou foram excluídas.");
    }
    const mover = anteriores.filter((celula) => celula.grupoId !== grupoId);
    await gravarEConferirVinculos(
      () => this.celulas.updateGrupoEmLote(mover, grupoId, atualizadoPor),
      async (gravados) => {
        await this.exigirGrupoDisponivel(grupoId);
        const atuais = await this.celulas.findVinculosGrupo(ids);
        if (
          gravados.length !== mover.length ||
          atuais.length !== ids.length ||
          atuais.some((celula) => celula.grupoId !== grupoId)
        ) {
          throw new ErroVinculo("Uma ou mais células foram alteradas ou excluídas. Atualize e tente novamente.");
        }
      },
      (gravados) => this.restaurarVinculos(anteriores, gravados, atualizadoPor),
    );
  }

  async excluir(id: number, atualizadoPor: string): Promise<void> {
    if (!idValido(id)) throw new ErroVinculo("Grupo inválido.");
    const anterior = await this.grupos.findById(id);
    if (!anterior) throw new ErroVinculo("Grupo não encontrado.");
    await this.exigirSemDependentes(id);

    await gravarEConferirVinculos(
      async () => {
        const gravado = await this.grupos.setDeletado(anterior, true, atualizadoPor);
        if (!gravado) throw conflitoGrupo();
        return gravado;
      },
      () => this.exigirSemDependentes(id),
      async (gravado) => {
        await this.exigirGrupoDisponivel(anterior.grupoPai);
        if (!await this.grupos.setDeletado(gravado, false, atualizadoPor)) throw conflitoGrupo();
      },
    );
  }

  private async conferirPosicao(gravado: GrupoPersistido, anterior?: GrupoPersistido) {
    const grupos = await this.grupos.findAll();
    const atual = grupos.find((grupo) => grupo.id === gravado.id);
    if (
      !atual ||
      atual.atualizadoEm !== gravado.atualizadoEm ||
      atual.grupoPai !== gravado.grupoPai ||
      atual.tipo !== gravado.tipo ||
      atual.nome !== gravado.nome
    ) {
      throw conflitoGrupo();
    }

    // O domínio compara com o tipo anterior para detectar um novo subgrupo criado em paralelo.
    const hierarquia = anterior
      ? grupos.map((grupo) => grupo.id === anterior.id ? { ...grupo, tipo: anterior.tipo } : grupo)
      : grupos;
    validarPosicao(hierarquia, gravado, gravado.id);
  }

  private async exigirGrupoDisponivel(id: number | null): Promise<void> {
    if (id !== null && !await this.grupos.findById(id)) {
      throw new ErroVinculo("O grupo não existe ou foi excluído.");
    }
  }

  private async exigirSemDependentes(id: number): Promise<void> {
    const [subgrupos, celulas] = await Promise.all([
      this.grupos.countSubgrupos(id),
      this.celulas.countByGrupo(id),
    ]);
    if (subgrupos > 0 || celulas > 0) {
      throw new ErroVinculo(
        `Não é possível excluir o grupo. Realocar antes: ${subgrupos} subgrupo(s) e ${celulas} célula(s).`,
      );
    }
  }

  private async restaurarVinculos(
    anteriores: VinculoGrupoCelula[],
    gravados: VinculoGrupoCelula[],
    atualizadoPor: string,
  ): Promise<void> {
    const origensPorId = new Map(anteriores.map((celula) => [celula.id, celula.grupoId]));
    const lotes = new Map<number | null, VinculoGrupoCelula[]>();
    let falhou = false;
    for (const celula of gravados) {
      const origem = origensPorId.get(celula.id);
      if (origem === undefined) {
        falhou = true;
        continue;
      }
      const lote = lotes.get(origem) ?? [];
      lote.push(celula);
      lotes.set(origem, lote);
    }

    for (const [origem, lote] of Array.from(lotes)) {
      try {
        const ids = lote.map((celula) => celula.id);
        const atuais = await this.celulas.findVinculosGrupo(ids);
        const idsAtivos = new Set(atuais.map((celula) => celula.id));
        const restaurar = lote.filter((celula) => idsAtivos.has(celula.id));
        if (restaurar.length === 0) continue;

        await this.exigirGrupoDisponivel(origem);
        const restaurados = await this.celulas.updateGrupoEmLote(restaurar, origem, atualizadoPor);
        const idsRestaurados = new Set(restaurados.map((celula) => celula.id));
        const faltantes = restaurar.filter((celula) => !idsRestaurados.has(celula.id));
        const restantes = await this.celulas.findVinculosGrupo(faltantes.map((celula) => celula.id));
        if (restantes.some((celula) => celula.grupoId !== origem)) falhou = true;
      } catch {
        falhou = true;
      }
    }
    if (falhou) throw new Error("Não foi possível restaurar todos os vínculos anteriores.");
  }
}
