export type EtapaCompensacao = {
  executar: () => Promise<void>;
  desfazer: () => Promise<void>;
};

export async function executarComCompensacao(
  etapas: EtapaCompensacao[],
): Promise<void> {
  const concluidas: EtapaCompensacao[] = [];

  try {
    for (const etapa of etapas) {
      await etapa.executar();
      concluidas.push(etapa);
    }
  } catch (erroOriginal) {
    const falhasCompensacao: string[] = [];

    for (const etapa of [...concluidas].reverse()) {
      try {
        await etapa.desfazer();
      } catch (erroCompensacao) {
        falhasCompensacao.push(
          erroCompensacao instanceof Error
            ? erroCompensacao.message
            : "falha ao desfazer uma etapa",
        );
      }
    }

    if (falhasCompensacao.length > 0) {
      const original =
        erroOriginal instanceof Error
          ? erroOriginal.message
          : "Erro na operação.";
      throw new Error(
        `A operação ficou incompleta: ${original} Não foi possível desfazer todas as etapas anteriores.`,
      );
    }

    throw erroOriginal;
  }
}
