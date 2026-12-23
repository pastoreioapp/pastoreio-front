"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  Dialog,
  Grid,
  IconButton,
  InputAdornment,
  Pagination,
  Paper,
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
  IconArrowLeft,
  IconEye,
  IconPencil,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { MembroDaCelulaListItemDto } from "@/modules/celulas/application/dtos";
import { RegisterMembro } from "@/app/(private)/membros/components/registro-membros/registerMembro";
import { Informacao } from "@/app/(private)/membros/components/informacoes/informacao";
import { ModalConfirmarDesvinculo } from "@/app/(private)/membros/components/informacoes/ModalConfirmarDesvinculo";
import { desvincularMembroDaCelula } from "@/app/actions/celulas";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { useCelulaDetalhe } from "../hooks/useCelulaDetalhe";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const FUNCOES_DESVINCULAVEIS = [
  PapelCelula.MEMBRO,
  PapelCelula.VISITANTE,
] as const;

const PAGE_SIZE = 10;

function displayValue(value: string | null | undefined): string {
  if (value == null || value.trim() === "") return "—";
  return value;
}

function StatusBadge({ ativa }: { ativa: boolean }) {
  return (
    <Chip
      label={ativa ? "Ativa" : "Inativa"}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: "0.75rem",
        bgcolor: ativa ? alpha(theme.palette.status.successDark, 0.12) : alpha(theme.palette.status.danger, 0.12),
        color: ativa ? theme.palette.status.successDark : theme.palette.status.dangerDark,
        borderRadius: 2,
      }}
    />
  );
}

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Box>
      <Typography
        sx={{
          fontSize: "0.8rem",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "text.secondary",
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: ".95rem", color: theme.palette.text.primary }}>
        {value}
      </Typography>
    </Box>
  );
}

function ehLiderCelula(membro: MembroDaCelulaListItemDto): boolean {
  return membro.funcao === PapelCelula.LIDER_CELULA;
}

