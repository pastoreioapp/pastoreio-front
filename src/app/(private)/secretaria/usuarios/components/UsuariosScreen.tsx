"use client";

import { useMemo, useState } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import PageContainer from "@/ui/components/pages/PageContainer";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import { useUsuarios } from "../hooks/useUsuarios";
import { UsuariosSidebar } from "./UsuariosSidebar";
import { UsuarioDetalhe } from "./UsuarioDetalhe";
import { ModalCadastroUsuario } from "./ModalCadastroUsuario";

export function UsuariosScreen() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { usuarios, loading, erro, refetch, aplicarConta } = useUsuarios();
  const [contaSelecionadaId, setContaSelecionadaId] = useState<string | null>(
    null,
  );
  const [modalCadastro, setModalCadastro] = useState(false);

  const contaSelecionada = useMemo(() => {
    if (!contaSelecionadaId) return null;
    return usuarios.find((c) => c.id === contaSelecionadaId) ?? null;
  }, [usuarios, contaSelecionadaId]);

  const mostrarLista = !isMobile || !contaSelecionada;
  const mostrarDetalhe = !isMobile || !!contaSelecionada;

  function handleSelect(conta: ContaUsuarioDto) {
    setContaSelecionadaId(conta.id);
  }

  function handleContaAtualizada(conta: ContaUsuarioDto) {
    aplicarConta(conta);
    setContaSelecionadaId(conta.id);
    refetch();
  }

  function handleCadastroSuccess(conta: ContaUsuarioDto) {
    aplicarConta(conta);
    setContaSelecionadaId(conta.id);
    refetch();
  }

  return (
    <PageContainer
      title="Gerenciar usuários"
      description="Contas e papéis de acesso"
      allowedRoles={SECRETARIA_ROLES}
    >
      {loading ? (
        <LoadingBox />
      ) : erro ? (
        <ErrorBox message={erro} />
      ) : (
        <Box
          sx={{
            display: "flex",
            pt: 2,
            gap: { xs: 3, md: 5 },
            flexDirection: { xs: "column", md: "row" },
          }}
        >
          {mostrarLista && (
            <Box sx={{ width: { xs: "100%", md: 348 }, flexShrink: 0 }}>
              <UsuariosSidebar
                usuarios={usuarios}
                contaSelecionadaId={contaSelecionadaId}
                onSelect={handleSelect}
                onCadastrar={() => setModalCadastro(true)}
              />
            </Box>
          )}

          {mostrarDetalhe && (
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <UsuarioDetalhe
                conta={contaSelecionada}
                onBack={
                  isMobile && contaSelecionada
                    ? () => setContaSelecionadaId(null)
                    : undefined
                }
                onContaAtualizada={handleContaAtualizada}
              />
            </Box>
          )}

          <ModalCadastroUsuario
            open={modalCadastro}
            onClose={() => setModalCadastro(false)}
            onSuccess={handleCadastroSuccess}
          />
        </Box>
      )}
    </PageContainer>
  );
}