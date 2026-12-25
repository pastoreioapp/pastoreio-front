export enum TipoGrupo {
  SEDE = "SEDE",
  REDE = "REDE",
  CAMPUS = "CAMPUS",
  DISTRITO = "DISTRITO",
  AREA = "AREA",
  SETOR = "SETOR",
}

export const TIPOS_GRUPO = [
  TipoGrupo.SEDE,
  TipoGrupo.REDE,
  TipoGrupo.CAMPUS,
  TipoGrupo.DISTRITO,
  TipoGrupo.AREA,
  TipoGrupo.SETOR,
] as const;

export const ROTULO_TIPO_GRUPO: Readonly<Record<TipoGrupo, string>> = {
  [TipoGrupo.SEDE]: "Sede",
  [TipoGrupo.REDE]: "Rede",
  [TipoGrupo.CAMPUS]: "Campus",
  [TipoGrupo.DISTRITO]: "Distrito",
  [TipoGrupo.AREA]: "Área",
  [TipoGrupo.SETOR]: "Setor",
};

export const TIPO_GRUPO_SUPERIOR: Readonly<Record<TipoGrupo, TipoGrupo | null>> = {
  [TipoGrupo.SEDE]: null,
  [TipoGrupo.REDE]: TipoGrupo.SEDE,
  [TipoGrupo.CAMPUS]: TipoGrupo.REDE,
  [TipoGrupo.DISTRITO]: TipoGrupo.CAMPUS,
  [TipoGrupo.AREA]: TipoGrupo.DISTRITO,
  [TipoGrupo.SETOR]: TipoGrupo.AREA,
};

export function isTipoGrupo(valor: unknown): valor is TipoGrupo {
  return typeof valor === "string" && TIPOS_GRUPO.includes(valor as TipoGrupo);
}

export function parseTipoGrupo(valor: unknown): TipoGrupo | null {
  if (typeof valor !== "string") return null;

  const normalizado = valor
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  return isTipoGrupo(normalizado) ? normalizado : null;
}
