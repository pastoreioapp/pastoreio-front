"use client";

import { useCallback, useEffect, useState } from "react";
import { getEstruturaGrupos } from "@/app/actions/secretaria/grupos";
import type { EstruturaGruposDto } from "@/modules/celulas/application/dtos";

export function useEstruturaGrupos() {
  const [estrutura, setEstrutura] = useState<EstruturaGruposDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const recarregar = useCallback(() => {
    setFetchTrigger((atual) => atual + 1);
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        if (fetchTrigger === 0) setLoading(true);
        setErro(null);
        const dados = await getEstruturaGrupos();
        if (!ativo) return;
        setEstrutura(dados);
      } catch (error: unknown) {
        if (!ativo) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar a estrutura de grupos",
        );
      } finally {
        if (ativo) setLoading(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [fetchTrigger]);

  return { estrutura, loading, erro, recarregar };
}