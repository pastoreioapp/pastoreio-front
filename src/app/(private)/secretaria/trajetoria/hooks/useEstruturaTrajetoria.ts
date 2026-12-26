"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getEstruturaTrajetoria } from "@/app/actions/secretaria/trajetoria";
import type { EstruturaTrajetoriaDto } from "@/modules/trajetoria/application/dtos";

export function useEstruturaTrajetoria() {
  /** `null` depois de carregar = não há trajetória ativa. */
  const [estrutura, setEstrutura] = useState<EstruturaTrajetoriaDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const ultimaRequisicao = useRef(0);

  /** Resolve depois de a tela receber os dados, para liberar as ações só então. */
  const recarregar = useCallback(async () => {
    const requisicao = ++ultimaRequisicao.current;
    try {
      const dados = await getEstruturaTrajetoria();
      if (requisicao !== ultimaRequisicao.current) return;
      setEstrutura(dados);
      setErro(null);
    } catch (error: unknown) {
      if (requisicao !== ultimaRequisicao.current) return;
      setErro(error instanceof Error ? error.message : "Erro ao carregar a trajetória");
    } finally {
      if (requisicao === ultimaRequisicao.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  return { estrutura, loading, erro, recarregar };
}
