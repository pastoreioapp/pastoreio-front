"use client";

import { Box, Button, Paper, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { IconPlus } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { PassoGestaoDto } from "@/modules/trajetoria/application/dtos";
import { theme } from "@/ui/utils/theme";
import { AcoesItem } from "./AcoesItem";

type Props = {
  /** `null` em "Sem fase". */
  numero: number | null;
  nome: string;
  passos: PassoGestaoDto[];
  /** Ações da fase; "Sem fase" não tem. */
  acoes?: ReactNode;
  desabilitado: boolean;
  onMoverPasso: (indice: number, deslocamento: -1 | 1) => void;
  onNovoPasso: () => void;
  onEditarPasso: (passo: PassoGestaoDto) => void;
  onExcluirPasso: (passo: PassoGestaoDto) => void;
};

export function GrupoPassosCard({
  numero,
  nome,
  passos,
  acoes,
  desabilitado,
  onMoverPasso,
  onNovoPasso,
  onEditarPasso,
  onExcluirPasso,
}: Props) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: { xs: 1.5, md: 2.5 },
          py: 1.5,
          bgcolor: theme.palette.surface.subtle,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
          }}
        >
          {numero ?? "–"}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h2"
            sx={{
              fontSize: "1rem",
              fontWeight: 700,
              color: theme.palette.text.primary,
              wordBreak: "break-word",
            }}
          >
            {nome}
          </Typography>
          <Typography sx={{ fontSize: "0.8rem", color: "text.secondary" }}>
            {passos.length === 1 ? "1 passo" : `${passos.length} passos`}
          </Typography>
        </Box>
        {acoes}
      </Box>

      <Box sx={{ px: { xs: 1.5, md: 2.5 }, py: 1 }}>
        {passos.map((passo, indice) => (
          <Box
            key={passo.id}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              py: 0.75,
              pl: { xs: 0, md: 5 },
              borderBottom: `1px solid ${theme.palette.border.main}`,
            }}
          >
            <Typography
              sx={{ flex: 1, minWidth: 0, fontSize: "0.9rem", wordBreak: "break-word" }}
            >
              {passo.nome}
            </Typography>
            <AcoesItem
              alvo={`passo ${passo.nome}`}
              primeiro={indice === 0}
              ultimo={indice === passos.length - 1}
              desabilitado={desabilitado}
              onSubir={() => onMoverPasso(indice, -1)}
              onDescer={() => onMoverPasso(indice, 1)}
              onEditar={() => onEditarPasso(passo)}
              onExcluir={() => onExcluirPasso(passo)}
            />
          </Box>
        ))}
        <Box sx={{ display: "flex", justifyContent: "flex-end", pt: 1 }}>
          <Button
            onClick={onNovoPasso}
            disabled={desabilitado}
            startIcon={<IconPlus size={18} />}
            aria-label={`Novo passo em ${nome}`}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Passo
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
