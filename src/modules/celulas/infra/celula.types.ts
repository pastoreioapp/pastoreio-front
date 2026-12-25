import type { StatusCelula } from "../domain/status-celula";

export type CelulaRow = {
  id: number;
  grupo_id: number | null;
  nome: string;
  categoria: string | null;
  dia_semana: string | null;
  horario: string | null;
  local: string | null;
  status: string;
  ativa: boolean;
  criado_em: string;
  criado_por: string;
  atualizado_em: string | null;
  atualizado_por: string | null;
  deletado: boolean;
};

export type CelulaInsertPayload = {
  grupo_id: number | null;
  nome: string;
  categoria: string | null;
  dia_semana: string | null;
  horario: string | null;
  local: string | null;
  status: StatusCelula;
  ativa: boolean;
  criado_em: string;
  criado_por: string;
  deletado: boolean;
};

export type CelulaUpdatePayload = {
  grupo_id: number | null;
  nome: string;
  categoria: string | null;
  dia_semana: string | null;
  horario: string | null;
  local: string | null;
  atualizado_em: string;
  atualizado_por: string;
};

export type CelulaStatusPayload = {
  status: StatusCelula;
  ativa: boolean;
  atualizado_em: string;
  atualizado_por: string;
};

export type CelulaGrupoRow = Pick<CelulaRow, "id" | "grupo_id" | "atualizado_em">;

export type VinculoGrupoCelula = {
  id: number;
  grupoId: number | null;
  atualizadoEm: string | null;
};

export type CelulaListRow = {
  id: number;
  nome: string;
  status?: string | null;
  ativa?: boolean;
  categoria?: string | null;
  grupo_id?: number | null;
  dia_semana?: string | null;
  horario?: string | null;
  local?: string | null;
  grupos?: {
    id: number;
    nome: string | null;
    deletado: boolean;
  } | null;
  membros_celula: {
    id: number;
    papel_celula: string | null;
    deletado: boolean;
    data_saida: string | null;
    membros: {
      id: number;
      nome: string | null;
      deletado: boolean;
    } | null;
  }[] | null;
};
