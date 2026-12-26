"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { contarConclusoesPasso } from "@/app/actions/secretaria/trajetoria";
import type { PassoGestaoDto } from "@/modules/trajetoria/application/dtos";

type Props = {
  passo: PassoGestaoDto;
  excluindo: boolean;
  onClose: () => void;
  onConfirmar: () => void;
  /** A contagem foi recusada: a lista da tela está desatualizada. */
  onRecusa: () => void;
};

type Contagem =
  | { status: "carregando" }
  | { status: "erro"; mensagem: string }
  | { status: "pronta"; total: number };

const ERRO_CONTAGEM = "Não foi possível contar as conclusões. Tente novamente.";

function textoContagem(total: number): string {
  if (total === 0) return "Nenhuma pessoa concluiu este passo.";
  if (total === 1) return "1 pessoa concluiu este passo.";
  return `${total} pessoas concluíram este passo.`;
}

export function DialogExcluirPasso({
  passo,
  excluindo,
  onClose,
  onConfirmar,
  onRecusa,
}: Props) {
  const [contagem, setContagem] = useState<Contagem>({ status: "carregando" });

  useEffect(() => {
    let ativo = true;

    async function contar() {
      try {
        const resultado = await contarConclusoesPasso(passo.id);
        if (!ativo) return;
        if (resultado.success) {
          setContagem({ status: "pronta", total: resultado.data });
        } else {
          setContagem({ status: "erro", mensagem: resultado.error });
          onRecusa();
        }
      } catch (error: unknown) {
        console.error(error);
        if (ativo) setContagem({ status: "erro", mensagem: ERRO_CONTAGEM });
      }
    }

    void contar();

    return () => {
      ativo = false;
    };
  }, [passo.id, onRecusa]);

  return (
    <Dialog open onClose={excluindo ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Excluir passo</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ wordBreak: "break-word" }}>
          Excluir &quot;{passo.nome}&quot;?
        </DialogContentText>
        {contagem.status === "carregando" && (
          <Box display="flex" justifyContent="center" mt={2}>
            <CircularProgress size={28} aria-label="Contando conclusões" />
          </Box>
        )}
        {contagem.status === "erro" && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {contagem.mensagem}
          </Alert>
        )}
        {contagem.status === "pronta" && (
          <>
            <DialogContentText sx={{ mt: 1, fontWeight: 700 }}>
              {textoContagem(contagem.total)}
            </DialogContentText>
            <DialogContentText sx={{ mt: 1 }}>
              Esta tela não permite desfazer a exclusão.
            </DialogContentText>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={excluindo}>
          Cancelar
        </Button>
        {contagem.status === "pronta" && (
          <Button color="error" variant="contained" onClick={onConfirmar} disabled={excluindo}>
            {excluindo ? "Excluindo..." : "Excluir"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
