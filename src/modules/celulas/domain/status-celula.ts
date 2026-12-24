export enum StatusCelula {
  ATIVA = "ATIVA",
  EM_MULTIPLICACAO = "EM_MULTIPLICACAO",
  INATIVA = "INATIVA",
}

export const STATUS_CELULA = [
  StatusCelula.ATIVA,
  StatusCelula.EM_MULTIPLICACAO,
  StatusCelula.INATIVA,
] as const;

export const ROTULO_STATUS_CELULA: Record<StatusCelula, string> = {
  [StatusCelula.ATIVA]: "Ativa",
  [StatusCelula.EM_MULTIPLICACAO]: "Em multiplicação",
  [StatusCelula.INATIVA]: "Inativa",
};

export function isStatusCelula(value: unknown): value is StatusCelula {
  return (
    typeof value === "string" &&
    STATUS_CELULA.includes(value as StatusCelula)
  );
}

export function parseStatusCelula(value: unknown): StatusCelula | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (isStatusCelula(trimmed)) {
    return trimmed;
  }

  const normalized = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, "_");

  if (normalized === "ATIVA") return StatusCelula.ATIVA;
  if (normalized === "INATIVA") return StatusCelula.INATIVA;
  if (normalized === "EM_MULTIPLICACAO") return StatusCelula.EM_MULTIPLICACAO;

  return null;
}

export function celulaEmFuncionamento(status: StatusCelula): boolean {
  return (
    status === StatusCelula.ATIVA || status === StatusCelula.EM_MULTIPLICACAO
  );
}

export function ativaFromStatus(status: StatusCelula): boolean {
  return status !== StatusCelula.INATIVA;
}
