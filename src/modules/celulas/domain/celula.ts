import type { StatusCelula } from "./status-celula";

export interface Celula {
  id: number;
  grupoId: number | null;
  nome: string;
  categoria: string | null;
  diaSemana: string | null;
  horario: string | null;
  local: string | null;
  status: StatusCelula;
  criadoEm: string;
  criadoPor: string;
  atualizadoEm: string | null;
  atualizadoPor: string | null;
  deletado: boolean;
}
