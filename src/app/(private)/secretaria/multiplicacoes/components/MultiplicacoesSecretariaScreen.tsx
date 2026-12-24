"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { IconGitPullRequest } from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { MultiplicacaoEmAnaliseDto } from "@/modules/multiplicacao/application/dtos";
import { useMultiplicacoesSecretaria } from "../hooks/useMultiplicacoesSecretaria";
import { theme } from "@/ui/utils/theme";

function formatDate(value: string | null) {
  if (!value) return "Não informada";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function getInitial(nome: string | null) {
  return (nome?.trim()[0] ?? "?").toUpperCase();
}

export function MultiplicacoesSecretariaScreen() {
  const searchParams = useSearchParams();
  const origemFiltro = Number(searchParams.get("origem"));
  const { solicitacoes, loading, erro, aprovar, rejeitar } =
    useMultiplicacoesSecretaria();
  const [aprovando, setAprovando] = useState<MultiplicacaoEmAnaliseDto | null>(
    null,
  );
  const [rejeitando, setRejeitando] =
    useState<MultiplicacaoEmAnaliseDto | null>(null);
  const [motivo, setMotivo] = useState("");
  const [processando, setProcessando] = useState(false);

  const visiveis = useMemo(() => {
    if (!Number.isFinite(origemFiltro) || origemFiltro <= 0) {
      return solicitacoes;
    }
    return solicitacoes.filter(
      (item) => item.celulaOrigemId === origemFiltro,
    );
  }, [origemFiltro, solicitacoes]);

  const handleAprovar = async () => {
    if (!aprovando) return;
    try {
      setProcessando(true);
      await aprovar(aprovando.id);
      enqueueSnackbar("Multiplicação aprovada e nova célula criada.", {
        variant: "success",
        autoHideDuration: 2500,
      });
      setAprovando(null);
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível aprovar a multiplicação.",
        { variant: "error", autoHideDuration: 4000 },
      );
    } finally {
      setProcessando(false);
    }
  };

  const handleRejeitar = async () => {
    if (!rejeitando) return;
    if (!motivo.trim()) {
      enqueueSnackbar("Informe o motivo da rejeição.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      return;
    }

    try {
      setProcessando(true);
      await rejeitar(rejeitando.id, motivo);
      enqueueSnackbar("Multiplicação rejeitada e devolvida ao planejamento.", {
        variant: "success",
        autoHideDuration: 2500,
      });
      setRejeitando(null);
      setMotivo("");
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível rejeitar a multiplicação.",
        { variant: "error", autoHideDuration: 4000 },
      );
    } finally {
      setProcessando(false);
    }
  };

  if (loading) {
    return <LoadingBox />;
  }

  if (erro) {
    return <ErrorBox message={erro} />;
  }

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontSize: "1.35rem",
            fontWeight: 800,
            color: theme.palette.text.heading,
          }}
        >
          Solicitações de multiplicação
        </Typography>
        <Typography sx={{ color: "text.secondary", fontSize: "0.95rem", mt: 0.5 }}>
          Analise as propostas enviadas pelas células e aprove ou rejeite cada uma.
        </Typography>
      </Box>

      {visiveis.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            borderRadius: 3,
            border: `2px dashed ${theme.palette.border.dashed}`,
            p: { xs: 3, md: 4 },
            textAlign: "center",
            bgcolor: theme.palette.surface.subtle,
          }}
        >
          <IconGitPullRequest
            size={48}
            stroke={1.5}
            color={theme.palette.text.secondary}
          />
          <Typography
            sx={{ mt: 1.5, fontWeight: 700, color: theme.palette.text.heading }}
          >
            Nenhuma solicitação em análise
          </Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: "0.9rem" }}>
            Quando uma célula enviar uma multiplicação, ela aparecerá aqui.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {visiveis.map((solicitacao) => (
            <Paper
              key={solicitacao.id}
              variant="outlined"
              sx={{
                borderRadius: 2,
                borderColor: theme.palette.border.main,
                p: 2.5,
              }}
            >
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                spacing={2}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{ fontWeight: 800, color: theme.palette.text.heading }}
                  >
                    {solicitacao.nomeCelulaDestino ?? "Nova célula planejada"}
                  </Typography>
                  <Typography
                    sx={{ color: "text.secondary", fontSize: "0.86rem", mt: 0.5 }}
                  >
                    Origem: {solicitacao.celulaOrigemNome ?? `Célula #${solicitacao.celulaOrigemId}`}
                  </Typography>
                  <Typography
                    sx={{ color: "text.secondary", fontSize: "0.86rem", mt: 0.25 }}
                  >
                    {(solicitacao.liderMembroIds?.length ?? 0) > 1
                      ? "Líderes indicados"
                      : "Líder indicado"}
                    : {solicitacao.liderNome ?? "Não informado"}
                  </Typography>
                  <Typography
                    sx={{ color: "text.secondary", fontSize: "0.86rem", mt: 0.25 }}
                  >
                    Data prevista: {formatDate(solicitacao.dataMultiplicacao)}
                  </Typography>
                  {solicitacao.observacoes && (
                    <Typography
                      sx={{ color: "text.secondary", fontSize: "0.9rem", mt: 1 }}
                    >
                      {solicitacao.observacoes}
                    </Typography>
                  )}
                </Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{ flexShrink: 0 }}
                >
                  <Button
                    variant="contained"
                    onClick={() => setAprovando(solicitacao)}
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      "&:hover": { bgcolor: theme.palette.primary.dark },
                      borderRadius: 2,
                      fontWeight: 700,
                      textTransform: "none",
                    }}
                  >
                    Aprovar
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setMotivo("");
                      setRejeitando(solicitacao);
                    }}
                    sx={{
                      borderRadius: 2,
                      fontWeight: 700,
                      textTransform: "none",
                    }}
                  >
                    Rejeitar
                  </Button>
                </Stack>
              </Stack>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
                {solicitacao.membros.map((membro) => (
                  <Chip
                    key={membro.id}
                    avatar={<Avatar>{getInitial(membro.nome)}</Avatar>}
                    label={membro.nome ?? `Membro #${membro.membroId}`}
                    variant="outlined"
                    color={membro.liderNovaCelula ? "primary" : "default"}
                    sx={{
                      borderColor: theme.palette.border.neutral,
                      maxWidth: "100%",
                    }}
                  />
                ))}
              </Box>
            </Paper>
          ))}
        </Stack>
      )}

      <Dialog
        open={aprovando != null}
        onClose={() => {
          if (!processando) setAprovando(null);
        }}
        aria-labelledby="dialog-aprovar-multiplicacao-titulo"
      >
        <DialogTitle id="dialog-aprovar-multiplicacao-titulo">
          Aprovar multiplicação
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            A nova célula será criada com o líder indicado e os participantes
            deixarão a origem. A célula de origem voltará a Ativa. Tornar-se
            líder da nova célula não concede o perfil de acesso Líder.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            disabled={processando}
            onClick={() => setAprovando(null)}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={processando}
            onClick={() => void handleAprovar()}
          >
            {processando ? "Aprovando..." : "Confirmar aprovação"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={rejeitando != null}
        onClose={() => {
          if (!processando) {
            setRejeitando(null);
            setMotivo("");
          }
        }}
        aria-labelledby="dialog-rejeitar-multiplicacao-titulo"
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle id="dialog-rejeitar-multiplicacao-titulo">
          Rejeitar multiplicação
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            A proposta volta ao planejamento e a liderança verá o motivo para
            ajustar e reenviar.
          </DialogContentText>
          <TextField
            label="Motivo da rejeição"
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            fullWidth
            required
            multiline
            minRows={3}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            disabled={processando}
            onClick={() => {
              setRejeitando(null);
              setMotivo("");
            }}
          >
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={processando}
            onClick={() => void handleRejeitar()}
          >
            {processando ? "Rejeitando..." : "Confirmar rejeição"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
