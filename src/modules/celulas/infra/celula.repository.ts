import type { SupabaseClient } from "@supabase/supabase-js";
import type { Celula } from "../domain/celula";
import { ativaFromStatus, type StatusCelula } from "../domain/status-celula";
import type {
  CelulaDetalheDto,
  CelulaListItemDto,
} from "../application/dtos";
import {
  celulaToInsertPayload,
  celulaToUpdatePayload,
  rowToCelula,
  rowToCelulaDetalheDto,
  rowToCelulaListItemDto,
  rowToVinculoGrupoCelula,
} from "./celula.mapper";
import type {
  CelulaGrupoRow,
  CelulaListRow,
  CelulaRow,
  VinculoGrupoCelula,
} from "./celula.types";
import { mensagemErroBanco } from "./erros-banco";

const TABLE = "celulas";
const MULTIPLICACAO_TABLE = "multiplicacao";
const CELULA_GRUPO_SELECT = "id, grupo_id, atualizado_em";

const CELULA_SELECT = `
  id,
  nome,
  status,
  ativa,
  categoria,
  grupo_id,
  dia_semana,
  horario,
  local,
  grupos ( id, nome, deletado ),
  membros_celula (
    id,
    papel_celula,
    deletado,
    data_saida,
    membros ( id, nome, deletado )
  )
`;

