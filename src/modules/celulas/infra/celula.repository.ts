import type { SupabaseClient } from "@supabase/supabase-js";
import type { Celula } from "../domain/celula";
import { ativaFromStatus, type StatusCelula } from "../domain/status-celula";
import type {
  CelulaDetalheDto,
  CelulaListItemDto,
  GrupoListItemDto,
} from "../application/dtos";
import {
  celulaToInsertPayload,
  celulaToUpdatePayload,
  rowToCelula,
  rowToCelulaDetalheDto,
  rowToCelulaListItemDto,
  rowToGrupoListItemDto,
} from "./celula.mapper";
import type { CelulaListRow, CelulaRow, GrupoRow } from "./celula.types";
import { mensagemErroBanco } from "./erros-banco";

const TABLE = "celulas";
const GRUPOS_TABLE = "grupos";
const MULTIPLICACAO_TABLE = "multiplicacao";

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
    const { data, error } = await this.supabase
      .from(TABLE)
      .select(CELULA_SELECT)
      .eq("deletado", false)
      .order("criado_em", { ascending: false })
      .order("id", { ascending: false });

    if (error) throw new Error(mensagemErroBanco(error));

    return ((data ?? []) as unknown as CelulaListRow[]).map(
      rowToCelulaListItemDto,
    );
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
  ): Promise<Celula> {
    const payload = celulaToUpdatePayload(
      dados,
      atualizadoPor,
      new Date().toISOString(),
    );

    const { data, error } = await this.supabase
      .from(TABLE)
      .update(payload)
      .eq("id", id)
      .eq("deletado", false)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Célula não encontrada");

    return rowToCelula(data as CelulaRow);
  }

  async alterarStatus(
    id: number,
    novoStatus: StatusCelula,
    statusAtual: StatusCelula,
    atualizadoPor: string,
  ): Promise<Celula> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .update({
        status: novoStatus,
        ativa: ativaFromStatus(novoStatus),
        atualizado_em: new Date().toISOString(),
        atualizado_por: atualizadoPor,
      })
      .eq("id", id)
      .eq("status", statusAtual)
      .eq("deletado", false)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) {
      throw new Error(
        "O status da célula foi alterado por outra pessoa. Atualize e tente novamente.",
      );
    }

    return rowToCelula(data as CelulaRow);
  }

  async excluir(id: number, atualizadoPor: string): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: atualizadoPor,
      })
      .eq("id", id)
      .eq("deletado", false)
      .select("id")
      .maybeSingle();

    if (error) throw new Error(mensagemErroBanco(error));
    if (!data) throw new Error("Célula não encontrada");
  }

  async findGrupos(): Promise<GrupoListItemDto[]> {
    const { data, error } = await this.supabase
      .from(GRUPOS_TABLE)
      .select("id, nome, grupo_pai, tipo, deletado")
      .eq("deletado", false)
      .order("nome", { ascending: true });

    if (error) throw new Error(mensagemErroBanco(error));

    return ((data ?? []) as GrupoRow[]).map(rowToGrupoListItemDto);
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
