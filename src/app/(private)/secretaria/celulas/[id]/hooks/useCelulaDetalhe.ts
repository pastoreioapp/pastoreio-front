"use client";

import { useCallback, useEffect, useState } from "react";
import { listTodosMembrosDaCelula } from "@/app/actions/celulas";
import {
  alterarStatusCelula,
  excluirCelula,
  getCelula,
  updateCelula,
} from "@/app/actions/secretaria/celulas";
import type {
  CelulaDetalheDto,
  MembroDaCelulaListItemDto,
  UpdateCelulaDto,
} from "@/modules/celulas/application/dtos";
import type { StatusCelula } from "@/modules/celulas/domain/status-celula";

export function useCelulaDetalhe(celulaId: number | null) {
  const [celula, setCelula] = useState<CelulaDetalheDto | null>(null);
  const [membros, setMembros] = useState<MembroDaCelulaListItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const refetch = useCallback(() => {
    setFetchTrigger((prev) => prev + 1);
  }, []);

  const aplicarEdicaoMembro = useCallback(
    (atualizado: Partial<MembroDaCelulaListItemDto>) => {
      if (atualizado.id == null) return;
      setMembros((atual) =>
        atual.map((membro) =>
          membro.id === atualizado.id ? { ...membro, ...atualizado } : membro,
        ),
      );
    },
    [],
  );

  useEffect(() => {
    if (celulaId == null || !Number.isFinite(celulaId)) {
      setCelula(null);
      setMembros([]);
      setErro("Identificador da célula inválido");
      setLoading(false);
      return;
    }

    const resolvedCelulaId = celulaId;
    let isMounted = true;

    async function fetchData() {
      try {
        if (fetchTrigger === 0) setLoading(true);
        setErro(null);
        const [celulaData, membrosData] = await Promise.all([
          getCelula(resolvedCelulaId),
          listTodosMembrosDaCelula(resolvedCelulaId),
        ]);
        if (!isMounted) return;
        setCelula(celulaData);
        setMembros(membrosData);
      } catch (error: unknown) {
        if (!isMounted) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar detalhes da célula",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [celulaId, fetchTrigger]);

  const salvarDados = useCallback(
    async (dto: UpdateCelulaDto) => {
      if (celulaId == null) return;
      await updateCelula(celulaId, dto);
      refetch();
    },
    [celulaId, refetch],
  );

  const alterarStatus = useCallback(
    async (status: StatusCelula) => {
      if (celulaId == null) return;
      await alterarStatusCelula(celulaId, status);
      refetch();
    },
    [celulaId, refetch],
  );

  const excluir = useCallback(async () => {
    if (celulaId == null) return;
    await excluirCelula(celulaId);
  }, [celulaId]);

  return {
    celula,
    membros,
    loading,
    erro,
    refetch,
    aplicarEdicaoMembro,
    salvarDados,
    alterarStatus,
    excluir,
  };
}
