"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  FormControl,
  InputAdornment,
  List,
  ListItemButton,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { enqueueSnackbar } from "notistack";
import type { CandidatoVinculoDto } from "@/modules/celulas/application/dtos";
import {
  PapelCelula,
  papeisPermitidosParaVinculo,
} from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
  open: boolean;
  celulaId: number;
  onClose: () => void;
  onSuccess: () => void;
  listCandidatos: (busca?: string) => Promise<CandidatoVinculoDto[]>;
  vincular: (membroId: number, papel: string) => Promise<void>;
};

function descreverCelulas(candidato: CandidatoVinculoDto): string {
  if (candidato.celulas.length === 0) {
    return "Sem célula";
  }

  return candidato.celulas
    .map(
      (vinculo) =>
        `${vinculo.celulaNome || "Célula"} · ${getFuncaoLabel(vinculo.papel)}`,
    )
    .join(" · ");
}

export function ModalVincularMembroExistente({
  open,
  celulaId,
  onClose,
  onSuccess,
  listCandidatos,
  vincular,
}: Props) {
  const [busca, setBusca] = useState("");
  const [candidatos, setCandidatos] = useState<CandidatoVinculoDto[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [selecionado, setSelecionado] = useState<CandidatoVinculoDto | null>(
    null,
  );
  const [papel, setPapel] = useState<PapelCelula | "">("");
  const [salvando, setSalvando] = useState(false);
  const listCandidatosRef = useRef(listCandidatos);
  listCandidatosRef.current = listCandidatos;

  const papeisPermitidos = useMemo(() => {
    if (!selecionado) return [];
    return papeisPermitidosParaVinculo(selecionado.celulas, celulaId);
  }, [selecionado, celulaId]);

  useEffect(() => {
    if (!open) {
      setBusca("");
      setCandidatos([]);
      setSelecionado(null);
      setPapel("");
      setErro(null);
      setSalvando(false);
      return;
    }

    let ativo = true;
    const termo = busca.trim();
    const timer = window.setTimeout(() => {
      async function carregar() {
        try {
          setCarregando(true);
          setErro(null);
          const data = await listCandidatosRef.current(termo || undefined);
          if (!ativo) return;
          setCandidatos(data);
        } catch (error: unknown) {
          if (!ativo) return;
          setErro(
            error instanceof Error
              ? error.message
              : "Erro ao buscar pessoas cadastradas",
          );
        } finally {
          if (ativo) setCarregando(false);
        }
      }

      void carregar();
    }, 250);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
    };
  }, [open, busca]);

  useEffect(() => {
    if (papeisPermitidos.length === 0) {
      setPapel("");
      return;
    }
    if (!papel || !papeisPermitidos.includes(papel)) {
      setPapel(
        papeisPermitidos.includes(PapelCelula.MEMBRO)
          ? PapelCelula.MEMBRO
          : papeisPermitidos[0],
      );
    }
  }, [papeisPermitidos, papel]);

  const handleVincular = async () => {
    if (!selecionado || !papel) return;
    try {
      setSalvando(true);
      await vincular(selecionado.id, papel);
      enqueueSnackbar("Pessoa vinculada à célula com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível vincular a pessoa.",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo="Vincular membro existente"
        subtitulo="Busque uma pessoa já cadastrada e escolha o papel permitido."
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="vincular-membro-existente-titulo"
      />
      <Box sx={{ px: { xs: 2, md: 3 }, py: 2.5 }}>
        <TextField
          fullWidth
          placeholder="Pesquisar por nome"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          sx={{
            mb: 2,
            "& .MuiOutlinedInput-root": {
              height: 40,
              backgroundColor: theme.palette.surface.input,
              borderRadius: 2,
              "& fieldset": { borderColor: theme.palette.border.input },
              "&:hover fieldset": { borderColor: theme.palette.border.hover },
              "&.Mui-focused fieldset": {
                borderColor: theme.palette.primary.main,
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search
                  sx={{
                    width: 24,
                    height: 24,
                    color: theme.palette.text.placeholder,
                  }}
                />
              </InputAdornment>
            ),
          }}
        />

        {carregando ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : erro ? (
          <Typography color="error" sx={{ py: 2 }}>
            {erro}
          </Typography>
        ) : (
          <List
            sx={{
              maxHeight: 280,
              overflowY: "auto",
              pr: 1,
              "&::-webkit-scrollbar": { width: "6px" },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: theme.palette.surface.scrollbar,
                borderRadius: "10px",
              },
            }}
          >
            {candidatos.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                Nenhuma pessoa encontrada.
              </Typography>
            ) : (
              candidatos.map((candidato) => {
                const selected = selecionado?.id === candidato.id;
                return (
                  <ListItemButton
                    key={candidato.id}
                    selected={selected}
                    onClick={() => setSelecionado(candidato)}
                    sx={{
                      border: `1px solid ${theme.palette.border.main}`,
                      borderRadius: "7px",
                      mb: 1.5,
                      py: 1.5,
                      px: 2,
                      alignItems: "flex-start",
                      bgcolor: selected
                        ? alpha(theme.palette.primary.main, 0.1)
                        : theme.palette.background.paper,
                      "&:hover": {
                        backgroundColor: alpha(theme.palette.primary.main, 0.06),
                      },
                      "&.Mui-selected": {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      },
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>
                        {candidato.nome?.trim() || "Sem nome"}
                      </Typography>
                      <Typography
                        sx={{ fontSize: "0.8rem", color: "text.secondary" }}
                      >
                        {descreverCelulas(candidato)}
                      </Typography>
                    </Box>
                  </ListItemButton>
                );
              })
            )}
          </List>
        )}

        {selecionado ? (
          <Box sx={{ mt: 2 }}>
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                color: theme.palette.text.body,
                mb: 1,
              }}
            >
              Papel
            </Typography>
            {papeisPermitidos.length === 0 ? (
              <Typography color="text.secondary">
                Esta pessoa não pode ser vinculada a esta célula com os papéis
                disponíveis.
              </Typography>
            ) : (
              <FormControl fullWidth size="small">
                <Select
                  value={papel}
                  onChange={(event) =>
                    setPapel(event.target.value as PapelCelula)
                  }
                  sx={{
                    backgroundColor: theme.palette.surface.hover,
                    borderRadius: 2,
                  }}
                >
                  {papeisPermitidos.map((opcao) => (
                    <MenuItem key={opcao} value={opcao}>
                      {getFuncaoLabel(opcao)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        ) : null}
      </Box>
      <Box
        sx={{
          px: { xs: 2, md: 3 },
          py: 2,
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.5,
          borderTop: `1px solid ${theme.palette.border.neutral}`,
        }}
      >
        <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleVincular()}
          disabled={salvando || !selecionado || !papel}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Vinculando..." : "Vincular"}
        </Button>
      </Box>
    </Dialog>
  );
}
