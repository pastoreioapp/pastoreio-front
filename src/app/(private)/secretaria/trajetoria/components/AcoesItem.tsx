"use client";

import { Box, IconButton } from "@mui/material";
import {
  IconArrowDown,
  IconArrowUp,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";

type Props = {
  /** Nome do item, usado no rótulo acessível de cada botão. */
  alvo: string;
  primeiro: boolean;
  ultimo: boolean;
  desabilitado: boolean;
  onSubir: () => void;
  onDescer: () => void;
  onEditar: () => void;
  onExcluir: () => void;
};

export function AcoesItem({
  alvo,
  primeiro,
  ultimo,
  desabilitado,
  onSubir,
  onDescer,
  onEditar,
  onExcluir,
}: Props) {
  return (
    <Box sx={{ display: "flex", flexShrink: 0 }}>
      <IconButton
        size="small"
        onClick={onSubir}
        disabled={desabilitado || primeiro}
        aria-label={`Mover ${alvo} para cima`}
        title="Mover para cima"
      >
        <IconArrowUp size={18} />
      </IconButton>
      <IconButton
        size="small"
        onClick={onDescer}
        disabled={desabilitado || ultimo}
        aria-label={`Mover ${alvo} para baixo`}
        title="Mover para baixo"
      >
        <IconArrowDown size={18} />
      </IconButton>
      <IconButton
        size="small"
        onClick={onEditar}
        disabled={desabilitado}
        aria-label={`Editar ${alvo}`}
        title="Editar"
      >
        <IconPencil size={18} />
      </IconButton>
      <IconButton
        size="small"
        color="error"
        onClick={onExcluir}
        disabled={desabilitado}
        aria-label={`Excluir ${alvo}`}
        title="Excluir"
      >
        <IconTrash size={18} />
      </IconButton>
    </Box>
  );
}
