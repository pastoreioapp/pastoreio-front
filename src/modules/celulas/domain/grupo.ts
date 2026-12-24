export interface Grupo {
  id: number;
  nome: string;
  grupoPai: number | null;
  tipo: string | null;
  deletado: boolean;
}
