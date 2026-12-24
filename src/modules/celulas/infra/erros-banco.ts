type ErroBanco = {
  message: string;
  code?: string;
};

const MENSAGENS_INDICE: Record<string, string> = {
  ux_membros_celula_membro:
    "Esta pessoa já é membro de outra célula.",
  ux_membros_celula_lideranca:
    "Esta pessoa já é líder ou auxiliar de outra célula.",
  ux_membros_celula_par:
    "Esta pessoa já possui vínculo ativo nesta célula.",
  ux_membros_celula_lider:
    "Esta célula já possui um líder.",
  ux_multiplicacao_em_analise:
    "Já existe uma solicitação de multiplicação em análise para esta célula.",
};

export function mensagemErroBanco(error: ErroBanco | string): string {
  const message = typeof error === "string" ? error : error.message;
  const code = typeof error === "string" ? undefined : error.code;
  const texto = message.trim();

  if (
    texto.startsWith("<") ||
    /502|503|504|Bad Gateway|Service Unavailable|Gateway Timeout/i.test(texto)
  ) {
    return "Não foi possível conectar ao banco de dados. Tente novamente em instantes.";
  }

  if (code === "23505" || /duplicate key|unique constraint/i.test(texto)) {
    for (const [indice, mensagem] of Object.entries(MENSAGENS_INDICE)) {
      if (texto.includes(indice)) {
        return mensagem;
      }
    }
    return "Já existe um registro com estes dados.";
  }

  return message;
}