export class CelulaRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findAll(): Promise<CelulaListItemDto[]> {
    const celulas: CelulaListItemDto[] = [];
    const tamanhoPagina = 500;
    for (let inicio = 0; ; inicio += tamanhoPagina) {
      const { data, error } = await this.supabase
        .from(TABLE)
        .select(CELULA_SELECT)
        .eq("deletado", false)
        .order("criado_em", { ascending: false })
        .order("id", { ascending: false })
        .range(inicio, inicio + tamanhoPagina - 1);

      if (error) throw new Error(mensagemErroBanco(error));
      const pagina = (data ?? []) as unknown as CelulaListRow[];
      celulas.push(...pagina.map(rowToCelulaListItemDto));
      if (pagina.length < tamanhoPagina) return celulas;
    }
  }

  async findById(id: number): Promise<CelulaDetalheDto> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(CELULA_SELECT)
      .eq("id", id)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Célula não encontrada");

    return rowToCelulaDetalheDto(data as unknown as CelulaListRow);
  }

  async findEntityById(id: number): Promise<Celula> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("*")
      .eq("id", id)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Célula não encontrada");

    return rowToCelula(data as CelulaRow);
  }

  async save(celula: Celula): Promise<Celula> {
    const payload = celulaToInsertPayload(celula);
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert(payload)
      .select("*")
      .single();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Não foi possível criar a célula");

    return rowToCelula(data as CelulaRow);
  }

  async update(
    id: number,
    dados: {
      grupoId: number | null;
      nome: string;
      categoria: string | null;
      diaSemana: string | null;
      horario: string | null;
      local: string | null;
    },
    atualizadoPor: string,
    anterior: VinculoGrupoCelula,
  ): Promise<Celula> {
    const payload = celulaToUpdatePayload(
      dados,
      atualizadoPor,
      new Date().toISOString(),
    );

    let query = this.supabase
      .from(TABLE)
      .update(payload)
      .eq("id", id)
      .eq("deletado", false);

    query = anterior.grupoId == null
      ? query.is("grupo_id", null)
      : query.eq("grupo_id", anterior.grupoId);
    query = anterior.atualizadoEm == null
      ? query.is("atualizado_em", null)
      : query.eq("atualizado_em", anterior.atualizadoEm);

    const { data, error } = await query.select("*").maybeSingle();
    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) {
      throw new Error("A célula foi alterada por outra pessoa. Atualize e tente novamente.");
    }

    return rowToCelula(data as CelulaRow);
  }

  async alterarStatus(
    id: number,
    novoStatus: StatusCelula,
    statusAtual: StatusCelula,
    atualizadoPor: string,
    anterior?: VinculoGrupoCelula,
  ): Promise<Celula> {
    let query = this.supabase
      .from(TABLE)
      .update({
        status: novoStatus,
        ativa: ativaFromStatus(novoStatus),
        atualizado_em: new Date().toISOString(),
        atualizado_por: atualizadoPor,
      })
      .eq("id", id)
      .eq("status", statusAtual)
      .eq("deletado", false);

    if (anterior) {
      query = anterior.grupoId == null
        ? query.is("grupo_id", null)
        : query.eq("grupo_id", anterior.grupoId);
      query = anterior.atualizadoEm == null
        ? query.is("atualizado_em", null)
        : query.eq("atualizado_em", anterior.atualizadoEm);
    }

    const { data, error } = await query.select("*").maybeSingle();
    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) {
      throw new Error(
        "O status da célula foi alterado por outra pessoa. Atualize e tente novamente.",
      );
    }

    return rowToCelula(data as CelulaRow);
  }

  async excluir(
    id: number,
    atualizadoPor: string,
    anterior?: VinculoGrupoCelula,
  ): Promise<void> {
    let query = this.supabase
      .from(TABLE)
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: atualizadoPor,
      })
      .eq("id", id)
      .eq("deletado", false);

    if (anterior) {
      query = anterior.grupoId == null
        ? query.is("grupo_id", null)
        : query.eq("grupo_id", anterior.grupoId);
      query = anterior.atualizadoEm == null
        ? query.is("atualizado_em", null)
        : query.eq("atualizado_em", anterior.atualizadoEm);
    }

    const { data, error } = await query.select("id").maybeSingle();
    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Célula não encontrada ou alterada por outra pessoa.");
  }

  async countByGrupo(grupoId: number): Promise<number> {
    const { count, error } = await this.supabase
      .from(TABLE)
      .select("id", { count: "exact", head: true })
      .eq("grupo_id", grupoId)
      .eq("deletado", false);

    if (error) throw new Error(mensagemErroBanco(error));
    if (count === null) throw new Error("Não foi possível contar as células do grupo.");
    return count;
  }

  async findVinculosGrupo(ids: number[]): Promise<VinculoGrupoCelula[]> {
    if (ids.length === 0) return [];

    const { data, error } = await this.supabase
      .from(TABLE)
      .select(CELULA_GRUPO_SELECT)
      .eq("deletado", false)
      .in("id", ids);

    if (error) throw new Error(mensagemErroBanco(error));
    return ((data ?? []) as CelulaGrupoRow[]).map(rowToVinculoGrupoCelula);
  }

  async updateGrupoEmLote(
    anteriores: VinculoGrupoCelula[],
    grupoId: number | null,
    atualizadoPor: string,
  ): Promise<VinculoGrupoCelula[]> {
    if (anteriores.length === 0) return [];

    // O filtro condiciona cada linha ao vínculo e à versão observados.
    const filtros = anteriores.map((celula) => {
      const grupo = celula.grupoId == null ? "is.null" : `eq.${celula.grupoId}`;
      const versao = celula.atualizadoEm == null
        ? "is.null"
        : `eq.${celula.atualizadoEm}`;
      return `and(id.eq.${celula.id},grupo_id.${grupo},atualizado_em.${versao})`;
    });

    const { data, error } = await this.supabase
      .from(TABLE)
      .update({
        grupo_id: grupoId,
        atualizado_por: atualizadoPor,
        atualizado_em: new Date().toISOString(),
      })
      .eq("deletado", false)
      .or(filtros.join(","))
      .select(CELULA_GRUPO_SELECT);

    if (error) throw new Error(mensagemErroBanco(error));
    return ((data ?? []) as CelulaGrupoRow[]).map(rowToVinculoGrupoCelula);
  }

  async existeSolicitacaoEmAnalise(celulaId: number): Promise<boolean> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select("id")
      .eq("celula_origem_id", celulaId)
      .eq("deletado", false)
      .eq("status_multiplicacao", "Em análise")
      .limit(1);

    if (error) throw new Error(mensagemErroBanco(error));
    return (data ?? []).length > 0;
  }
}
