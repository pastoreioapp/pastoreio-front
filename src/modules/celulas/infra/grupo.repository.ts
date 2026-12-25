import type { SupabaseClient } from "@supabase/supabase-js";
import { grupoToPayload, rowToGrupo } from "./grupo.mapper";
import type { DadosGrupo, GrupoPersistido, GrupoRow } from "./grupo.types";

const TABLE = "grupos";
const COLUNAS = "id, nome, tipo, grupo_pai, deletado, criado_em, atualizado_em";
const TAMANHO_PAGINA = 500;

export class GrupoRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findAll(): Promise<GrupoPersistido[]> {
    const grupos: GrupoPersistido[] = [];
    for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
      const { data, error } = await this.supabase
        .from(TABLE)
        .select(COLUNAS)
        .eq("deletado", false)
        .order("nome")
        .order("id")
        .range(inicio, inicio + TAMANHO_PAGINA - 1);

      if (error) throw new Error(error.message);
      const pagina = (data ?? []) as GrupoRow[];
      grupos.push(...pagina.map(rowToGrupo));
      if (pagina.length < TAMANHO_PAGINA) return grupos;
    }
  }

  async findById(id: number): Promise<GrupoPersistido | null> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(COLUNAS)
      .eq("id", id)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? rowToGrupo(data as GrupoRow) : null;
  }

  async countSubgrupos(grupoId: number): Promise<number> {
    const { count, error } = await this.supabase
      .from(TABLE)
      .select("id", { count: "exact", head: true })
      .eq("grupo_pai", grupoId)
      .eq("deletado", false);

    if (error) throw new Error(error.message);
    if (count === null) throw new Error("Não foi possível contar os subgrupos.");
    return count;
  }

  async save(dados: DadosGrupo, criadoPor: string): Promise<GrupoPersistido> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert({
        ...grupoToPayload(dados),
        criado_por: criadoPor,
        criado_em: new Date().toISOString(),
      })
      .select(COLUNAS)
      .single();

    if (error) throw new Error(error.message);
    return rowToGrupo(data as GrupoRow);
  }

  async update(
    anterior: GrupoPersistido,
    dados: DadosGrupo,
    atualizadoPor: string,
  ): Promise<GrupoPersistido | null> {
    return this.gravar(anterior, grupoToPayload(dados), atualizadoPor);
  }

  async setDeletado(
    anterior: GrupoPersistido,
    deletado: boolean,
    atualizadoPor: string,
  ): Promise<GrupoPersistido | null> {
    return this.gravar(anterior, { deletado }, atualizadoPor);
  }

  private async gravar(
    anterior: GrupoPersistido,
    dados: Partial<ReturnType<typeof grupoToPayload>> & { deletado?: boolean },
    atualizadoPor: string,
  ): Promise<GrupoPersistido | null> {
    let query = this.supabase
      .from(TABLE)
      .update({
        ...dados,
        atualizado_por: atualizadoPor,
        atualizado_em: new Date().toISOString(),
      })
      .eq("id", anterior.id)
      .eq("deletado", anterior.deletado);

    query = anterior.atualizadoEm == null
      ? query.is("atualizado_em", null)
      : query.eq("atualizado_em", anterior.atualizadoEm);

    const { data, error } = await query.select(COLUNAS).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? rowToGrupo(data as GrupoRow) : null;
  }
}
