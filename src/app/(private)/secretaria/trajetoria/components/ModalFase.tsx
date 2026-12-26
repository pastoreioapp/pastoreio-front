"use client";

import { useState, type FormEvent } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  TextField,
} from "@mui/material";
import type { FaseGestaoDto } from "@/modules/trajetoria/application/dtos";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { inputSx } from "../lib/inputSx";

type Props = {
  /** `null` = nova fase. */
  fase: FaseGestaoDto | null;
  salvando: boolean;
  onClose: () => void;
  onSalvar: (nome: string) => void;
};

export function ModalFase({ fase, salvando, onClose, onSalvar }: Props) {
  const [nome, setNome] = useState(fase?.nome ?? "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (salvando || !nome.trim()) return;
    onSalvar(nome.trim());
  };

  return (
    <Dialog
      open
      aria-labelledby="modal-fase-titulo"
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo={fase ? "Editar fase" : "Nova fase"}
        subtitulo={fase ? "Altere o nome da fase." : "A fase entra no fim da trajetória."}
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="modal-fase-titulo"
      />
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
          <TextField
            label="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            fullWidth
            required
            autoFocus
            sx={inputSx}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={salvando || !nome.trim()}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
