import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CandidatoVinculoDto,
  MembroDaCelulaListItemDto,
  VinculoCelulaResumoDto,
} from "../application/dtos";
import {
  PapelCelula,
  PAPEIS_CELULA_LIDERANCA,
  parsePapelCelula,
} from "../domain/papel-celula";
import { mensagemErroBanco } from "./erros-banco";
import { rowToMembroDaCelulaListItemDto } from "./membros-celula.mapper";
import type {
  CandidatoMembroRow,
  CandidatoVinculoRow,
  GravacaoVinculoLote,
  MembroCadastroRow,
  VinculoCelulaCompleto,
  VinculoLotePayload,
} from "./membros-celula.types";

const TABLE = "membros_celula";
const MEMBROS_TABLE = "membros";

const VINCULO_COMPLETO_SELECT =
  "id, celula_id, membro_id, papel_celula, data_entrada, data_saida, desvinculado_por, criado_em, criado_por, atualizado_em, atualizado_por, deletado";

export interface MembroCelulaContext {
  celulaId: number;
  papelCelula: PapelCelula;
}

function celulaDaRelacao(
  celulas: CandidatoVinculoRow["celulas"],
): { id: number; nome: string | null; deletado: boolean } | null {
  if (celulas == null) return null;
  return Array.isArray(celulas) ? (celulas[0] ?? null) : celulas;
}

function ordenarLote(linhas: GravacaoVinculoLote[]): GravacaoVinculoLote[] {
  const encerramentos = linhas.filter((linha) => linha.dataSaida != null);
  const demais = linhas.filter((linha) => linha.dataSaida == null);
  const rebaixamentos = demais.filter(
    (linha) =>
      linha.id != null && linha.papelCelula !== PapelCelula.LIDER_CELULA,
  );
  const entradas = demais.filter(
    (linha) =>
      linha.id == null || linha.papelCelula === PapelCelula.LIDER_CELULA,
  );
  return [...encerramentos, ...rebaixamentos, ...entradas];
}

function loteParaPayload(linha: GravacaoVinculoLote): VinculoLotePayload {
  const payload: VinculoLotePayload = {
    celula_id: linha.celulaId,
    membro_id: linha.membroId,
    papel_celula: linha.papelCelula,
    data_entrada: linha.dataEntrada,
    data_saida: linha.dataSaida,
    desvinculado_por: linha.desvinculadoPor,
    deletado: linha.deletado,
    criado_em: linha.criadoEm,
    criado_por: linha.criadoPor,
    atualizado_em: linha.atualizadoEm,
    atualizado_por: linha.atualizadoPor,
  };

  if (linha.id != null) {
    payload.id = linha.id;
  }

  return payload;
}

function rowToVinculoCompleto(row: Record<string, unknown>): VinculoCelulaCompleto {
  return {
    id: Number(row.id),
    celulaId: Number(row.celula_id),
    membroId: Number(row.membro_id),
    papelCelula: parsePapelCelula(row.papel_celula),
    dataEntrada: row.data_entrada != null ? String(row.data_entrada) : null,
    dataSaida: row.data_saida != null ? String(row.data_saida) : null,
    desvinculadoPor:
      row.desvinculado_por != null ? String(row.desvinculado_por) : null,
    criadoEm: row.criado_em != null ? String(row.criado_em) : "",
    criadoPor: row.criado_por != null ? String(row.criado_por) : "",
    atualizadoEm:
      row.atualizado_em != null ? String(row.atualizado_em) : null,
    atualizadoPor:
      row.atualizado_por != null ? String(row.atualizado_por) : null,
    deletado: Boolean(row.deletado),
  };
}

