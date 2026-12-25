"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { IconArrowLeft, IconPencil, IconTrash } from "@tabler/icons-react";
import type { GrupoEstruturaDto } from "@/modules/celulas/application/dtos";
import { excluirGrupo } from "@/app/actions/secretaria/grupos";
import { montarCaminhoGrupo } from "../lib/arvore-grupos";
import { tratarResultadoMutacaoVinculo } from "../lib/tratarResultadoMutacao";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
  grupo: GrupoEstruturaDto;
  sedes: readonly GrupoEstruturaDto[];
  onVoltar?: () => void;
  mostrarVoltar: boolean;
  onEditar: () => void;
  onNovoSubgrupo: () => void;
  onVincularCelulas: () => void;
  onExcluido: () => void;
  recarregar: () => void;
};

function motivoExclusaoIndisponivel(grupo: GrupoEstruturaDto): string | null {
  const subgrupos = grupo.subgrupos.length;
  const celulas = grupo.celulas.length;
  if (subgrupos === 0 && celulas === 0) return null;
  return `Realocar antes: ${subgrupos} subgrupo(s) e ${celulas} célula(s).`;
}

export function GrupoDetalhePanel({
  grupo,
  sedes,
  onVoltar,
  mostrarVoltar,
  onEditar,
  onNovoSubgrupo,
  onVincularCelulas,
  onExcluido,
  recarregar,
}: Props) {
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const caminho = useMemo(
    () => montarCaminhoGrupo(sedes, grupo.id),
    [sedes, grupo.id],
  );
  const motivoExclusao = motivoExclusaoIndisponivel(grupo);
  const podeCriarSubgrupo = grupo.permiteSubgrupo;

  const handleExcluir = async () => {
    try {
      setExcluindo(true);
      const resultado = await excluirGrupo(grupo.id);
      const ok = tratarResultadoMutacaoVinculo(resultado, {
        mensagemSucesso: "Grupo excluído com sucesso.",
        recarregar,
      });
      if (ok) {
        setConfirmarExclusao(false);
        onExcluido();
      }
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <Box
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.07)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: theme.palette.background.paper,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          position: "relative",
          height: { xs: 80, md: 100 },
          background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
          flexShrink: 0,
        }}
      >
        {mostrarVoltar ? (
          <Button
            onClick={onVoltar}
            startIcon={<IconArrowLeft size={18} />}
            sx={{
              position: "absolute",
              top: 12,
              left: 12,
              color: theme.palette.common.white,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
            }}
          >
            Voltar
          </Button>
        ) : null}
        <IconButton
          onClick={onEditar}
          aria-label="Editar grupo"
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            color: theme.palette.common.white,
            "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
          }}
        >
          <IconPencil size={20} />
        </IconButton>
      </Box>

      <Box sx={{ px: { xs: 3, md: 5 }, py: { xs: 3, md: 4 }, flex: 1, overflowY: "auto" }}>
        <Typography
          component="h2"
          sx={{
            fontSize: { xs: "1.25rem", md: "1.5rem" },
            fontWeight: 700,
            color: theme.palette.text.primary,
            mb: 1,
            wordBreak: "break-word",
          }}
        >
          {grupo.nome}
        </Typography>
        <Chip
          label={grupo.tipoRotulo}
          size="small"
          sx={{
            fontWeight: 600,
            mb: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
          }}
        />

        <Stack spacing={2} sx={{ mb: 3 }}>
          <Paper variant="outlined" sx={{ borderRadius: 3, p: 2.5, bgcolor: theme.palette.surface.subtle }}>
            <Typography
              sx={{
                fontSize: "0.8rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "text.secondary",
                mb: 2,
              }}
            >
              Caminho
            </Typography>
            <Typography sx={{ fontSize: "0.9rem", wordBreak: "break-word" }}>
              {caminho || "—"}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ borderRadius: 3, p: 2.5, bgcolor: theme.palette.surface.subtle }}>
            <Typography
              sx={{
                fontSize: "0.8rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "text.secondary",
                mb: 2,
              }}
            >
              Subgrupos ({grupo.subgrupos.length})
            </Typography>
            {grupo.subgrupos.length === 0 ? (
              <Typography sx={{ fontSize: "0.9rem", color: "text.disabled" }}>—</Typography>
            ) : (
              <Stack spacing={1}>
                {grupo.subgrupos.map((sub) => (
                  <Typography key={sub.id} sx={{ fontSize: "0.9rem" }}>
                    {sub.nome}{" "}
                    <Typography component="span" sx={{ fontSize: "0.8rem", color: "text.secondary" }}>
                      ({sub.tipoRotulo})
                    </Typography>
                  </Typography>
                ))}
              </Stack>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ borderRadius: 3, p: 2.5, bgcolor: theme.palette.surface.subtle }}>
            <Typography
              sx={{
                fontSize: "0.8rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "text.secondary",
                mb: 2,
              }}
            >
              Células ({grupo.celulas.length})
            </Typography>
            {grupo.celulas.length === 0 ? (
              <Typography sx={{ fontSize: "0.9rem", color: "text.disabled" }}>—</Typography>
            ) : (
              <Stack spacing={1}>
                {grupo.celulas.map((celula) => (
                  <Box key={celula.id} sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                    <Link
                      href={`/secretaria/celulas/${celula.id}`}
                      style={{
                        color: theme.palette.primary.main,
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        textDecoration: "none",
                      }}
                    >
                      {celula.nome}
                    </Link>
                    <Chip
                      label={celula.statusRotulo ?? String(celula.status)}
                      size="small"
                      sx={{ height: 22, fontSize: "0.68rem", fontWeight: 600 }}
                    />
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </Stack>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          flexWrap="wrap"
          useFlexGap
        >
          <Button variant="outlined" onClick={onEditar} sx={{ textTransform: "none", fontWeight: 600 }}>
            Editar
          </Button>
          {podeCriarSubgrupo ? (
            <Button
              variant="outlined"
              onClick={onNovoSubgrupo}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Novo subgrupo
            </Button>
          ) : null}
          <Button
            variant="outlined"
            onClick={onVincularCelulas}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Vincular células
          </Button>
          <Tooltip title={motivoExclusao ?? ""} disableHoverListener={!motivoExclusao}>
            <span>
              <Button
                variant="outlined"
                color="error"
                disabled={Boolean(motivoExclusao)}
                startIcon={<IconTrash size={18} />}
                onClick={() => setConfirmarExclusao(true)}
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                Excluir
              </Button>
            </span>
          </Tooltip>
        </Stack>
        {motivoExclusao ? (
          <Typography sx={{ fontSize: "0.8rem", color: "text.secondary", mt: 1.5 }}>
            {motivoExclusao}
          </Typography>
        ) : null}
      </Box>

      <Dialog open={confirmarExclusao} onClose={excluindo ? undefined : () => setConfirmarExclusao(false)}>
        <DialogTitle>Excluir grupo</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Confirma a exclusão de &quot;{grupo.nome}&quot;? Esta ação não pode ser desfeita pela interface.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmarExclusao(false)} disabled={excluindo}>
            Cancelar
          </Button>
          <Button color="error" variant="contained" onClick={() => void handleExcluir()} disabled={excluindo}>
            {excluindo ? "Excluindo..." : "Excluir"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}