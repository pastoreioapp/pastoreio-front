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
import type { MembroDaCelulaListItemDto } from "@/modules/celulas/application/dtos";
import {
  PAPEIS_VINCULO_CELULA,
  PapelCelula,
} from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

type Props = {
  open: boolean;
  membro: MembroDaCelulaListItemDto | null;
  onClose: () => void;
  onSuccess: () => void;
  alterarPapel: (vinculoId: number, papel: string) => Promise<void>;
};

export function ModalAlterarPapel({
  open,
  membro,
  onClose,
  onSuccess,
  alterarPapel,
}: Props) {
  const [papel, setPapel] = useState<PapelCelula>(PapelCelula.MEMBRO);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open || !membro) return;
    const atual = membro.funcao;
    setPapel(
      atual && (PAPEIS_VINCULO_CELULA as readonly PapelCelula[]).includes(atual)
        ? atual
        : PapelCelula.MEMBRO,
    );
    setSalvando(false);
  }, [open, membro]);

  const handleSalvar = async () => {
    if (!membro) return;
    try {
      setSalvando(true);
      await alterarPapel(membro.vinculoId, papel);
      enqueueSnackbar("Papel atualizado com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar o papel.",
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
        titulo="Alterar papel"
        subtitulo={membro?.nome ?? "Pessoa da célula"}
        onClose={onClose}
        fecharDesabilitado={salvando}
      />
      <Box sx={{ px: 3, py: 2.5 }}>
        <Typography
          sx={{
            fontSize: "0.75rem",
            fontWeight: 700,
            textTransform: "uppercase",
            color: theme.palette.text.body,
            mb: 1,
          }}
        >
          Papel
        </Typography>
        <FormControl fullWidth size="small">
          <Select
            value={papel}
            onChange={(event) => setPapel(event.target.value as PapelCelula)}
            sx={{
              backgroundColor: theme.palette.surface.hover,
              borderRadius: 2,
            }}
          >
            {PAPEIS_VINCULO_CELULA.map((opcao) => (
              <MenuItem key={opcao} value={opcao}>
                {getFuncaoLabel(opcao)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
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
          onClick={() => void handleSalvar()}
          disabled={salvando || !membro}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Salvando..." : "Salvar"}
        </Button>
      </Box>
    </Dialog>
  );
}
