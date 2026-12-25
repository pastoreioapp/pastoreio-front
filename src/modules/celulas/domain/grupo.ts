import type { TipoGrupo } from "./tipo-grupo";

export interface Grupo {
  id: number;
  nome: string;
  grupoPai: number | null;
  tipo: TipoGrupo;
  deletado: boolean;
}
