export enum TipoFrequencia {
  CELULA = "CELULA",
  CURSO = "CURSO",
  ACOMPANHAMENTO_PASTORAL = "ACOMPANHAMENTO_PASTORAL",
}

export const TIPO_FREQUENCIA_LABEL: Record<TipoFrequencia, string> = {
  [TipoFrequencia.CELULA]: "Célula",
  [TipoFrequencia.CURSO]: "Curso",
  [TipoFrequencia.ACOMPANHAMENTO_PASTORAL]: "Acomp. Pastoral",
};
