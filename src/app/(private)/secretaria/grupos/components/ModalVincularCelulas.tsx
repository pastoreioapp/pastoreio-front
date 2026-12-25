"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  TextField,
  Typography,
} from "@mui/material";
import { InputAdornment } from "@mui/material";
import { Search } from "@mui/icons-material";
import { vincularCelulasAoGrupo } from "@/app/actions/secretaria/grupos";
import type { EstruturaGruposDto, GrupoEstruturaDto } from "@/modules/celulas/application/dtos";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { listarTodasCelulasDaEstrutura } from "../lib/arvore-grupos";
import { tratarResultadoMutacaoVinculo } from "../lib/tratarResultadoMutacao";
import { theme } from "@/ui/utils/theme";

type Props = {
  open: boolean;
  grupo: GrupoEstruturaDto;
  estrutura: EstruturaGruposDto;
  onClose: () => void;
  onSalvo: () => void;
  recarregar: () => void;
};

export function ModalVincularCelulas({
  open,
  grupo,
  estrutura,
  onClose,
  onSalvo,
  recarregar,
}: Props) {
  const [busca, setBusca] = useState("");
  const [selecionadas, setSelecionadas] = useState<number[]>([]);
  const [salvando, setSalvando] = useState(false);

  const celulasDisponiveis = useMemo(() => {
    const todas = listarTodasCelulasDaEstrutura(estrutura).filter(
      (item) => item.grupoId !== grupo.id,
    );
    const termo = busca.trim().toLowerCase();
    if (!termo) return todas;
    return todas.filter(
      (item) =>
        item.celula.nome.toLowerCase().includes(termo) ||
        (item.grupoNome?.toLowerCase().includes(termo) ?? false),
    );
  }, [estrutura, grupo.id, busca]);

  const toggle = (celulaId: number) => {
    setSelecionadas((atual) =>
      atual.includes(celulaId)
        ? atual.filter((id) => id !== celulaId)
        : [...atual, celulaId],
    );
  };

  const handleSalvar = async () => {
    if (selecionadas.length === 0) return;
    try {
      setSalvando(true);
      const resultado = await vincularCelulasAoGrupo(grupo.id, selecionadas);
      const ok = tratarResultadoMutacaoVinculo(resultado, {
        mensagemSucesso: "Células vinculadas com sucesso.",
        recarregar,
      });
      if (ok) {
        setSelecionadas([]);
        setBusca("");
        onSalvo();
        onClose();
      }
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
        titulo="Vincular células"
        subtitulo={`Selecione as células que passarão a pertencer a "${grupo.nome}".`}
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="modal-vincular-celulas-titulo"
      />
      <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
        <TextField
          placeholder="Pesquisar células"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          fullWidth
          sx={{
            mb: 2,
            "& .MuiOutlinedInput-root": {
              height: 40,
              backgroundColor: theme.palette.surface.input,
              borderRadius: 2,
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: theme.palette.text.placeholder }} />
              </InputAdornment>
            ),
          }}
        />
        <Box
          sx={{
            maxHeight: 320,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
          }}
        >
          {celulasDisponiveis.length === 0 ? (
            <Typography sx={{ color: "text.secondary", py: 2 }}>
              Nenhuma célula disponível para vincular.
            </Typography>
          ) : (
            celulasDisponiveis.map(({ celula, grupoNome }) => (
              <FormControlLabel
                key={celula.id}
                control={
                  <Checkbox
                    checked={selecionadas.includes(celula.id)}
                    onChange={() => toggle(celula.id)}
                  />
                }
                label={
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
                      {celula.nome}
                    </Typography>
                    <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                      {grupoNome ? `Grupo atual: ${grupoNome}` : "Sem grupo"}
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: "flex-start", mx: 0 }}
              />
            ))
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={salvando || selecionadas.length === 0}
          onClick={() => void handleSalvar()}
          sx={{ textTransform: "none", fontWeight: 700 }}
        >
          {salvando ? "Vinculando..." : `Confirmar (${selecionadas.length})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}