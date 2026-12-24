export enum CategoriaCelula {
  JOVENS = "Jovens",
  ADULTOS = "Adultos",
  CASAIS = "Casais",
  CRIANCAS = "Crianças",
}

export const CATEGORIAS_CELULA = [
  CategoriaCelula.JOVENS,
  CategoriaCelula.ADULTOS,
  CategoriaCelula.CASAIS,
  CategoriaCelula.CRIANCAS,
] as const;

export function isCategoriaCelula(value: unknown): value is CategoriaCelula {
  return (
    typeof value === "string" &&
    CATEGORIAS_CELULA.includes(value as CategoriaCelula)
  );
}
