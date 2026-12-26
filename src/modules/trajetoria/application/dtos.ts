export interface TrajetoriaDoMembroDto {
  id: number;
  nome: string;
  grupos: GrupoComPassosDto[];
}

/** Fase com passos. O grupo "Sem fase" vem por último, com `id` e `numero` nulos. */
export interface GrupoComPassosDto {
  id: number | null;
  nome: string;
  numero: number | null;
  passos: PassoDoMembroDto[];
}

export interface PassoDoMembroDto {
  id: number;
  nome: string;
  concluido: boolean;
}

export interface AlteracoesTrajetoriaDto {
  marcados: number[];
  desmarcados: number[];
}

export interface EstruturaTrajetoriaDto {
  id: number;
  nome: string;
  /** Em ordem de exibição, incluindo fases sem passos. */
  fases: FaseGestaoDto[];
  semFase: PassoGestaoDto[];
}

export interface FaseGestaoDto {
  id: number;
  nome: string;
  passos: PassoGestaoDto[];
}

export interface PassoGestaoDto {
  id: number;
  nome: string;
}

export interface SalvarFaseDto {
  nome: string;
}

export interface SalvarPassoDto {
  nome: string;
  /** `null` = sem fase. */
  faseId: number | null;
}

export type ResultadoTrajetoriaDto<T = null> =
  | { success: true; data: T }
  | { success: false; error: string };
