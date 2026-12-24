"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  FormControl,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import type {
  CelulaListItemDto,
  MembroDaCelulaListItemDto,
} from "@/modules/celulas/application/dtos";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

const PAPEIS_TRANSFERENCIA = [
  PapelCelula.AUXILIAR_CELULA,
  PapelCelula.MEMBRO,
] as const;

type Props = {
  open: boolean;
  membro: MembroDaCelulaListItemDto | null;
  celulaOrigemId: number;
  onClose: () => void;
  onSuccess: () => void;
  listCelulas: () => Promise<CelulaListItemDto[]>;
  transferir: (
    vinculoId: number,
    celulaDestinoId: number,
    papel: string,
  ) => Promise<void>;
};

export function ModalTransferirMembro({
  open,
  membro,
  celulaOrigemId,
  onClose,
  onSuccess,
  listCelulas,
  transferir,
}: Props) {
  const [celulas, setCelulas] = useState<CelulaListItemDto[]>([]);
  const [destinoId, setDestinoId] = useState<number | "">("");
  const [papel, setPapel] = useState<PapelCelula>(PapelCelula.MEMBRO);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const listCelulasRef = useRef(listCelulas);
  listCelulasRef.current = listCelulas;

  useEffect(() => {
    if (!open) {
      setDestinoId("");
      setPapel(PapelCelula.MEMBRO);
      setErro(null);
      setSalvando(false);
      return;
    }

    let ativo = true;
    async function carregar() {
      try {
        setCarregando(true);
        setErro(null);
        const data = await listCelulasRef.current();
        if (!ativo) return;
        setCelulas(data.filter((celula) => celula.id !== celulaOrigemId));
      } catch (error: unknown) {
        if (!ativo) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar células de destino",
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();
    return () => {
      ativo = false;
    };
  }, [open, celulaOrigemId]);

  const handleTransferir = async () => {
    if (!membro || destinoId === "") return;
    try {
      setSalvando(true);
      await transferir(membro.vinculoId, destinoId, papel);
      enqueueSnackbar("Pessoa transferida com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível transferir a pessoa.",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo="Transferir"
        subtitulo={membro?.nome ?? "Pessoa da célula"}
        onClose={onClose}
        fecharDesabilitado={salvando}
      />
      <Box sx={{ px: 3, py: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
        {erro ? (
          <Typography color="error">{erro}</Typography>
        ) : (
          <>
            <Box>
              <Typography
                sx={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: theme.palette.text.body,
                  mb: 1,
                }}
              >
                Célula de destino
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={destinoId}
                  displayEmpty
                  disabled={carregando}
                  onChange={(event) =>
                    setDestinoId(Number(event.target.value) || "")
                  }
                  sx={{
                    backgroundColor: theme.palette.surface.hover,
                    borderRadius: 2,
                  }}
                >
                  <MenuItem value="">
                    {carregando ? "Carregando..." : "Selecione a célula"}
                  </MenuItem>
                  {celulas.map((celula) => (
                    <MenuItem key={celula.id} value={celula.id}>
                      {celula.nome}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: theme.palette.text.body,
                  mb: 1,
                }}
              >
                Papel no destino
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={papel}
                  onChange={(event) =>
                    setPapel(event.target.value as PapelCelula)
                  }
                  sx={{
                    backgroundColor: theme.palette.surface.hover,
                    borderRadius: 2,
                  }}
                >
                  {PAPEIS_TRANSFERENCIA.map((opcao) => (
                    <MenuItem key={opcao} value={opcao}>
                      {getFuncaoLabel(opcao)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </>
        )}
      </Box>
      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.5,
          borderTop: `1px solid ${theme.palette.border.neutral}`,
        }}
      >
        <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleTransferir()}
          disabled={salvando || !membro || destinoId === ""}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Transferindo..." : "Transferir"}
        </Button>
      </Box>
    </Dialog>
  );
}
