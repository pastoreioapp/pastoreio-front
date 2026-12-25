"use client";

import { useCallback, useEffect, useState } from "react";
import { listUsuarios } from "@/app/actions/secretaria/usuarios";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<ContaUsuarioDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const refetch = useCallback(() => {
    setFetchTrigger((prev) => prev + 1);
  }, []);

  const aplicarConta = useCallback((conta: ContaUsuarioDto) => {
    setUsuarios((lista) => {
      const existe = lista.some((item) => item.id === conta.id);
      if (!existe) return [...lista, conta];
      return lista.map((item) => (item.id === conta.id ? conta : item));
    });
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        if (fetchTrigger === 0) setLoading(true);
        setErro(null);
        const data = await listUsuarios();
        if (!isMounted) return;
        setUsuarios(data);
      } catch (error: unknown) {
        if (!isMounted) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar usuários",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [fetchTrigger]);

  return { usuarios, loading, erro, refetch, aplicarConta };
}