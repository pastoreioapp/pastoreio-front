"use client";

import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  FormControl,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { enqueueSnackbar } from "notistack";
import type {
  CandidatoVinculoDto,
  LiderCelulaDto,
} from "@/modules/celulas/application/dtos";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

const PAPEIS_LIDER_ANTERIOR = [
  PapelCelula.AUXILIAR_CELULA,
  PapelCelula.MEMBRO,
] as const;

type Props = {
  open: boolean;
  celulaId: number;
  lideres: LiderCelulaDto[];
  onClose: () => void;
  onSuccess: () => void;
  listLideresElegiveis: (celulaId?: number) => Promise<CandidatoVinculoDto[]>;
  trocarLider: (
    celulaId: number,
    liderAtualMembroId: number,
    novoLiderMembroId: number,
    papelLiderAnterior: string | null,
  ) => Promise<void>;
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

export function ModalTrocarLider({
  open,
  celulaId,
  lideres,
  onClose,
  onSuccess,
  listLideresElegiveis,
  trocarLider,
}: Props) {
  const [candidatos, setCandidatos] = useState<CandidatoVinculoDto[]>([]);
  const [selecionado, setSelecionado] = useState<CandidatoVinculoDto | null>(
    null,
  );
  const [liderAtualMembroId, setLiderAtualMembroId] = useState<number | "">(
    "",
  );
  const [papelAnterior, setPapelAnterior] = useState<PapelCelula>(
    PapelCelula.AUXILIAR_CELULA,
  );
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const listLideresRef = useRef(listLideresElegiveis);
  listLideresRef.current = listLideresElegiveis;

  useEffect(() => {
    if (!open) {
      setSelecionado(null);
      setLiderAtualMembroId("");
      setPapelAnterior(PapelCelula.AUXILIAR_CELULA);
      setErro(null);
      setSalvando(false);
      return;
    }

    setLiderAtualMembroId(lideres[0]?.membroId ?? "");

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
  }, [open, celulaId, lideres]);

  const handleSalvar = async () => {
    if (!selecionado || liderAtualMembroId === "") return;
    try {
      setSalvando(true);
      await trocarLider(
        celulaId,
        liderAtualMembroId,
        selecionado.id,
        papelAnterior,
      );
      enqueueSnackbar("Liderança atualizada com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível trocar o líder.",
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
        titulo="Trocar líder"
        subtitulo={
          lideres.length > 0
            ? "Escolha o líder que será substituído."
            : "Esta célula ainda não tem líder."
        }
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
          A troca de líder não altera o perfil de acesso da conta. O novo líder
          só passa a ter o perfil Líder se ele já estiver atribuído.
        </Alert>
        {lideres.length > 0 ? (
          <Box>
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                color: theme.palette.text.body,
                mb: 1,
              }}
            >
              Líder a substituir
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                value={liderAtualMembroId}
                onChange={(event) =>
                  setLiderAtualMembroId(Number(event.target.value))
                }
                sx={{
                  backgroundColor: theme.palette.surface.hover,
                  borderRadius: 2,
                }}
              >
                {lideres.map((lider) => (
                  <MenuItem key={lider.membroId} value={lider.membroId}>
                    {lider.nome?.trim() || `Membro #${lider.membroId}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        ) : null}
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
        {lideres.length > 0 ? (
          <Box>
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                color: theme.palette.text.body,
                mb: 1,
              }}
            >
              Papel do líder anterior
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                value={papelAnterior}
                onChange={(event) =>
                  setPapelAnterior(event.target.value as PapelCelula)
                }
                sx={{
                  backgroundColor: theme.palette.surface.hover,
                  borderRadius: 2,
                }}
              >
                {PAPEIS_LIDER_ANTERIOR.map((opcao) => (
                  <MenuItem key={opcao} value={opcao}>
                    {getFuncaoLabel(opcao)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography
              sx={{ mt: 1, fontSize: "0.8rem", color: "text.secondary" }}
            >
              Se o líder anterior for membro de outra célula, ele só pode
              permanecer como auxiliar.
            </Typography>
          </Box>
        ) : null}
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
          disabled={salvando || !selecionado || liderAtualMembroId === ""}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {salvando ? "Salvando..." : "Confirmar"}
        </Button>
      </Box>
    </Dialog>
  );
}
