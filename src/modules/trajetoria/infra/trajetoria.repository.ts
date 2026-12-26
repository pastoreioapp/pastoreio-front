import type { SupabaseClient } from "@supabase/supabase-js";
import type { FaseDaEstrutura, PassoDaEstrutura } from "../domain/estrutura-trajetoria";
import type { MembroPasso } from "../domain/trajetoria";
import { rowToFase, rowToMembroPasso, rowToPasso } from "./mapper";
import type {
  FaseRow,
  FaseUpdatePayload,
  MembroPassoRow,
  NovaFasePayload,
  NovoPassoPayload,
  PassoRow,
  PassoUpdatePayload,
  TrajetoriaRow,
} from "./trajetoria.types";

const TABLE_TRAJETORIA = "trajetoria";
const TABLE_FASES = "grupos_trajetoria";
const TABLE_PASSOS = "passos";
const TABLE_CONCLUSOES = "membros_passos";

export class TrajetoriaRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findAtiva(): Promise<TrajetoriaRow | null> {
    const { data, error } = await this.supabase
      .from(TABLE_TRAJETORIA)
      .select("id, nome")
      .eq("ativa", true)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data as TrajetoriaRow | null;
  }

  async findFases(trajetoriaId: number): Promise<FaseDaEstrutura[]> {
    const { data, error } = await this.supabase
      .from(TABLE_FASES)
      .select("id, nome, ordem")
      .eq("trajetoria_id", trajetoriaId)
      .eq("deletado", false);

    if (error) throw new Error(error.message);
    return ((data ?? []) as FaseRow[]).map(rowToFase);
  }

  async findPassos(trajetoriaId: number): Promise<PassoDaEstrutura[]> {
    const { data, error } = await this.supabase
      .from(TABLE_PASSOS)
      .select("id, nome, ordem, grupo_id")
      .eq("trajetoria_id", trajetoriaId)
      .eq("deletado", false);

    if (error) throw new Error(error.message);
    return ((data ?? []) as PassoRow[]).map(rowToPasso);
  }

  async insertFase(payload: NovaFasePayload, criadoPor: string): Promise<number> {
    return this.inserir(TABLE_FASES, payload, criadoPor);
  }

  async insertPasso(payload: NovoPassoPayload, criadoPor: string): Promise<number> {
    return this.inserir(TABLE_PASSOS, payload, criadoPor);
  }

  /** Devolve `false` se a fase não existe mais ou já foi excluída. */
  async updateFase(
    id: number,
    payload: FaseUpdatePayload,
    atualizadoPor: string,
  ): Promise<boolean> {
    return this.atualizar(TABLE_FASES, id, payload, atualizadoPor);
  }

  /** Devolve `false` se o passo não existe mais ou já foi excluído. */
  async updatePasso(
    id: number,
    payload: PassoUpdatePayload,
    atualizadoPor: string,
  ): Promise<boolean> {
    return this.atualizar(TABLE_PASSOS, id, payload, atualizadoPor);
  }

  async excluirFase(id: number, atualizadoPor: string): Promise<boolean> {
    return this.atualizar(TABLE_FASES, id, { deletado: true }, atualizadoPor);
  }

  async excluirPasso(id: number, atualizadoPor: string): Promise<boolean> {
    return this.atualizar(TABLE_PASSOS, id, { deletado: true }, atualizadoPor);
  }

  async countConclusoes(passoId: number): Promise<number> {
    const { count, error } = await this.supabase
      .from(TABLE_CONCLUSOES)
      .select("membro_id", { count: "exact", head: true })
      .eq("passo_id", passoId)
      .not("data_conclusao", "is", null);

    if (error) throw new Error(error.message);
    if (count === null) throw new Error("Não foi possível contar as conclusões do passo.");
    return count;
  }

  async findPassosDoMembro(membroId: number): Promise<MembroPasso[]> {
    const { data, error } = await this.supabase
      .from(TABLE_CONCLUSOES)
      .select("passo_id, status, data_inicio, data_conclusao")
      .eq("membro_id", membroId);

    if (error) throw new Error(error.message);
    return (data as MembroPassoRow[] ?? []).map((r) => rowToMembroPasso(r, membroId));
  }

  async insertPassosConcluidos(
    membroId: number,
    passoIds: number[],
  ): Promise<void> {
    if (passoIds.length === 0) return;

    const hoje = new Date().toISOString().split("T")[0];
    const insercoes = passoIds.map((passoId) => ({
      membro_id: membroId,
      passo_id: passoId,
      status: "Concluído",
      data_conclusao: hoje,
    }));

    const { error } = await this.supabase
      .from(TABLE_CONCLUSOES)
      .upsert(insercoes, { onConflict: "membro_id,passo_id" });

    if (error) {
      if (/row-level security/i.test(error.message)) {
        throw new Error(
          "Sem permissão para registrar a trajetória do membro.",
        );
      }
      throw new Error(error.message);
    }
  }

  async deletePassos(membroId: number, passoIds: number[]): Promise<void> {
    if (passoIds.length === 0) return;

    const { error } = await this.supabase
      .from(TABLE_CONCLUSOES)
      .delete()
      .eq("membro_id", membroId)
      .in("passo_id", passoIds);

    if (error) throw new Error(error.message);
  }

  private async inserir(
    tabela: string,
    payload: NovaFasePayload | NovoPassoPayload,
    criadoPor: string,
  ): Promise<number> {
    const { data, error } = await this.supabase
      .from(tabela)
      .insert({
        ...payload,
        criado_por: criadoPor,
        criado_em: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);
    return (data as { id: number }).id;
  }

  private async atualizar(
    tabela: string,
    id: number,
    payload: FaseUpdatePayload | PassoUpdatePayload,
    atualizadoPor: string,
  ): Promise<boolean> {
    const { data, error } = await this.supabase
      .from(tabela)
      .update({
        ...payload,
        atualizado_por: atualizadoPor,
        atualizado_em: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("deletado", false)
      .select("id")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data != null;
  }
}
