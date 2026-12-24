export enum PapelCelula {
  LIDER_CELULA = "LIDER_CELULA",
  AUXILIAR_CELULA = "AUXILIAR_CELULA",
  MEMBRO = "MEMBRO",
  VISITANTE = "VISITANTE",
}

export const PAPEIS_CELULA = [
  PapelCelula.LIDER_CELULA,
  PapelCelula.AUXILIAR_CELULA,
  PapelCelula.MEMBRO,
  PapelCelula.VISITANTE,
] as const;

export const PAPEIS_CELULA_LIDERANCA = [
  PapelCelula.LIDER_CELULA,
  PapelCelula.AUXILIAR_CELULA,
] as const;

export function isPapelCelula(value: string): value is PapelCelula {
  return PAPEIS_CELULA.includes(value as PapelCelula);
}

export function parsePapelCelula(value: unknown): PapelCelula | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toUpperCase();

  return isPapelCelula(normalized) ? normalized : null;
}

export function papelEfetivoNaCelula(
  papel: PapelCelula | null | undefined,
): PapelCelula {
  return papel ?? PapelCelula.MEMBRO;
}

export function papelContaComoMembro(
  papel: PapelCelula | null | undefined,
): boolean {
  const efetivo = papelEfetivoNaCelula(papel);
  return (
    efetivo !== PapelCelula.LIDER_CELULA &&
    efetivo !== PapelCelula.AUXILIAR_CELULA &&
    efetivo !== PapelCelula.VISITANTE
  );
}

export function isPapelLiderancaCelula(
  papel: PapelCelula | null | undefined,
): boolean {
  return (
    papel === PapelCelula.LIDER_CELULA ||
    papel === PapelCelula.AUXILIAR_CELULA
  );
}

export const PAPEIS_VINCULO_CELULA = [
  PapelCelula.AUXILIAR_CELULA,
  PapelCelula.MEMBRO,
  PapelCelula.VISITANTE,
] as const;

export function papeisPermitidosParaVinculo(
  celulas: ReadonlyArray<{
    celulaId: number;
    papel: PapelCelula | null;
  }>,
  celulaId: number,
): PapelCelula[] {
  const outras = celulas.filter((vinculo) => vinculo.celulaId !== celulaId);
  const jaEMembroDeOutra = outras.some((vinculo) =>
    papelContaComoMembro(vinculo.papel),
  );
  const jaLideraOutra = outras.some((vinculo) =>
    isPapelLiderancaCelula(vinculo.papel),
  );

  return PAPEIS_VINCULO_CELULA.filter((papel) => {
    if (papel === PapelCelula.MEMBRO && jaEMembroDeOutra) return false;
    if (papel === PapelCelula.AUXILIAR_CELULA && jaLideraOutra) return false;
    return true;
  });
}
