import type { SupabaseClient } from "@supabase/supabase-js";
import { mensagemErroBanco } from "@/modules/celulas/infra/erros-banco";
import type { MultiplicacaoListItemDto } from "../application/dtos";
import {
  StatusMultiplicacao,
  statusMultiplicacaoParaConsulta,
} from "../domain/status-multiplicacao";
import { rowToMultiplicacaoListItemDto } from "./multiplicacao.mapper";
import type {
  CreateMultiplicacaoMembroPayload,
  CreateMultiplicacaoPayload,
  MultiplicacaoConsulta,
  MultiplicacaoMembroRow,
  MultiplicacaoRow,
  UpdateMultiplicacaoPayload,
  UpdateMultiplicacaoStatusPayload,
} from "./multiplicacao.types";

const CELULAS_TABLE = "celulas";
const MULTIPLICACAO_TABLE = "multiplicacao";
const MULTIPLICACAO_MEMBROS_TABLE = "multiplicacao_membros";

const MULTIPLICACAO_CONSULTA_SELECT =
  "id, celula_origem_id, celula_destino_id, nome_celula_destino, lider_membro_id, data_multiplicacao, status_multiplicacao, observacoes, motivo_rejeicao, decidido_em, decidido_por";

export class MultiplicacaoRepository {
  constructor(private supabase: SupabaseClient) {}

  async listByCelulaOrigemId(
    celulaOrigemId: number,
  ): Promise<MultiplicacaoListItemDto[]> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select("*")
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .order("criado_em", { ascending: false });

    if (error) throw new Error(mensagemErroBanco(error));

