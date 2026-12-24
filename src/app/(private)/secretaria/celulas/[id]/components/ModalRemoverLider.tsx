"use client";

import { useEffect, useState } from "react";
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
import type { LiderCelulaDto } from "@/modules/celulas/application/dtos";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

const PAPEIS_RESTANTES = [
  PapelCelula.AUXILIAR_CELULA,
  PapelCelula.MEMBRO,
] as const;

type Props = {
  open: boolean;
  celulaId: number;
  lideres: LiderCelulaDto[];
  onClose: () => void;
  onSuccess: () => void;
  removerLider: (
    celulaId: number,
    liderMembroId: number,
    papel: string,
  ) => Promise<void>;
};

export function ModalRemoverLider({
  open,
  celulaId,
  lideres,
  onClose,
  onSuccess,
  removerLider,
}: Props) {
  const [liderMembroId, setLiderMembroId] = useState<number | "">("");
  const [papel, setPapel] = useState<PapelCelula>(PapelCelula.AUXILIAR_CELULA);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open) {
      setLiderMembroId("");
      setPapel(PapelCelula.AUXILIAR_CELULA);
      setSalvando(false);
      return;
    }
    setLiderMembroId(lideres[0]?.membroId ?? "");
  }, [open, lideres]);

  const handleSalvar = async () => {
    if (liderMembroId === "") return;
    try {
      setSalvando(true);
      await removerLider(celulaId, liderMembroId, papel);
      enqueueSnackbar("Liderança atualizada com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível remover o líder.",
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
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo="Remover líder"
        subtitulo="A pessoa permanece na célula com o papel escolhido."
        onClose={onClose}
        fecharDesabilitado={salvando}
      />
      <Box
        sx={{
          px: 3,
          py: 2.5,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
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
            Líder a remover
          </Typography>
          <FormControl fullWidth size="small">
            <Select
              value={liderMembroId}
              onChange={(event) =>
                setLiderMembroId(Number(event.target.value))
              }
              sx={{
                backgroundColor: theme.palette.surface.hover,
                borderRadius: 2,
              }}
            >
              {lideres.map((lider) => (
                <MenuItem key={lider.membroId} value={lider.membroId}>
                  {lider.nome?.trim() || `Membro #${lider.membroId}`}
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
            Papel após a remoção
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
              {PAPEIS_RESTANTES.map((opcao) => (
                <MenuItem key={opcao} value={opcao}>
                  {getFuncaoLabel(opcao)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography
            sx={{ mt: 1, fontSize: "0.8rem", color: "text.secondary" }}
          >
            Se a pessoa for membro de outra célula, ela só pode permanecer como
            auxiliar.
          </Typography>
        </Box>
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
        <Button
          onClick={onClose}
          disabled={salvando}
          sx={{ textTransform: "none" }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSalvar()}
          disabled={salvando || liderMembroId === ""}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Salvando..." : "Confirmar"}
        </Button>
      </Box>
    </Dialog>
  );
}
