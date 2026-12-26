export interface TrajetoriaRow {
  id: number;
  nome: string;
}

export interface FaseRow {
  id: number;
  nome: string;
  ordem: number | null;
}

export interface PassoRow {
  id: number;
  nome: string;
  ordem: number | null;
  grupo_id: number | null;
}

export interface MembroPassoRow {
  passo_id: number;
  status: string | null;
  data_inicio: string | null;
  data_conclusao: string | null;
}

export interface NovaFasePayload {
  trajetoria_id: number;
  nome: string;
  ordem: number;
}

export interface NovoPassoPayload {
  trajetoria_id: number;
  grupo_id: number | null;
  nome: string;
  ordem: number;
}

export interface FaseUpdatePayload {
  nome?: string;
  ordem?: number;
  deletado?: boolean;
}

export interface PassoUpdatePayload {
  nome?: string;
  grupo_id?: number | null;
  ordem?: number;
  deletado?: boolean;
}
