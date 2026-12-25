"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  TextField,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { updateUsuario } from "@/app/actions/secretaria/usuarios";
import type {
  ContaUsuarioDto,
  UpdateContaUsuarioDto,
} from "@/modules/controleacesso/application/dtos";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: theme.palette.primary.main },
} as const;

export function ModalEditarUsuario({
  open,
  conta,
  onClose,
  onSuccess,
}: {
  open: boolean;
  conta: ContaUsuarioDto;
  onClose: () => void;
  onSuccess: (conta: ContaUsuarioDto) => void;
}) {
  const [nome, setNome] = useState(conta.nome);
  const [email, setEmail] = useState(conta.email);
  const [telefone, setTelefone] = useState(conta.telefone);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNome(conta.nome);
    setEmail(conta.email);
    setTelefone(conta.telefone);
  }, [open, conta]);

  async function handleSalvar() {
    const dto: UpdateContaUsuarioDto = {};
    const nomeInformado = nome.trim();
    if (nomeInformado !== (conta.nome ?? "").trim()) dto.nome = nomeInformado;
    if (email.trim() !== (conta.email ?? "").trim()) dto.email = email.trim();
    if (telefone.trim() !== (conta.telefone ?? "").trim()) {
      dto.telefone = telefone.trim();
    }

    if (Object.keys(dto).length === 0) {
      onClose();
      return;
    }

    try {
      setSalvando(true);
      const atualizada = await updateUsuario(conta.id, dto);
      enqueueSnackbar("Conta atualizada com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess(atualizada);
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error ? error.message : "Erro ao atualizar conta",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <ModalHeader titulo="Editar identificação" onClose={onClose} />
      <DialogContent sx={{ pt: 1 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            fullWidth
            sx={inputSx}
          />
          <TextField
            label="E-mail de acesso"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            sx={inputSx}
          />
          <TextField
            label="Telefone de acesso"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            fullWidth
            sx={inputSx}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={salvando}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={() => void handleSalvar()} disabled={salvando}>
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}