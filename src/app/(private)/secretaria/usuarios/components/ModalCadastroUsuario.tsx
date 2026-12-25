"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  TextField,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { createUsuario } from "@/app/actions/secretaria/usuarios";
import type {
  ContaUsuarioDto,
  CreateContaUsuarioDto,
} from "@/modules/controleacesso/application/dtos";
import { PAPEIS_ATRIBUIVEIS } from "@/modules/controleacesso/domain/papeis-conta";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";
import { rotuloPerfil } from "../lib/perfilLabels";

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

export function ModalCadastroUsuario({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (conta: ContaUsuarioDto) => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [papeis, setPapeis] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setNome("");
    setEmail("");
    setTelefone("");
    setSenha("");
    setPapeis([]);
    setErroForm(null);
  }, [open]);

  function togglePapel(papel: string) {
    setPapeis((atual) =>
      atual.includes(papel)
        ? atual.filter((p) => p !== papel)
        : [...atual, papel],
    );
  }

  function validar(): string | null {
    const emailInformado = email.trim();
    const telefoneInformado = telefone.trim();
    if (!emailInformado && !telefoneInformado) {
      return "Informe um e-mail ou telefone para o acesso.";
    }
    if (senha.trim().length < 6) {
      return "A senha deve ter pelo menos 6 caracteres.";
    }
    if (papeis.length === 0) {
      return "Selecione ao menos um papel atribuível.";
    }
    return null;
  }

  async function handleSalvar() {
    const erro = validar();
    if (erro) {
      setErroForm(erro);
      return;
    }
    setErroForm(null);

    const dto: CreateContaUsuarioDto = {
      senha: senha.trim(),
      papeis,
    };
    const nomeInformado = nome.trim();
    if (nomeInformado) dto.nome = nomeInformado;
    if (email.trim()) dto.email = email.trim();
    if (telefone.trim()) dto.telefone = telefone.trim();

    try {
      setSalvando(true);
      const conta = await createUsuario(dto);
      enqueueSnackbar("Conta cadastrada com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess(conta);
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error ? error.message : "Erro ao cadastrar conta",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <ModalHeader titulo="Cadastrar usuário" onClose={onClose} />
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
          <TextField
            label="Senha inicial"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            fullWidth
            sx={inputSx}
            helperText="Mínimo de 6 caracteres"
          />
          <Box>
            <FormGroup>
              {PAPEIS_ATRIBUIVEIS.map((papel) => (
                <FormControlLabel
                  key={papel}
                  control={
                    <Checkbox
                      checked={papeis.includes(papel)}
                      onChange={() => togglePapel(papel)}
                    />
                  }
                  label={rotuloPerfil(papel)}
                />
              ))}
            </FormGroup>
            {erroForm && (
              <FormHelperText error sx={{ mt: 0.5 }}>
                {erroForm}
              </FormHelperText>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={salvando}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={() => void handleSalvar()} disabled={salvando}>
          Cadastrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}