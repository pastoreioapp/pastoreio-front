"use client";

import { Card, Typography } from "@mui/material";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { OrganogramaGrupoNodeData } from "../lib/buildOrganogramaGruposGraph";
import {
  ALTURA_CARTAO_CELULA,
  LARGURA_CARTAO_CELULA,
} from "../lib/layoutOrganogramaGrupos";
import { theme } from "@/ui/utils/theme";

export function CelulaOrganogramaNode({ data }: NodeProps<OrganogramaGrupoNodeData>) {
  return (
    <>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Card
        elevation={0}
        sx={{
          width: LARGURA_CARTAO_CELULA,
          minHeight: ALTURA_CARTAO_CELULA,
          borderRadius: 2,
          border: `1px solid ${theme.palette.border.main}`,
          bgcolor: theme.palette.background.paper,
          px: 1.5,
          py: 1,
          boxSizing: "border-box",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.8rem",
            fontWeight: 700,
            color: theme.palette.text.primary,
            lineHeight: 1.25,
            wordBreak: "break-word",
          }}
        >
          {data.label}
        </Typography>
        {data.subtitulo ? (
          <Typography sx={{ fontSize: "0.7rem", color: "text.secondary", mt: 0.25 }}>
            {data.subtitulo}
          </Typography>
        ) : null}
        {data.lideres ? (
          <Typography
            sx={{
              fontSize: "0.68rem",
              color: "text.secondary",
              mt: 0.5,
              lineHeight: 1.2,
            }}
          >
            {data.lideres}
          </Typography>
        ) : null}
      </Card>
    </>
  );
}