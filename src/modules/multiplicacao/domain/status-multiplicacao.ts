export enum StatusMultiplicacao {
  EM_PLANEJAMENTO = "Em planejamento",
  EM_ANALISE = "Em análise",
  FINALIZADA = "Finalizada",
}

export const STATUS_MULTIPLICACAO = [
  StatusMultiplicacao.EM_PLANEJAMENTO,
  StatusMultiplicacao.EM_ANALISE,
  StatusMultiplicacao.FINALIZADA,
] as const;

export function isStatusMultiplicacao(
  value: string,
): value is StatusMultiplicacao {
  return STATUS_MULTIPLICACAO.includes(value as StatusMultiplicacao);
}

export function parseStatusMultiplicacao(
  value: unknown,
): StatusMultiplicacao {
  if (typeof value !== "string") {
    return StatusMultiplicacao.EM_PLANEJAMENTO;
  }

  const normalized = value.trim();
  if (isStatusMultiplicacao(normalized)) {
    return normalized;
  }

  const legacyStatus: Record<string, StatusMultiplicacao> = {
    PLANEJADA: StatusMultiplicacao.EM_PLANEJAMENTO,
    EM_ANDAMENTO: StatusMultiplicacao.EM_ANALISE,
    AUTORIZADA: StatusMultiplicacao.EM_ANALISE,
    CONCLUIDA: StatusMultiplicacao.FINALIZADA,
    CANCELADA: StatusMultiplicacao.EM_PLANEJAMENTO,
  };

  const chave = normalized
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, "_");

  if (chave === "EM_PLANEJAMENTO") {
    return StatusMultiplicacao.EM_PLANEJAMENTO;
  }
  if (chave === "EM_ANALISE") {
    return StatusMultiplicacao.EM_ANALISE;
  }
  if (chave === "FINALIZADA") {
    return StatusMultiplicacao.FINALIZADA;
  }

  return legacyStatus[chave] ?? StatusMultiplicacao.EM_PLANEJAMENTO;
}

export function statusMultiplicacaoParaConsulta(
  status: StatusMultiplicacao,
): string[] {
  if (status === StatusMultiplicacao.EM_ANALISE) {
    return [StatusMultiplicacao.EM_ANALISE, "Autorizada", "AUTORIZADA"];
  }

  return [status];
}
