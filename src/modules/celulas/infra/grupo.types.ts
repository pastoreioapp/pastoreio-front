import type { Grupo } from "../domain/grupo";

export type DadosGrupo = Pick<Grupo, "nome" | "tipo" | "grupoPai">;

export type GrupoPersistido = Grupo & {
  criadoEm: string;
  atualizadoEm: string | null;
};

export type GrupoRow = {
  id: number;
  nome: string;
  grupo_pai: number | null;
  tipo: string | null;
  deletado: boolean;
  criado_em: string;
  atualizado_em: string | null;
};
