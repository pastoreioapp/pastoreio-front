"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import {
  IconEye,
  IconPlus,
} from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { CATEGORIAS_CELULA } from "@/modules/celulas/domain/categoria-celula";
import {
  ROTULO_STATUS_CELULA,
  STATUS_CELULA,
  StatusCelula,
} from "@/modules/celulas/domain/status-celula";
import type {
  CelulaListItemDto,
  CreateCelulaDto,
} from "@/modules/celulas/application/dtos";
import { useCelulas } from "../hooks/useCelulas";
import { ModalCadastroCelula } from "./ModalCadastroCelula";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const PAGE_SIZE = 10;
const TODOS = "Todos";

type StatusFiltro = typeof TODOS | StatusCelula;
type CategoriaFiltro = typeof TODOS | (typeof CATEGORIAS_CELULA)[number];

const FILTER_SELECT_SX = {
  minWidth: { xs: "100%", sm: 160 },
  "& .MuiOutlinedInput-root": {
    height: 40,
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.9rem",
  },
};

function statusBadgeSx(status: StatusCelula) {
  if (status === StatusCelula.ATIVA) {
    return {
      bgcolor: alpha(theme.palette.status.successDark, 0.12),
      color: theme.palette.status.successDark,
    };
  }
  if (status === StatusCelula.EM_MULTIPLICACAO) {
    return {
      bgcolor: alpha(theme.palette.status.warningMuted, 0.16),
      color: theme.palette.status.warningMuted,
    };
  }
  return {
    bgcolor: alpha(theme.palette.status.danger, 0.12),
    color: theme.palette.status.dangerDark,
  };
}

function StatusBadge({ status }: { status: StatusCelula }) {
  return (
    <Chip
      label={ROTULO_STATUS_CELULA[status]}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: "0.75rem",
        borderRadius: 2,
        ...statusBadgeSx(status),
      }}
    />
  );
}

function filterCelulas(
  celulas: CelulaListItemDto[],
  search: string,
  statusFiltro: StatusFiltro,
  categoriaFiltro: CategoriaFiltro,
): CelulaListItemDto[] {
  const termo = search.trim().toLowerCase();

  return celulas.filter((celula) => {
    const matchSearch =
      !termo ||
      celula.nome.toLowerCase().includes(termo) ||
      (celula.liderNome?.toLowerCase().includes(termo) ?? false) ||
      (celula.lideres ?? []).some(
        (lider) => lider.nome?.toLowerCase().includes(termo) ?? false,
      ) ||
      (celula.categoria?.toLowerCase().includes(termo) ?? false);

    const matchStatus =
      statusFiltro === TODOS || celula.status === statusFiltro;

    const matchCategoria =
      categoriaFiltro === TODOS || celula.categoria === categoriaFiltro;

    return matchSearch && matchStatus && matchCategoria;
  });
}

