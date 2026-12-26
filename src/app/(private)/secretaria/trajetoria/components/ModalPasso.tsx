"use client";

import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  MenuItem,
  TextField,
} from "@mui/material";
import type {
  FaseGestaoDto,
  PassoGestaoDto,
  SalvarPassoDto,
} from "@/modules/trajetoria/application/dtos";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { inputSx } from "../lib/inputSx";

/** O `Select` não aceita `null` como valor. */
const SEM_FASE = "sem-fase";

type Props = {
  /** `null` = novo passo. */
  passo: PassoGestaoDto | null;
  faseIdInicial: number | null;
  fases: FaseGestaoDto[];
  salvando: boolean;
  onClose: () => void;
  onSalvar: (dto: SalvarPassoDto) => void;
};

export function ModalPasso({
  passo,
  faseIdInicial,
  fases,
  salvando,
  onClose,
  onSalvar,
}: Props) {
  const [nome, setNome] = useState(passo?.nome ?? "");
  const [destino, setDestino] = useState(
    faseIdInicial === null ? SEM_FASE : String(faseIdInicial),
  );

  // A fase escolhida pode ter sido excluída por outra pessoa numa recarga.
  const destinoValido =
    destino === SEM_FASE || fases.some((fase) => String(fase.id) === destino);
  const podeSalvar = !salvando && nome.trim() !== "" && destinoValido;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!podeSalvar) return;
    onSalvar({
      nome: nome.trim(),
      faseId: destino === SEM_FASE ? null : Number(destino),
    });
  };

  return (
    <Dialog
      open
      aria-labelledby="modal-passo-titulo"
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo={passo ? "Editar passo" : "Novo passo"}
        subtitulo="Defina o nome e a fase do passo."
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="modal-passo-titulo"
      />
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              fullWidth
              required
              autoFocus
              sx={inputSx}
            />
            <TextField
              label="Fase"
              value={destinoValido ? destino : ""}
              onChange={(e) => setDestino(e.target.value)}
              select
              fullWidth
              sx={inputSx}
            >
              {fases.map((fase, indice) => (
                <MenuItem
                  key={fase.id}
                  value={String(fase.id)}
                  sx={{ whiteSpace: "normal", wordBreak: "break-word" }}
                >
                  {indice + 1}. {fase.nome}
                </MenuItem>
              ))}
              <MenuItem value={SEM_FASE}>Sem fase</MenuItem>
            </TextField>
            {passo ? (
              <Alert severity="info">
                Renomear mantém as conclusões de quem já fez o passo. Se o passo
                passar a ter outro significado, crie um novo à parte.
              </Alert>
            ) : null}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!podeSalvar}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
