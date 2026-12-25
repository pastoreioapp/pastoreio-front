"use client";

import { Fragment } from "react";
import {
  Box,
  Chip,
  List,
  ListItemButton,
  Typography,
} from "@mui/material";
import type { GrupoEstruturaDto } from "@/modules/celulas/application/dtos";
import { contarCelulasNoSubarvore } from "../lib/arvore-grupos";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const INDENT_PX = 16;

type Props = {
  sedes: readonly GrupoEstruturaDto[];
  grupoSelecionadoId: number | null;
  onSelecionar: (grupoId: number) => void;
  nivelInicial?: number;
};

function NoGrupo({
  grupo,
  nivel,
  grupoSelecionadoId,
  onSelecionar,
}: {
  grupo: GrupoEstruturaDto;
  nivel: number;
  grupoSelecionadoId: number | null;
  onSelecionar: (grupoId: number) => void;
}) {
  const selecionado = grupoSelecionadoId === grupo.id;
  const totalCelulas = contarCelulasNoSubarvore(grupo);

  return (
    <Fragment>
      <ListItemButton
        selected={selecionado}
        onClick={() => onSelecionar(grupo.id)}
        sx={{
          border: `1px solid ${theme.palette.border.main}`,
          bgcolor: selecionado
            ? alpha(theme.palette.primary.main, 0.1)
            : theme.palette.background.paper,
          borderRadius: "7px",
          mb: 1.5,
          py: 1.5,
          pr: 2,
          pl: 2 + nivel * (INDENT_PX / 8),
          width: "100%",
          maxWidth: "100%",
          alignItems: "flex-start",
          transition: "background-color 0.2s ease-in-out",
          "&:hover": {
            backgroundColor: alpha(theme.palette.primary.main, 0.06),
          },
          "&.Mui-selected": {
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
          },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: "1rem",
              fontWeight: 600,
              color: theme.palette.text.primary,
              lineHeight: 1.3,
              wordBreak: "break-word",
            }}
          >
            {grupo.nome}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.75 }}>
            <Chip
              label={grupo.tipoRotulo}
              size="small"
              sx={{
                fontSize: "0.7rem",
                fontWeight: 600,
                height: 22,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
              }}
            />
            <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
              {totalCelulas} {totalCelulas === 1 ? "célula" : "células"}
            </Typography>
          </Box>
        </Box>
      </ListItemButton>
      {grupo.subgrupos.map((filho) => (
        <NoGrupo
          key={filho.id}
          grupo={filho}
          nivel={nivel + 1}
          grupoSelecionadoId={grupoSelecionadoId}
          onSelecionar={onSelecionar}
        />
      ))}
    </Fragment>
  );
}

export function ArvoreGruposLista({
  sedes,
  grupoSelecionadoId,
  onSelecionar,
}: Props) {
  return (
    <List
      sx={{
        pt: 1,
        maxHeight: "calc(100vh - 280px)",
        overflowY: "auto",
        overflowX: "hidden",
        "&::-webkit-scrollbar": { width: "6px" },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: theme.palette.surface.scrollbar,
          borderRadius: "10px",
        },
        "&::-webkit-scrollbar-track": {
          backgroundColor: theme.palette.surface.muted,
        },
      }}
    >
      {sedes.map((sede) => (
        <NoGrupo
          key={sede.id}
          grupo={sede}
          nivel={0}
          grupoSelecionadoId={grupoSelecionadoId}
          onSelecionar={onSelecionar}
        />
      ))}
    </List>
  );
}