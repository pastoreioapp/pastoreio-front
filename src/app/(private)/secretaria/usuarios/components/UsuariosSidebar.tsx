"use client";

import { Search } from "@mui/icons-material";
import {
  Box,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  List,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { IconPlus, IconUsers } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import { Perfil } from "@/modules/controleacesso/domain/types";
import { theme } from "@/ui/utils/theme";
import { rotuloPerfil } from "../lib/perfilLabels";
import { UsuarioListItem } from "./UsuarioListItem";

const TODOS = "Todos";

type StatusFiltro = typeof TODOS | "ativa" | "inativa";
type PapelFiltro = typeof TODOS | Perfil;

const FILTER_SELECT_SX = {
  flex: 1,
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    height: 40,
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
  "& .MuiInputLabel-root": { fontSize: "0.9rem" },
};

const PAPEIS_FILTRO: Perfil[] = [
  Perfil.SECRETARIA,
  Perfil.LIDER_CELULA,
  Perfil.AUXILIAR_CELULA,
  Perfil.MEMBRO,
  Perfil.ADMINISTRADOR_IGREJA,
  Perfil.ADMINISTRADOR_SISTEMA,
];

function textoBusca(conta: ContaUsuarioDto): string {
  return [conta.nome, conta.email, conta.telefone]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function UsuariosSidebar({
  usuarios,
  contaSelecionadaId,
  onSelect,
  onCadastrar,
}: {
  usuarios: ContaUsuarioDto[];
  contaSelecionadaId: string | null;
  onSelect: (conta: ContaUsuarioDto) => void;
  onCadastrar: () => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>(TODOS);
  const [papelFiltro, setPapelFiltro] = useState<PapelFiltro>(TODOS);

  const filtered = useMemo(() => {
    const termo = search.trim().toLowerCase();
    return usuarios.filter((conta) => {
      if (termo && !textoBusca(conta).includes(termo)) return false;
      if (statusFiltro === "ativa" && !conta.ativo) return false;
      if (statusFiltro === "inativa" && conta.ativo) return false;
      if (papelFiltro !== TODOS && !conta.perfis.includes(papelFiltro)) {
        return false;
      }
      return true;
    });
  }, [usuarios, search, statusFiltro, papelFiltro]);

  const hasFilter =
    search.trim().length > 0 ||
    statusFiltro !== TODOS ||
    papelFiltro !== TODOS;

  const countLabel = hasFilter
    ? `${filtered.length} de ${usuarios.length} contas`
    : `${usuarios.length} contas`;

  const listaVazia = usuarios.length === 0;
  const semResultado = !listaVazia && filtered.length === 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <TextField
          aria-label="Pesquisar usuários"
          variant="outlined"
          placeholder="Pesquisar usuários"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            flex: 1,
            "& .MuiOutlinedInput-root": {
              height: 40,
              backgroundColor: theme.palette.surface.input,
              borderRadius: 2,
              "& fieldset": { borderColor: theme.palette.border.input },
              "&:hover fieldset": { borderColor: theme.palette.border.hover },
              "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
              "& .MuiInputBase-input::placeholder": {
                color: theme.palette.text.placeholder,
                opacity: 1,
                fontSize: ".9rem",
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
        <IconButton
          onClick={onCadastrar}
          aria-label="Cadastrar usuário"
          sx={{
            width: 40,
            height: 40,
            bgcolor: theme.palette.primary.main,
            color: theme.palette.common.white,
            borderRadius: 2,
            flexShrink: 0,
            "&:hover": { bgcolor: theme.palette.primary.dark },
          }}
        >
          <IconPlus size={20} />
        </IconButton>
      </Box>

      <Box sx={{ display: "flex", gap: 1, mt: 1.5, flexDirection: { xs: "column", sm: "row" } }}>
        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-status-usuarios">Status</InputLabel>
          <Select
            labelId="filtro-status-usuarios"
            label="Status"
            value={statusFiltro}
            onChange={(e) => setStatusFiltro(e.target.value as StatusFiltro)}
          >
            <MenuItem value={TODOS}>Todos</MenuItem>
            <MenuItem value="ativa">Ativas</MenuItem>
            <MenuItem value="inativa">Inativas</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-papel-usuarios">Papel</InputLabel>
          <Select
            labelId="filtro-papel-usuarios"
            label="Papel"
            value={papelFiltro}
            onChange={(e) => setPapelFiltro(e.target.value as PapelFiltro)}
          >
            <MenuItem value={TODOS}>Todos</MenuItem>
            {PAPEIS_FILTRO.map((papel) => (
              <MenuItem key={papel} value={papel}>
                {rotuloPerfil(papel)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Typography
        sx={{ fontSize: "0.8rem", color: "text.secondary", mt: 1, mb: 0.5 }}
      >
        {countLabel}
      </Typography>

      {listaVazia ? (
        <Box
          sx={{
            border: `2px dashed ${theme.palette.border.dashed}`,
            borderRadius: 3,
            py: 4,
            px: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            mt: 1,
          }}
        >
          <IconUsers size={48} stroke={1.5} color={theme.palette.text.secondary} />
          <Typography sx={{ color: "text.secondary", fontSize: "0.95rem", textAlign: "center" }}>
            Nenhuma conta cadastrada. Use o botão ao lado da busca para cadastrar a
            primeira.
          </Typography>
        </Box>
      ) : semResultado ? (
        <Box
          sx={{
            border: `2px dashed ${theme.palette.border.dashed}`,
            borderRadius: 3,
            py: 4,
            px: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            mt: 1,
          }}
        >
          <IconUsers size={48} stroke={1.5} color={theme.palette.text.secondary} />
          <Typography sx={{ color: "text.secondary", fontSize: "0.95rem", textAlign: "center" }}>
            Nenhuma conta corresponde aos filtros aplicados.
          </Typography>
        </Box>
      ) : (
        <List
          sx={{
            paddingTop: 1,
            maxHeight: "calc(100vh - 280px)",
            paddingRight: 2,
            overflowY: "auto",
            overflowX: "hidden",
            "&::-webkit-scrollbar": { width: "6px" },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: theme.palette.surface.scrollbar,
              borderRadius: "10px",
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: theme.palette.surface.muted,
            },
          }}
        >
          {filtered.map((conta) => (
            <UsuarioListItem
              key={conta.id}
              conta={conta}
              selected={conta.id === contaSelecionadaId}
              onSelect={() => onSelect(conta)}
            />
          ))}
        </List>
      )}
    </Box>
  );
}