"use client";

import {
  Avatar,
  Box,
  Chip,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import { theme } from "@/ui/utils/theme";
import { rotuloPerfil } from "../lib/perfilLabels";

function rotuloConta(conta: ContaUsuarioDto): string {
  const nome = conta.nome?.trim();
  if (nome) return nome;
  if (conta.email?.trim()) return conta.email;
  if (conta.telefone?.trim()) return conta.telefone;
  return "Conta sem identificação";
}

function iniciais(label: string): string {
  const partes = label.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
}

export function UsuarioListItem({
  conta,
  selected,
  onSelect,
}: {
  conta: ContaUsuarioDto;
  selected: boolean;
  onSelect: () => void;
}) {
  const titulo = rotuloConta(conta);
  const subtitulo =
    conta.email?.trim() && conta.telefone?.trim()
      ? `${conta.email} · ${conta.telefone}`
      : conta.email?.trim() || conta.telefone?.trim() || "—";

  return (
    <ListItemButton
      selected={selected}
      onClick={onSelect}
      sx={{
        border: `1px solid ${theme.palette.border.main}`,
        bgcolor: selected
          ? alpha(theme.palette.primary.main, 0.1)
          : theme.palette.background.paper,
        borderRadius: "7px",
        mb: 1.5,
        py: 1.5,
        px: 2,
        gap: 2,
        width: "100%",
        maxWidth: { xs: "100%", md: 330 },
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
      <Avatar
        sx={{
          width: 40,
          height: 40,
          fontSize: "0.95rem",
          fontWeight: 700,
          bgcolor: theme.palette.primary.main,
          color: theme.palette.common.white,
        }}
      >
        {iniciais(titulo)}
      </Avatar>
      <ListItemText
        disableTypography
        primary={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Typography
              sx={{
                fontSize: "1rem",
                fontWeight: 600,
                color: theme.palette.text.primary,
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {titulo}
            </Typography>
            {!conta.ativo && (
              <Chip
                label="Inativa"
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  bgcolor: alpha(theme.palette.text.secondary, 0.12),
                  color: theme.palette.text.secondary,
                }}
              />
            )}
          </Box>
        }
        secondary={
          <>
            <Typography
              sx={{
                fontSize: "0.8rem",
                color: "text.secondary",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {subtitulo}
            </Typography>
            {conta.perfis.length > 0 && (
              <Typography
                sx={{
                  fontSize: "0.75rem",
                  color: "text.secondary",
                  mt: 0.5,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {conta.perfis.map(rotuloPerfil).join(", ")}
              </Typography>
            )}
          </>
        }
      />
    </ListItemButton>
  );
}