function filterMembros(
  membros: MembroDaCelulaListItemDto[],
  search: string,
): MembroDaCelulaListItemDto[] {
  const termo = search.trim().toLowerCase();
  const filtrados = !termo
    ? [...membros]
    : membros.filter((membro) => {
        const campos = [
          membro.nome,
          membro.ministerio,
          membro.telefone,
          membro.email,
          membro.dataNascimento,
          membro.estadoCivil,
          membro.conjuge,
          membro.discipulador,
        ];
        return campos.some(
          (campo) => campo != null && campo.toLowerCase().includes(termo),
        );
      });

  return filtrados.sort((a, b) => {
    const liderA = ehLiderCelula(a) ? 0 : 1;
    const liderB = ehLiderCelula(b) ? 0 : 1;
    if (liderA !== liderB) return liderA - liderB;
    return (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR");
  });
}

type Props = {
  celulaId: number;
};

export function CelulaDetalheScreen({ celulaId }: Props) {
  const router = useRouter();
  const { celula, membros, loading, erro, refetch, aplicarEdicaoMembro } =
    useCelulaDetalhe(celulaId);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [membroDetalhe, setMembroDetalhe] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroEditando, setMembroEditando] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroExcluindo, setMembroExcluindo] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [desvinculando, setDesvinculando] = useState(false);

  const podeDesvincular = (membro: MembroDaCelulaListItemDto) =>
    !!membro.funcao &&
    (FUNCOES_DESVINCULAVEIS as readonly PapelCelula[]).includes(membro.funcao);

  const handleEditarMembro = (membro: MembroDaCelulaListItemDto) => {
    setMembroDetalhe(null);
    setMembroEditando(membro);
  };

  const handlePedirExclusao = (membro: MembroDaCelulaListItemDto) => {
    if (!podeDesvincular(membro)) {
      enqueueSnackbar(
        "Líderes e auxiliares não podem ser desvinculados por aqui.",
        { variant: "info", autoHideDuration: 2500 },
      );
      return;
    }
    setMembroExcluindo(membro);
  };

  const handleConfirmarExclusao = async () => {
    if (!membroExcluindo) return;
    try {
      setDesvinculando(true);
      await desvincularMembroDaCelula(membroExcluindo.vinculoId);
      enqueueSnackbar("Membro desvinculado da célula com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      setMembroExcluindo(null);
      setMembroDetalhe(null);
      refetch();
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Erro ao desvincular membro",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setDesvinculando(false);
    }
  };

  const filtrados = useMemo(
    () => filterMembros(membros, search),
    [membros, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  const paginaAtual = Math.min(page, totalPages);
  const inicio = (paginaAtual - 1) * PAGE_SIZE;
  const paginaItens = filtrados.slice(inicio, inicio + PAGE_SIZE);

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LoadingBox />
      </Box>
    );
  }

  if (erro || !celula) {
    return (
      <Box sx={{ flex: 1 }}>
        <Button
          startIcon={<IconArrowLeft size={18} />}
          onClick={() => router.push("/celulas")}
          sx={{
            mb: 2,
            textTransform: "none",
            color: theme.palette.primary.main,
          }}
        >
          Voltar
        </Button>
        <ErrorBox message={erro ?? "Célula não encontrada"} />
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
      <Button
        startIcon={<IconArrowLeft size={18} />}
        onClick={() => router.push("/celulas")}
        sx={{
          alignSelf: "flex-start",
          mb: 2,
          textTransform: "none",
          color: theme.palette.primary.main,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        Voltar para listagem
      </Button>

      <Typography
        component="h2"
        sx={{
          fontSize: { xs: "1.1rem", md: "1.25rem" },
          fontWeight: 700,
          color: theme.palette.text.primary,
          mb: 2,
          flexShrink: 0,
        }}
      >
        {celula.nome}
      </Typography>

      <Paper
        variant="outlined"
        sx={{
          borderRadius: 3,
          p: 2.5,
          bgcolor: theme.palette.surface.subtle,
          mb: 3,
          flexShrink: 0,
        }}
      >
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
          Informações da célula
        </Typography>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Líder" value={displayValue(celula.liderNome)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Rede" value={displayValue(celula.rede)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Status" value={<StatusBadge ativa={celula.ativa} />} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Membros" value={String(celula.totalMembros)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Dia da semana" value={displayValue(celula.diaSemana)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Horário" value={displayValue(celula.horario)} />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <InfoItem label="Local" value={displayValue(celula.local)} />
          </Grid>
        </Grid>
      </Paper>

      <Typography
        sx={{
          fontSize: "1.1rem",
          fontWeight: 700,
          color: theme.palette.text.primary,
          mb: 2,
          flexShrink: 0,
        }}
      >
        Membros da célula
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
        sx={{ mb: 2, flexShrink: 0 }}
      >
        <TextField
          variant="outlined"
          placeholder="Pesquisar membros"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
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
        <Button
          variant="contained"
          startIcon={<IconPlus size={18} />}
          onClick={() => setModalCadastroAberto(true)}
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
          Cadastrar Novo Membro
        </Button>
      </Stack>

      <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Table sx={{ minWidth: 960 }}>
          <TableHead>
            <TableRow>
              {[
                "Nome",
                "Ministério",
                "Telefone",
                "Email",
                "Data Nascimento",
                "Estado Civil",
                "Cônjuge",
                "Discipulador",
                "Ações",
              ].map((header) => (
                <TableCell
                  key={header}
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    color: "text.secondary",
                    borderBottom: `1px solid ${theme.palette.border.main}`,
                    whiteSpace: "nowrap",
                    bgcolor: theme.palette.surface.input,
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginaItens.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    Nenhum membro encontrado.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginaItens.map((membro) => {
                const lider = ehLiderCelula(membro);
                return (
                <TableRow
                  key={membro.vinculoId}
                  hover
                  onClick={() => setMembroDetalhe(membro)}
                  sx={{
                    cursor: "pointer",
                    bgcolor: lider ? alpha(theme.palette.primary.main, 0.08) : undefined,
                    "& td": { borderBottom: `1px solid ${theme.palette.border.main}` },
                    "&:hover": {
                      bgcolor: lider
                        ? alpha(theme.palette.primary.main, 0.14)
                        : undefined,
                    },
                  }}
                >
                  <TableCell sx={{ fontWeight: lider ? 700 : 600, color: theme.palette.text.primary }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: 0,
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          fontSize: "inherit",
                          fontWeight: "inherit",
                          color: "inherit",
                        }}
                      >
                        {displayValue(membro.nome)}
                      </Typography>
                      {lider ? (
                        <Chip
                          label="Líder"
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            bgcolor: theme.palette.primary.main,
                            color: theme.palette.common.white,
                            flexShrink: 0,
                          }}
                        />
                      ) : null}
                    </Box>
                  </TableCell>
                  <TableCell>{displayValue(membro.ministerio)}</TableCell>
                  <TableCell>{displayValue(membro.telefone)}</TableCell>
                  <TableCell>{displayValue(membro.email)}</TableCell>
                  <TableCell>{displayValue(membro.dataNascimento)}</TableCell>
                  <TableCell>{displayValue(membro.estadoCivil)}</TableCell>
                  <TableCell>{displayValue(membro.conjuge)}</TableCell>
                  <TableCell>{displayValue(membro.discipulador)}</TableCell>
                  <TableCell>
                    <Stack
                      direction="row"
                      spacing={0.75}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <IconButton
                        size="small"
                        onClick={() => setMembroDetalhe(membro)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: 1.5,
                          bgcolor: theme.palette.primary.main,
                          color: theme.palette.common.white,
                          "&:hover": { bgcolor: theme.palette.primary.dark },
                        }}
                      >
                        <IconEye size={16} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEditarMembro(membro)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: 1.5,
                          bgcolor: theme.palette.primary.main,
                          color: theme.palette.common.white,
                          "&:hover": { bgcolor: theme.palette.primary.dark },
                        }}
                      >
                        <IconPencil size={16} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handlePedirExclusao(membro)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: 1.5,
                          bgcolor: theme.palette.status.danger,
                          color: theme.palette.common.white,
                          "&:hover": { bgcolor: theme.palette.status.dangerDarker },
                        }}
                      >
                        <IconTrash size={16} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={membroDetalhe != null}
        onClose={() => setMembroDetalhe(null)}
        fullWidth
        maxWidth="lg"
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: "calc(100vh - 64px)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            bgcolor: theme.palette.background.paper,
          },
        }}
      >
        {membroDetalhe && (
          <Box
            sx={{
              overflowY: "auto",
              flex: 1,
              minHeight: 0,
              "&::-webkit-scrollbar": { width: "6px" },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: theme.palette.surface.scrollbar,
                borderRadius: "10px",
              },
              "&::-webkit-scrollbar-track": { backgroundColor: theme.palette.surface.muted },
            }}
          >
            <Informacao
              data={membroDetalhe}
              onBack={() => setMembroDetalhe(null)}
            onEditar={() => handleEditarMembro(membroDetalhe)}
            onDesvincular={() => {
              setMembroDetalhe(null);
              refetch();
            }}
              sx={{ height: "auto", overflow: "visible", boxShadow: "none" }}
            />
          </Box>
        )}
      </Dialog>

      {(modalCadastroAberto || membroEditando) && (
        <RegisterMembro
          open={modalCadastroAberto || membroEditando != null}
          membro={membroEditando}
          onClose={() => {
            setModalCadastroAberto(false);
            setMembroEditando(null);
          }}
          onSuccess={(membroAtualizado) => {
            setModalCadastroAberto(false);
            setMembroEditando(null);
            if (membroAtualizado) aplicarEdicaoMembro(membroAtualizado);
            refetch();
          }}
          celulaId={celulaId}
        />
      )}

      <ModalConfirmarDesvinculo
        open={membroExcluindo != null}
        nomeDoMembro={membroExcluindo?.nome ?? "este membro"}
        loading={desvinculando}
        onClose={() => setMembroExcluindo(null)}
        onConfirm={() => void handleConfirmarExclusao()}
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