export function CelulasScreen() {
  const router = useRouter();
  const { celulas, loading, erro, criarCelula } = useCelulas();
  const [search, setSearch] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>(TODOS);
  const [categoriaFiltro, setCategoriaFiltro] = useState<CategoriaFiltro>(TODOS);
  const [page, setPage] = useState(1);
  const [modalAberto, setModalAberto] = useState(false);

  const filtradas = useMemo(
    () => filterCelulas(celulas, search, statusFiltro, categoriaFiltro),
    [celulas, search, statusFiltro, categoriaFiltro],
  );

  const totalPages = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE));
  const paginaAtual = Math.min(page, totalPages);
  const inicio = (paginaAtual - 1) * PAGE_SIZE;
  const paginaItens = filtradas.slice(inicio, inicio + PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCriarCelula = async (dto: CreateCelulaDto) => {
    await criarCelula(dto);
    enqueueSnackbar("Célula criada com sucesso!", {
      variant: "success",
      autoHideDuration: 2000,
    });
    setModalAberto(false);
  };

  if (loading) {
    return (
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LoadingBox />
      </Box>
    );
  }
  if (erro) {
    return (
      <Box sx={{ flex: 1 }}>
        <ErrorBox message={erro} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontSize: { xs: "1.1rem", md: "1.25rem" },
          fontWeight: 700,
          color: theme.palette.text.primary,
          mb: 3,
          flexShrink: 0,
        }}
      >
        Listagem de Células
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
        sx={{ mb: 3, flexShrink: 0 }}
      >
        <TextField
          variant="outlined"
          placeholder="Pesquisar células"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          sx={{
            flex: 1,
            minWidth: { xs: "100%", md: 240 },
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
                <Search sx={{ width: 24, height: 24, color: theme.palette.text.placeholder }} />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-status-label">Status</InputLabel>
          <Select
            labelId="filtro-status-label"
            label="Status"
            value={statusFiltro}
            onChange={(e) => {
              setStatusFiltro(e.target.value as StatusFiltro);
              setPage(1);
            }}
          >
            <MenuItem value={TODOS}>{TODOS}</MenuItem>
            {STATUS_CELULA.map((status) => (
              <MenuItem key={status} value={status}>
                {ROTULO_STATUS_CELULA[status]}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-categoria-label">Categoria</InputLabel>
          <Select
            labelId="filtro-categoria-label"
            label="Categoria"
            value={categoriaFiltro}
            onChange={(e) => {
              setCategoriaFiltro(e.target.value as CategoriaFiltro);
              setPage(1);
            }}
          >
            <MenuItem value={TODOS}>{TODOS}</MenuItem>
            {CATEGORIAS_CELULA.map((categoria) => (
              <MenuItem key={categoria} value={categoria}>
                {categoria}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          startIcon={<IconPlus size={18} />}
          onClick={() => setModalAberto(true)}
          sx={{
            height: 40,
            px: 2.5,
            borderRadius: 2,
            bgcolor: theme.palette.primary.main,
            textTransform: "none",
            fontWeight: 600,
            whiteSpace: "nowrap",
            "&:hover": { bgcolor: theme.palette.primary.dark },
          }}
        >
          Nova Célula
        </Button>
      </Stack>

      <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Table sx={{ width: "100%", minWidth: 720, tableLayout: "fixed" }}>
          <TableHead>
            <TableRow>
              {[
                { label: "Nome da Célula", width: "24%" },
                { label: "Líderes", width: "20%" },
                { label: "Categoria", width: "14%" },
                { label: "Status", width: "12%" },
                { label: "Membros", width: "10%" },
                { label: "Ações", width: "20%" },
              ].map((header) => (
                <TableCell
                  key={header.label}
                  sx={{
                    width: header.width,
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    color: "text.secondary",
                    borderBottom: `1px solid ${theme.palette.border.main}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {header.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginaItens.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    Nenhuma célula encontrada.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginaItens.map((celula) => (
                <TableRow
                  key={celula.id}
                  hover
                  sx={{
                    "& td": { borderBottom: `1px solid ${theme.palette.border.main}` },
                  }}
                >
                  <TableCell sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                    {celula.nome}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {celula.liderNome ?? "—"}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {celula.categoria ?? "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={celula.status} />
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {celula.totalMembros}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <IconButton
                        size="small"
                        onClick={() => router.push(`/secretaria/celulas/${celula.id}`)}
                        sx={{
                          borderRadius: 1.5,
                          color: theme.palette.primary.main,
                          fontSize: "0.8rem",
                          gap: 0.5,
                          px: 1,
                        }}
                      >
                        <IconEye size={16} />
                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.8rem",
                            display: { xs: "none", sm: "inline" },
                          }}
                        >
                          Ver detalhes
                        </Typography>
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ModalCadastroCelula
        open={modalAberto}
        modo="criar"
        onClose={() => setModalAberto(false)}
        onSave={handleCriarCelula}
      />

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: "auto",
          pt: 3,
          flexShrink: 0,
        }}
      >
        <Pagination
          count={totalPages}
          page={paginaAtual}
          onChange={(_, value) => setPage(value)}
          showFirstButton
          showLastButton
          color="primary"
          sx={{
            "& .MuiPaginationItem-root": {
              borderRadius: 1.5,
            },
            "& .Mui-selected": {
              bgcolor: `${theme.palette.primary.main} !important`,
              color: theme.palette.common.white,
            },
          }}
        />
      </Box>
    </Box>
  );
}
