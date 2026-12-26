"use client";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { FaseGestaoDto } from "@/modules/trajetoria/application/dtos";

type Props = {
  fase: FaseGestaoDto;
  excluindo: boolean;
  onClose: () => void;
  onConfirmar: () => void;
};

function destinoDosPassos(total: number): string {
  if (total === 0) return "A fase não tem passos.";
  if (total === 1) {
    return "O passo desta fase vai para \"Sem fase\", com as conclusões das pessoas.";
  }
  return `Os ${total} passos desta fase vão para "Sem fase", com as conclusões das pessoas.`;
}

export function DialogExcluirFase({ fase, excluindo, onClose, onConfirmar }: Props) {
  return (
    <Dialog open onClose={excluindo ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Excluir fase</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ wordBreak: "break-word" }}>
          Confirma a exclusão de &quot;{fase.nome}&quot;?
        </DialogContentText>
        <DialogContentText sx={{ mt: 1 }}>
          {destinoDosPassos(fase.passos.length)}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={excluindo}>
          Cancelar
        </Button>
        <Button color="error" variant="contained" onClick={onConfirmar} disabled={excluindo}>
          {excluindo ? "Excluindo..." : "Excluir"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
