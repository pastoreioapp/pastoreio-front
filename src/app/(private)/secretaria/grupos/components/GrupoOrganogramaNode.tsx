"use client";

import { Card, Typography } from "@mui/material";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { OrganogramaGrupoNodeData } from "../lib/buildOrganogramaGruposGraph";
import {
  ALTURA_CARTAO_GRUPO,
  LARGURA_CARTAO_GRUPO,
} from "../lib/layoutOrganogramaGrupos";
import { theme } from "@/ui/utils/theme";

export function GrupoOrganogramaNode({ data }: NodeProps<OrganogramaGrupoNodeData>) {
  const destaque = data.tipo === "titulo-sem-grupo";

  return (
  <>
    <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
    <Card
      elevation={0}
      sx={{
        width: LARGURA_CARTAO_GRUPO,
        minHeight: ALTURA_CARTAO_GRUPO,
        borderRadius: 2,
        border: `1px solid ${theme.palette.border.main}`,
        bgcolor: destaque ? theme.palette.surface.subtle : theme.palette.primary.main,
        color: destaque ? theme.palette.text.primary : theme.palette.common.white,
        px: 1.5,
        py: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      <Typography
        sx={{
          fontSize: "0.85rem",
          fontWeight: 700,
          lineHeight: 1.3,
          textAlign: "center",
          wordBreak: "break-word",
        }}
      >
        {data.label}
      </Typography>
      {data.subtitulo ? (
        <Typography
          sx={{
            fontSize: "0.72rem",
            fontWeight: 600,
            opacity: destaque ? 0.8 : 0.9,
            textAlign: "center",
            mt: 0.25,
          }}
        >
          {data.subtitulo}
        </Typography>
      ) : null}
    </Card>
    <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
  </>
  );
}