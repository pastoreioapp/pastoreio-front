"use client";

import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  TextField,
  Typography,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import type { CandidatoVinculoDto } from "@/modules/celulas/application/dtos";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

type Props = {
  open: boolean;
  celulaId: number;
  onClose: () => void;
  onSuccess: () => void;
  listLideresElegiveis: (celulaId?: number) => Promise<CandidatoVinculoDto[]>;
  acrescentarLider: (celulaId: number, membroId: number) => Promise<void>;
};

function descreverCelulas(candidato: CandidatoVinculoDto): string {
  if (candidato.celulas.length === 0) return "Sem célula";
  return candidato.celulas
    .map(
      (vinculo) =>
        `${vinculo.celulaNome || "Célula"} · ${getFuncaoLabel(vinculo.papel)}`,
    )
    .join(" · ");
}

export function ModalAcrescentarLider({
  open,
  celulaId,
  onClose,
  onSuccess,
  listLideresElegiveis,
  acrescentarLider,
}: Props) {
  const [candidatos, setCandidatos] = useState<CandidatoVinculoDto[]>([]);
  const [selecionado, setSelecionado] = useState<CandidatoVinculoDto | null>(
    null,
  );
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const listLideresRef = useRef(listLideresElegiveis);
  listLideresRef.current = listLideresElegiveis;

  useEffect(() => {
    if (!open) {
      setSelecionado(null);
      setErro(null);
      setSalvando(false);
      return;
    }

    let ativo = true;
    async function carregar() {
      try {
        setCarregando(true);
        setErro(null);
        const elegiveis = await listLideresRef.current(celulaId);
        if (!ativo) return;
        setCandidatos(elegiveis);
      } catch (error: unknown) {
        if (!ativo) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar pessoas elegíveis",
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();
    return () => {
      ativo = false;
    };
  }, [open, celulaId]);

  const handleSalvar = async () => {
    if (!selecionado) return;
    try {
      setSalvando(true);
      await acrescentarLider(celulaId, selecionado.id);
      enqueueSnackbar("Líder acrescentado com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível acrescentar o líder.",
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
        titulo="Acrescentar líder"
        subtitulo="Os líderes atuais permanecem na célula."
        onClose={onClose}
        fecharDesabilitado={salvando}
      />
      <Box
        sx={{
          px: 3,
          py: 2.5,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Alert severity="warning">
          Acrescentar um líder não altera o perfil de acesso da conta. A pessoa
          só passa a ter o perfil Líder se ele já estiver atribuído.
        </Alert>
        {erro ? (
          <Typography color="error">{erro}</Typography>
        ) : (
          <Autocomplete
            options={candidatos}
            loading={carregando}
            value={selecionado}
            onChange={(_, value) => setSelecionado(value)}
            getOptionLabel={(option) => option.nome?.trim() || "Sem nome"}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>
                    {option.nome?.trim() || "Sem nome"}
                  </Typography>
                  <Typography
                    sx={{ fontSize: "0.8rem", color: "text.secondary" }}
                  >
                    {descreverCelulas(option)}
                  </Typography>
                </Box>
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Novo líder"
                placeholder="Pesquisar por nome"
              />
            )}
          />
        )}
      </Box>
      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.5,
          borderTop: `1px solid ${theme.palette.border.neutral}`,
        }}
      >
        <Button
          onClick={onClose}
          disabled={salvando}
          sx={{ textTransform: "none" }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSalvar()}
          disabled={salvando || !selecionado}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Salvando..." : "Confirmar"}
        </Button>
      </Box>
    </Dialog>
  );
}