export class MembrosCelulaRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findMembrosByCelulaId(
    celulaId: number,
  ): Promise<MembroDaCelulaListItemDto[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("id, celula_id, membro_id, papel_celula, data_entrada, deletado, membros(*)")
      .eq("celula_id", celulaId)
      .eq("deletado", false)
      .is("data_saida", null)
      .not("papel_celula", "in", `(${PAPEIS_CELULA_LIDERANCA.join(",")})`)
      .order("papel_celula", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));

    const rows = (data ?? []) as unknown as Parameters<
      typeof rowToMembroDaCelulaListItemDto
    >[0][];
    return rows
      .filter((row) => row.membros && !row.membros.deletado)
      .map(rowToMembroDaCelulaListItemDto);
  }

  async findTodosMembrosAtivosByCelulaId(
    celulaId: number,
  ): Promise<MembroDaCelulaListItemDto[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(
        "id, celula_id, membro_id, papel_celula, data_entrada, deletado, membros(*)",
      )
      .eq("celula_id", celulaId)
      .eq("deletado", false)
      .is("data_saida", null)
      .order("papel_celula", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));

    const rows = (data ?? []) as unknown as Parameters<
      typeof rowToMembroDaCelulaListItemDto
    >[0][];
    return rows
      .filter((row) => row.membros && !row.membros.deletado)
      .map(rowToMembroDaCelulaListItemDto);
  }

  async findCelulaContextByMembroId(
    membroId: number,
    allowedRoles: readonly PapelCelula[],
  ): Promise<MembroCelulaContext | null> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("celula_id, papel_celula")
      .eq("membro_id", membroId)
      .eq("deletado", false)
      .is("data_saida", null)
      .in("papel_celula", [...allowedRoles])
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.celula_id || !data?.papel_celula) {
      return null;
    }

    const papelCelula = parsePapelCelula(data.papel_celula);
    if (!papelCelula) {
      return null;
    }

    return {
      celulaId: Number(data.celula_id),
      papelCelula,
    };
  }

  async findMembrosByCelulaIdNaData(
    celulaId: number,
    data: string,
  ): Promise<MembroDaCelulaListItemDto[]> {
    const { data: rows, error } = await this.supabase
      .from(TABLE)
      .select("id, celula_id, membro_id, papel_celula, data_entrada, deletado, membros(*)")
      .eq("celula_id", celulaId)
      .eq("deletado", false)
      .or(`data_saida.is.null,data_saida.gte.${data}`)
      .order("papel_celula", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));

    return ((rows ?? []) as unknown as Parameters<typeof rowToMembroDaCelulaListItemDto>[0][])
      .filter((row) => row.membros && !row.membros.deletado)
      .map(rowToMembroDaCelulaListItemDto);
  }

  async findVinculoById(
    vinculoId: number,
  ): Promise<{
    id: number;
    celulaId: number;
    membroId: number;
    papelCelula: PapelCelula | null;
    dataSaida: string | null;
  } | null> {
    const vinculo = await this.findVinculoCompletoById(vinculoId);
    if (!vinculo) return null;
    return {
      id: vinculo.id,
      celulaId: vinculo.celulaId,
      membroId: vinculo.membroId,
      papelCelula: vinculo.papelCelula,
      dataSaida: vinculo.dataSaida,
    };
  }

  async findVinculoCompletoById(
    vinculoId: number,
  ): Promise<VinculoCelulaCompleto | null> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(VINCULO_COMPLETO_SELECT)
      .eq("id", vinculoId)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;
    return rowToVinculoCompleto(data as Record<string, unknown>);
  }

  async findVinculosAtivosByMembroId(
    membroId: number,
  ): Promise<VinculoCelulaCompleto[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(`${VINCULO_COMPLETO_SELECT}, celulas!inner(id, deletado)`)
      .eq("membro_id", membroId)
      .eq("deletado", false)
      .is("data_saida", null)
      .eq("celulas.deletado", false);

    if (error) throw new Error(mensagemErroBanco(error));
    return ((data ?? []) as Record<string, unknown>[]).map(rowToVinculoCompleto);
  }

  async findVinculoAtivoNaCelula(
    celulaId: number,
    membroId: number,
  ): Promise<VinculoCelulaCompleto | null> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(VINCULO_COMPLETO_SELECT)
      .eq("celula_id", celulaId)
      .eq("membro_id", membroId)
      .eq("deletado", false)
      .is("data_saida", null)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;
    return rowToVinculoCompleto(data as Record<string, unknown>);
  }

  async findLideresAtivosByCelulaId(
    celulaId: number,
  ): Promise<VinculoCelulaCompleto[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(VINCULO_COMPLETO_SELECT)
      .eq("celula_id", celulaId)
      .eq("papel_celula", PapelCelula.LIDER_CELULA)
      .eq("deletado", false)
      .is("data_saida", null)
      .order("id", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));
    return ((data ?? []) as Record<string, unknown>[]).map(rowToVinculoCompleto);
  }

  async findCadastroAtivo(
    membroId: number,
  ): Promise<{ id: number; nome: string | null } | null> {
    const { data, error } = await this.supabase
      .from(MEMBROS_TABLE)
      .select("id, nome, ativo, deletado")
      .eq("id", membroId)
      .eq("deletado", false)
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) return null;

    const row = data as MembroCadastroRow;
    if (!row.ativo) return null;
    return { id: Number(row.id), nome: row.nome };
  }

  async desvincular(vinculoId: number, desvinculadoPor: string): Promise<void> {
    const now = new Date().toISOString();
    const { error } = await this.supabase
      .from(TABLE)
      .update({
        data_saida: now.split("T")[0],
        desvinculado_por: desvinculadoPor,
        atualizado_em: now,
        atualizado_por: desvinculadoPor,
      })
      .eq("id", vinculoId);

    if (error) throw new Error(mensagemErroBanco(error));
  }

  async findMembroIdsLideresAtivos(): Promise<number[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("membro_id, celulas!inner(id)")
      .eq("papel_celula", PapelCelula.LIDER_CELULA)
      .eq("deletado", false)
      .is("data_saida", null)
      .eq("celulas.deletado", false);

    if (error) throw new Error(mensagemErroBanco(error));

    return Array.from(
      new Set(
        (data ?? [])
          .map((row) => Number(row.membro_id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    );
  }

  async existeLiderancaAtiva(
    membroId: number,
    celulaIdExcecao?: number,
  ): Promise<boolean> {
    let query = this.supabase
      .from(TABLE)
      .select("id, celulas!inner(id)")
      .eq("membro_id", membroId)
      .in("papel_celula", [...PAPEIS_CELULA_LIDERANCA])
      .eq("deletado", false)
      .is("data_saida", null)
      .eq("celulas.deletado", false);

    if (celulaIdExcecao != null) {
      query = query.neq("celula_id", celulaIdExcecao);
    }

    const { data, error } = await query.limit(1);

    if (error) throw new Error(mensagemErroBanco(error));
    return (data ?? []).length > 0;
  }

  async atualizarPapel(
    vinculoId: number,
    papel: PapelCelula,
    atualizadoPor: string,
  ): Promise<void> {
    const now = new Date().toISOString();
    const { data, error } = await this.supabase
      .from(TABLE)
      .update({
        papel_celula: papel,
        atualizado_em: now,
        atualizado_por: atualizadoPor,
      })
      .eq("id", vinculoId)
      .select("id");

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data?.length) {
      throw new Error(
        "Sem permissão para atualizar o cargo do membro na célula.",
      );
    }
  }

  async vincular(
    celulaId: number,
    membroId: number,
    papel: PapelCelula,
    criadoPor: string,
  ): Promise<void> {
    const now = new Date().toISOString();
    const { error } = await this.supabase.from(TABLE).insert({
      celula_id: celulaId,
      membro_id: membroId,
      papel_celula: papel,
      data_entrada: now.split("T")[0],
      criado_em: now,
      criado_por: criadoPor,
      deletado: false,
    });

    if (error) {
      if (/row-level security/i.test(error.message)) {
        throw new Error(
          "Sem permissão para vincular o membro à célula. Execute a policy de INSERT em membros_celula no Supabase.",
        );
      }
      throw new Error(mensagemErroBanco(error));
    }
  }

  async gravarVinculosEmLote(linhas: GravacaoVinculoLote[]): Promise<void> {
    if (linhas.length === 0) return;

    const payload = ordenarLote(linhas).map(loteParaPayload);
    const { error } = await this.supabase
      .from(TABLE)
      .upsert(payload, { onConflict: "id", defaultToNull: false });

    if (error) throw new Error(mensagemErroBanco(error));
  }

  async findCandidatosVinculo(
    celulaId: number | null,
    busca?: string,
  ): Promise<CandidatoVinculoDto[]> {
    let query = this.supabase
      .from(MEMBROS_TABLE)
      .select("id, nome")
      .eq("deletado", false)
      .eq("ativo", true)
      .order("nome", { ascending: true });

    const termo = busca?.trim() ?? "";
    if (termo !== "") {
      query = query.ilike("nome", `%${termo}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(mensagemErroBanco(error));

    const membros = ((data ?? []) as CandidatoMembroRow[]).filter(
      (row) => Number.isFinite(Number(row.id)) && Number(row.id) > 0,
    );
    if (membros.length === 0) return [];

    const ids = membros.map((row) => Number(row.id));
    const { data: vinculos, error: vinculosError } = await this.supabase
      .from(TABLE)
      .select("membro_id, celula_id, papel_celula, celulas!inner(id, nome, deletado)")
      .in("membro_id", ids)
      .eq("deletado", false)
      .is("data_saida", null)
      .eq("celulas.deletado", false);

    if (vinculosError) throw new Error(mensagemErroBanco(vinculosError));

    const vinculosPorMembro = new Map<number, VinculoCelulaResumoDto[]>();
    for (const row of (vinculos ?? []) as CandidatoVinculoRow[]) {
      const celula = celulaDaRelacao(row.celulas);
      if (!celula || celula.deletado) continue;

      const membroId = Number(row.membro_id);
      const lista = vinculosPorMembro.get(membroId) ?? [];
      lista.push({
        celulaId: Number(row.celula_id),
        celulaNome: celula.nome != null ? String(celula.nome) : "",
        papel: parsePapelCelula(row.papel_celula),
      });
      vinculosPorMembro.set(membroId, lista);
    }

    return membros
      .filter((membro) => {
        if (celulaId == null) return true;
        const atuais = vinculosPorMembro.get(Number(membro.id)) ?? [];
        return !atuais.some((vinculo) => vinculo.celulaId === celulaId);
      })
      .map((membro) => ({
        id: Number(membro.id),
        nome: membro.nome != null ? String(membro.nome) : null,
        celulas: vinculosPorMembro.get(Number(membro.id)) ?? [],
      }));
  }
}