    return this.hidratarLista((data ?? []) as unknown as MultiplicacaoRow[]);
  }

  async listEmAnalise(): Promise<MultiplicacaoListItemDto[]> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select("*")
      .eq("deletado", false)
      .in(
        "status_multiplicacao",
        statusMultiplicacaoParaConsulta(StatusMultiplicacao.EM_ANALISE),
      )
      .order("criado_em", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));

    return this.hidratarLista((data ?? []) as unknown as MultiplicacaoRow[]);
  }

  async createMultiplicacao(
    payload: CreateMultiplicacaoPayload,
  ): Promise<number> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .insert(payload)
      .select("id")
      .single();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.id) throw new Error("Multiplicação não foi criada.");

    return Number(data.id);
  }

  async createMultiplicacaoMembros(
    payload: CreateMultiplicacaoMembroPayload[],
  ): Promise<void> {
    if (payload.length === 0) {
      return;
    }

    const { error } = await this.supabase
      .from(MULTIPLICACAO_MEMBROS_TABLE)
      .insert(payload);

    if (error) throw new Error(mensagemErroBanco(error));
  }

  async updateMultiplicacao(
    multiplicacaoId: number,
    celulaOrigemId: number,
    payload: UpdateMultiplicacaoPayload,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update(payload)
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error("Multiplicação não encontrada para esta célula.");
    }
  }

  async replaceMultiplicacaoMembros(
    multiplicacaoId: number,
    payload: CreateMultiplicacaoMembroPayload[],
    auditUserId: string,
  ): Promise<void> {
    await this.softDeleteMultiplicacaoMembros(multiplicacaoId, auditUserId);
    await this.createMultiplicacaoMembros(payload);
  }

  async updateStatus(
    multiplicacaoId: number,
    celulaOrigemId: number,
    statusAtual: StatusMultiplicacao,
    payload: UpdateMultiplicacaoStatusPayload,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update(payload)
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .in("status_multiplicacao", statusMultiplicacaoParaConsulta(statusAtual))
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error(
        "A multiplicação foi alterada por outra pessoa. Atualize e tente novamente.",
      );
    }
  }

  async preencherCelulaDestinoSeNulo(
    multiplicacaoId: number,
    celulaOrigemId: number,
    celulaDestinoId: number,
    auditUserId: string,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update({
        celula_destino_id: celulaDestinoId,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .is("celula_destino_id", null)
      .in(
        "status_multiplicacao",
        statusMultiplicacaoParaConsulta(StatusMultiplicacao.EM_ANALISE),
      )
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error(
        "A multiplicação já está sendo aprovada ou foi alterada por outra pessoa.",
      );
    }
  }

  async limparCelulaDestino(
    multiplicacaoId: number,
    celulaOrigemId: number,
    celulaDestinoId: number,
    auditUserId: string,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update({
        celula_destino_id: null,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("celula_destino_id", celulaDestinoId)
      .eq("deletado", false)
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error("Não foi possível desfazer o vínculo da célula de destino.");
    }
  }

  async findByIdAndCelulaOrigemId(
    multiplicacaoId: number,
    celulaOrigemId: number,
  ): Promise<MultiplicacaoConsulta | null> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select(MULTIPLICACAO_CONSULTA_SELECT)
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;

    return this.rowToConsulta(data as Record<string, unknown>);
  }

  async findById(multiplicacaoId: number): Promise<MultiplicacaoConsulta | null> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select(MULTIPLICACAO_CONSULTA_SELECT)
      .eq("id", multiplicacaoId)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;

    return this.rowToConsulta(data as Record<string, unknown>);
  }

  async findDetalheById(
    multiplicacaoId: number,
  ): Promise<MultiplicacaoListItemDto | null> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select("*")
      .eq("id", multiplicacaoId)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;

    const [item] = await this.hidratarLista([data as unknown as MultiplicacaoRow]);
    return item ?? null;
  }

  async listMembros(
    multiplicacaoId: number,
  ): Promise<MultiplicacaoListItemDto["membros"]> {
    const detalhe = await this.findDetalheById(multiplicacaoId);
    return detalhe?.membros ?? [];
  }

  async existeEmAnalise(celulaOrigemId: number): Promise<boolean> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .select("id")
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .in(
        "status_multiplicacao",
        statusMultiplicacaoParaConsulta(StatusMultiplicacao.EM_ANALISE),
      )
      .limit(1);

    if (error) throw new Error(mensagemErroBanco(error));
    return (data ?? []).length > 0;
  }

  async softDeleteMultiplicacaoMembros(
    multiplicacaoId: number,
    auditUserId: string,
  ): Promise<void> {
    const { error } = await this.supabase
      .from(MULTIPLICACAO_MEMBROS_TABLE)
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("multiplicacao_id", multiplicacaoId)
      .eq("deletado", false);

    if (error) throw new Error(mensagemErroBanco(error));
  }

  async restaurarMultiplicacaoMembros(
    multiplicacaoId: number,
    auditUserId: string,
  ): Promise<void> {
    const { error } = await this.supabase
      .from(MULTIPLICACAO_MEMBROS_TABLE)
      .update({
        deletado: false,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("multiplicacao_id", multiplicacaoId)
      .eq("deletado", true);

    if (error) throw new Error(mensagemErroBanco(error));
  }

  async softDeleteMultiplicacao(
    multiplicacaoId: number,
    celulaOrigemId: number,
    auditUserId: string,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", false)
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error("Multiplicação não encontrada para esta célula.");
    }
  }

  async restaurarMultiplicacao(
    multiplicacaoId: number,
    celulaOrigemId: number,
    auditUserId: string,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from(MULTIPLICACAO_TABLE)
      .update({
        deletado: false,
        atualizado_em: new Date().toISOString(),
        atualizado_por: auditUserId,
      })
      .eq("id", multiplicacaoId)
      .eq("celula_origem_id", celulaOrigemId)
      .eq("deletado", true)
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error("Não foi possível restaurar a multiplicação.");
    }
  }

  private rowToConsulta(row: Record<string, unknown>): MultiplicacaoConsulta {
    return {
      id: Number(row.id),
      celulaOrigemId: Number(row.celula_origem_id),
      celulaDestinoId:
        row.celula_destino_id == null ? null : Number(row.celula_destino_id),
      nomeCelulaDestino:
        row.nome_celula_destino != null ? String(row.nome_celula_destino) : null,
      liderMembroId:
        row.lider_membro_id == null ? null : Number(row.lider_membro_id),
      dataMultiplicacao:
        row.data_multiplicacao != null ? String(row.data_multiplicacao) : null,
      statusMultiplicacao:
        row.status_multiplicacao != null
          ? String(row.status_multiplicacao)
          : null,
      observacoes: row.observacoes != null ? String(row.observacoes) : null,
      motivoRejeicao:
        row.motivo_rejeicao != null ? String(row.motivo_rejeicao) : null,
      decididoEm: row.decidido_em != null ? String(row.decidido_em) : null,
      decididoPor: row.decidido_por != null ? String(row.decidido_por) : null,
    };
  }

  private async hidratarLista(
    rows: MultiplicacaoRow[],
  ): Promise<MultiplicacaoListItemDto[]> {
    if (rows.length === 0) {
      return [];
    }

    const multiplicacaoIds = rows.map((row) => row.id);
    const celulaIds = Array.from(
      new Set(
        rows.flatMap((row) =>
          [row.celula_origem_id, row.celula_destino_id].filter(
            (id): id is number => id != null,
          ),
        ),
      ),
    );

    const celulasResult =
      celulaIds.length > 0
        ? await this.supabase
            .from(CELULAS_TABLE)
            .select("id, nome")
            .in("id", celulaIds)
        : { data: [], error: null };

    if (celulasResult.error) {
      throw new Error(mensagemErroBanco(celulasResult.error));
    }

    const { data: membrosRows, error: membrosError } = await this.supabase
      .from(MULTIPLICACAO_MEMBROS_TABLE)
      .select("*")
      .in("multiplicacao_id", multiplicacaoIds)
      .eq("deletado", false);

    if (membrosError) throw new Error(mensagemErroBanco(membrosError));

    const membrosIds = ((membrosRows ?? []) as { membro_id: number }[]).map(
      (membro) => membro.membro_id,
    );

    const membrosNomesResult =
      membrosIds.length > 0
        ? await this.supabase.from("membros").select("id, nome").in("id", membrosIds)
        : { data: [], error: null };

    if (membrosNomesResult.error) {
      throw new Error(mensagemErroBanco(membrosNomesResult.error));
    }

    const celulaNomeById = new Map<number, string | null>(
      ((celulasResult.data ?? []) as { id: number; nome: string | null }[]).map(
        (celula) => [Number(celula.id), celula.nome],
      ),
    );

    const nomeByMembroId = new Map<number, string | null>(
      ((membrosNomesResult.data ?? []) as { id: number; nome: string | null }[]).map(
        (membro) => [Number(membro.id), membro.nome],
      ),
    );

    const membrosByMultiplicacaoId = new Map<number, MultiplicacaoMembroRow[]>();
    for (const membro of (membrosRows ?? []) as unknown as MultiplicacaoMembroRow[]) {
      if (membro.multiplicacao_id == null) {
        continue;
      }

      const list = membrosByMultiplicacaoId.get(membro.multiplicacao_id) ?? [];
      list.push({
        ...membro,
        membros: { nome: nomeByMembroId.get(membro.membro_id) ?? null },
      });
      membrosByMultiplicacaoId.set(membro.multiplicacao_id, list);
    }

    return rows.map((row) =>
      rowToMultiplicacaoListItemDto({
        ...row,
        celula_origem: {
          nome: celulaNomeById.get(row.celula_origem_id) ?? null,
        },
        celula_destino:
          row.celula_destino_id != null
            ? { nome: celulaNomeById.get(row.celula_destino_id) ?? null }
            : null,
        multiplicacao_membros: membrosByMultiplicacaoId.get(row.id) ?? [],
      }),
    );
  }
}
