"use client";

import { useCallback, useEffect, useState } from "react";
import {
  aprovarMultiplicacao,
  listMultiplicacoesEmAnalise,
  rejeitarMultiplicacao,
} from "@/app/actions/secretaria/multiplicacoes";
import type { MultiplicacaoEmAnaliseDto } from "@/modules/multiplicacao/application/dtos";

export function useMultiplicacoesSecretaria() {
  const [solicitacoes, setSolicitacoes] = useState<MultiplicacaoEmAnaliseDto[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const refetch = useCallback(() => {
    setFetchTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        if (fetchTrigger === 0) setLoading(true);
        setErro(null);
        const data = await listMultiplicacoesEmAnalise();
        if (!isMounted) return;
        setSolicitacoes(data);
      } catch (error: unknown) {
        if (!isMounted) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as solicitações de multiplicação.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [fetchTrigger]);

  const aprovar = useCallback(
    async (multiplicacaoId: number) => {
      await aprovarMultiplicacao(multiplicacaoId);
      refetch();
    },
    [refetch],
  );

  const rejeitar = useCallback(
    async (multiplicacaoId: number, motivo: string) => {
      await rejeitarMultiplicacao(multiplicacaoId, motivo);
      refetch();
    },
    [refetch],
  );

  return { solicitacoes, loading, erro, refetch, aprovar, rejeitar };
}
