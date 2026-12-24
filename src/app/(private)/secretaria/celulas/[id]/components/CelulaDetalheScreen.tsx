"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import {
  IconArrowLeft,
  IconArrowsLeftRight,
  IconEye,
  IconPencil,
  IconPlus,
  IconTrash,
  IconUserCog,
} from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { MembroDaCelulaListItemDto } from "@/modules/celulas/application/dtos";
import { RegisterMembro } from "@/app/(private)/membros/components/registro-membros/registerMembro";
import { Informacao } from "@/app/(private)/membros/components/informacoes/informacao";
import { ModalConfirmarDesvinculo } from "@/app/(private)/membros/components/informacoes/ModalConfirmarDesvinculo";
import {
  acrescentarLiderCelula,
  alterarPapelMembroCelula,
  desvincularMembroCelula,
  listCandidatosVinculo,
  listCelulas,
  listLideresElegiveis,
  removerLiderCelula,
  transferirMembroCelula,
  trocarLiderCelula,
  vincularMembroCelula,
} from "@/app/actions/secretaria/celulas";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { getFuncaoLabel } from "@/app/(private)/membros/lib/getFuncaoLabel";
import { ModalVincularMembroExistente } from "@/app/(private)/membros/components/vinculo/ModalVincularMembroExistente";
import { ModalAlterarPapel } from "./ModalAlterarPapel";
import { ModalTransferirMembro } from "./ModalTransferirMembro";
import { ModalTrocarLider } from "./ModalTrocarLider";
import { ModalAcrescentarLider } from "./ModalAcrescentarLider";
import { ModalRemoverLider } from "./ModalRemoverLider";
import {
  ROTULO_STATUS_CELULA,
  StatusCelula,
} from "@/modules/celulas/domain/status-celula";
import type { UpdateCelulaDto } from "@/modules/celulas/application/dtos";
import { ModalCadastroCelula } from "../../components/ModalCadastroCelula";
import { useCelulaDetalhe } from "../hooks/useCelulaDetalhe";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const PAGE_SIZE = 10;

function displayValue(value: string | null | undefined): string {
  if (value == null || value.trim() === "") return "—";
  return value;
}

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

function motivoAtivar(celula: {
  status: StatusCelula;
  lideres: { membroId: number }[];
}): string | null {
  if (celula.status === StatusCelula.ATIVA) {
    return "A célula já está ativa.";
  }
  if (celula.status === StatusCelula.EM_MULTIPLICACAO) {
    return "Há uma solicitação de multiplicação em análise.";
  }
  if (celula.lideres.length === 0) {
    return "A célula precisa de um líder para ser ativada.";
  }
  return null;
}

function nomesDosLideres(
  lideres: { nome: string | null }[],
): string {
  const nomes = lideres
    .map((lider) => lider.nome?.trim() ?? "")
    .filter((nome) => nome.length > 0);
  return nomes.length > 0 ? nomes.join(", ") : "—";
}

function motivoInativar(celula: { status: StatusCelula }): string | null {
  if (celula.status === StatusCelula.INATIVA) {
    return "A célula já está inativa.";
  }
  if (celula.status === StatusCelula.EM_MULTIPLICACAO) {
    return "Há uma solicitação de multiplicação em análise.";
  }
  return null;
}

function motivoExcluir(celula: {
  status: StatusCelula;
  totalMembros: number;
}): string | null {
  if (celula.status !== StatusCelula.INATIVA) {
    return "Só é possível excluir uma célula inativa.";
  }
  if (celula.totalMembros > 0) {
    return "Há vínculos a transferir ou encerrar.";
  }
  return null;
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
  const {
    celula,
    membros,
    loading,
    erro,
    refetch,
    aplicarEdicaoMembro,
    salvarDados,
    alterarStatus,
    excluir,
  } = useCelulaDetalhe(celulaId);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalVincularAberto, setModalVincularAberto] = useState(false);
  const [modalTrocarLiderAberto, setModalTrocarLiderAberto] = useState(false);
  const [modalAcrescentarLiderAberto, setModalAcrescentarLiderAberto] =
    useState(false);
  const [modalRemoverLiderAberto, setModalRemoverLiderAberto] = useState(false);
  const [membroDetalhe, setMembroDetalhe] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroEditando, setMembroEditando] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroPapel, setMembroPapel] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroTransferindo, setMembroTransferindo] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [membroExcluindo, setMembroExcluindo] =
    useState<MembroDaCelulaListItemDto | null>(null);
  const [desvinculando, setDesvinculando] = useState(false);
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [confirmacaoStatus, setConfirmacaoStatus] = useState<
    StatusCelula.ATIVA | StatusCelula.INATIVA | null
  >(null);
  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState(false);
  const [alterandoStatus, setAlterandoStatus] = useState(false);
  const [excluindoCelula, setExcluindoCelula] = useState(false);

  const quantidadeLideres = celula?.lideres.length ?? 0;

  const podeDesvincular = (membro: MembroDaCelulaListItemDto) => {
    if (membro.funcao === PapelCelula.LIDER_CELULA) {
      return (
        celula?.status === StatusCelula.INATIVA || quantidadeLideres > 1
      );
    }
    return (
      membro.funcao === PapelCelula.AUXILIAR_CELULA ||
      membro.funcao === PapelCelula.MEMBRO ||
      membro.funcao === PapelCelula.VISITANTE ||
      membro.funcao == null
    );
  };

  const podeAlterarPapel = (membro: MembroDaCelulaListItemDto) =>
    membro.funcao !== PapelCelula.LIDER_CELULA;

  const podeTransferir = (membro: MembroDaCelulaListItemDto) =>
    membro.funcao === PapelCelula.AUXILIAR_CELULA ||
    membro.funcao === PapelCelula.MEMBRO ||
    membro.funcao == null;

  const handleEditarMembro = (membro: MembroDaCelulaListItemDto) => {
    setMembroDetalhe(null);
    setMembroEditando(membro);
  };

  const handlePedirExclusao = (membro: MembroDaCelulaListItemDto) => {
    if (!podeDesvincular(membro)) {
      enqueueSnackbar(
        membro.funcao === PapelCelula.LIDER_CELULA
          ? "Não é possível desvincular o último líder de uma célula em funcionamento. Acrescente ou designe outro líder antes."
          : "Esta pessoa não pode ser desvinculada.",
        { variant: "info", autoHideDuration: 2500 },
      );
      return;
    }
    setMembroExcluindo(membro);
  };

  const handleSalvarEdicao = async (dto: UpdateCelulaDto) => {
    await salvarDados(dto);
    enqueueSnackbar("Dados da célula atualizados!", {
      variant: "success",
      autoHideDuration: 2000,
    });
    setModalEdicaoAberto(false);
  };

  const handleConfirmarStatus = async () => {
    if (!confirmacaoStatus) return;
    try {
      setAlterandoStatus(true);
      await alterarStatus(confirmacaoStatus);
      enqueueSnackbar(
        confirmacaoStatus === StatusCelula.ATIVA
          ? "Célula ativada com sucesso!"
          : "Célula inativada com sucesso!",
        { variant: "success", autoHideDuration: 2000 },
      );
      setConfirmacaoStatus(null);
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar o status da célula.",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setAlterandoStatus(false);
    }
  };

  const handleConfirmarExclusaoCelula = async () => {
    try {
      setExcluindoCelula(true);
      await excluir();
      enqueueSnackbar("Célula excluída com sucesso!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      router.push("/secretaria/celulas");
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir a célula.",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setExcluindoCelula(false);
    }
  };

  const handleConfirmarExclusao = async () => {
    if (!membroExcluindo) return;
    try {
      setDesvinculando(true);
      await desvincularMembroCelula(membroExcluindo.vinculoId);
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
          onClick={() => router.push("/secretaria/celulas")}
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
        onClick={() => router.push("/secretaria/celulas")}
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
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", sm: "center" }}
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Typography
            sx={{
              fontSize: "0.8rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "text.secondary",
            }}
          >
            Informações da célula
          </Typography>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ flexWrap: "wrap" }}
          >
            <Button
              variant="outlined"
              startIcon={<IconPencil size={16} />}
              onClick={() => setModalEdicaoAberto(true)}
              sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
            >
              Editar dados
            </Button>
            <Button
              variant="outlined"
              onClick={() => setModalAcrescentarLiderAberto(true)}
              sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
            >
              Acrescentar líder
            </Button>
            <Button
              variant="outlined"
              disabled={celula.lideres.length === 0}
              onClick={() => setModalTrocarLiderAberto(true)}
              sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
            >
              Trocar líder
            </Button>
            <Tooltip
              title={
                celula.lideres.length === 0
                  ? "A célula não tem líder para remover."
                  : celula.status !== StatusCelula.INATIVA &&
                      celula.lideres.length === 1
                    ? "Não é possível remover o último líder de uma célula em funcionamento."
                    : ""
              }
              disableHoverListener={
                celula.lideres.length > 1 ||
                (celula.lideres.length === 1 &&
                  celula.status === StatusCelula.INATIVA)
              }
            >
              <span>
                <Button
                  variant="outlined"
                  disabled={
                    celula.lideres.length === 0 ||
                    (celula.status !== StatusCelula.INATIVA &&
                      celula.lideres.length === 1)
                  }
                  onClick={() => setModalRemoverLiderAberto(true)}
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                >
                  Remover líder
                </Button>
              </span>
            </Tooltip>
            {celula.status === StatusCelula.INATIVA ? (
              <Tooltip
                title={motivoAtivar(celula) ?? ""}
                disableHoverListener={motivoAtivar(celula) == null}
              >
                <span>
                  <Button
                    variant="outlined"
                    disabled={motivoAtivar(celula) != null}
                    onClick={() => setConfirmacaoStatus(StatusCelula.ATIVA)}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 2,
                      width: { xs: "100%", sm: "auto" },
                    }}
                  >
                    Ativar
                  </Button>
                </span>
              </Tooltip>
            ) : (
              <Tooltip
                title={motivoInativar(celula) ?? ""}
                disableHoverListener={motivoInativar(celula) == null}
              >
                <span>
                  <Button
                    variant="outlined"
                    disabled={motivoInativar(celula) != null}
                    onClick={() => setConfirmacaoStatus(StatusCelula.INATIVA)}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 2,
                      width: { xs: "100%", sm: "auto" },
                    }}
                  >
                    Inativar
                  </Button>
                </span>
              </Tooltip>
            )}
            {celula.status === StatusCelula.EM_MULTIPLICACAO && (
              <Button
                variant="outlined"
                onClick={() =>
                  router.push(
                    `/secretaria/multiplicacoes?origem=${celula.id}`,
                  )
                }
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                  width: { xs: "100%", sm: "auto" },
                }}
              >
                Ver solicitação
              </Button>
            )}
            <Tooltip
              title={motivoExcluir(celula) ?? ""}
              disableHoverListener={motivoExcluir(celula) == null}
            >
              <span>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<IconTrash size={16} />}
                  disabled={motivoExcluir(celula) != null}
                  onClick={() => setConfirmacaoExclusao(true)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  Excluir célula
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Stack>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem
              label={celula.lideres.length > 1 ? "Líderes" : "Líder"}
              value={nomesDosLideres(celula.lideres)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Categoria" value={displayValue(celula.categoria)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Grupo" value={displayValue(celula.grupoNome)} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <InfoItem label="Status" value={<StatusBadge status={celula.status} />} />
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
          variant="outlined"
          onClick={() => setModalVincularAberto(true)}
          sx={{
            height: 40,
            px: 2.5,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          Vincular membro existente
        </Button>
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
        <Table sx={{ minWidth: 1120 }}>
          <TableHead>
            <TableRow>
              {[
                "Nome",
                "Papel",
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
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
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
                  <TableCell>{getFuncaoLabel(membro.funcao)}</TableCell>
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
                      {podeAlterarPapel(membro) ? (
                        <Tooltip title="Alterar papel">
                          <IconButton
                            size="small"
                            onClick={() => setMembroPapel(membro)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: 1.5,
                              bgcolor: theme.palette.primary.main,
                              color: theme.palette.common.white,
                              "&:hover": { bgcolor: theme.palette.primary.dark },
                            }}
                          >
                            <IconUserCog size={16} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                      {podeTransferir(membro) ? (
                        <Tooltip title="Transferir">
                          <IconButton
                            size="small"
                            onClick={() => setMembroTransferindo(membro)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: 1.5,
                              bgcolor: theme.palette.primary.main,
                              color: theme.palette.common.white,
                              "&:hover": { bgcolor: theme.palette.primary.dark },
                            }}
                          >
                            <IconArrowsLeftRight size={16} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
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
              desvincularMembro={desvincularMembroCelula}
              podeDesvincular={podeDesvincular(membroDetalhe)}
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

      <ModalVincularMembroExistente
        open={modalVincularAberto}
        celulaId={celulaId}
        onClose={() => setModalVincularAberto(false)}
        onSuccess={refetch}
        listCandidatos={(busca) => listCandidatosVinculo(celulaId, busca)}
        vincular={(membroId, papel) =>
          vincularMembroCelula(celulaId, membroId, papel)
        }
      />

      <ModalAlterarPapel
        open={membroPapel != null}
        membro={membroPapel}
        onClose={() => setMembroPapel(null)}
        onSuccess={refetch}
        alterarPapel={alterarPapelMembroCelula}
      />

      <ModalTransferirMembro
        open={membroTransferindo != null}
        membro={membroTransferindo}
        celulaOrigemId={celulaId}
        onClose={() => setMembroTransferindo(null)}
        onSuccess={refetch}
        listCelulas={listCelulas}
        transferir={transferirMembroCelula}
      />

      <ModalAcrescentarLider
        open={modalAcrescentarLiderAberto}
        celulaId={celulaId}
        onClose={() => setModalAcrescentarLiderAberto(false)}
        onSuccess={refetch}
        listLideresElegiveis={listLideresElegiveis}
        acrescentarLider={acrescentarLiderCelula}
      />

      <ModalTrocarLider
        open={modalTrocarLiderAberto}
        celulaId={celulaId}
        lideres={celula.lideres}
        onClose={() => setModalTrocarLiderAberto(false)}
        onSuccess={refetch}
        listLideresElegiveis={listLideresElegiveis}
        trocarLider={trocarLiderCelula}
      />

      <ModalRemoverLider
        open={modalRemoverLiderAberto}
        celulaId={celulaId}
        lideres={celula.lideres}
        onClose={() => setModalRemoverLiderAberto(false)}
        onSuccess={refetch}
        removerLider={removerLiderCelula}
      />

      {modalEdicaoAberto ? (
        <ModalCadastroCelula
          open={modalEdicaoAberto}
          modo="editar"
          celula={celula}
          onClose={() => setModalEdicaoAberto(false)}
          onSave={handleSalvarEdicao}
        />
      ) : null}

      <Dialog
        open={confirmacaoStatus != null}
        onClose={alterandoStatus ? undefined : () => setConfirmacaoStatus(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {confirmacaoStatus === StatusCelula.ATIVA
            ? "Ativar célula"
            : "Inativar célula"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmacaoStatus === StatusCelula.ATIVA
              ? `Tem certeza que deseja ativar a célula ${celula.nome}?`
              : `Tem certeza que deseja inativar a célula ${celula.nome}?`}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmacaoStatus(null)}
            disabled={alterandoStatus}
          >
            Cancelar
          </Button>
          <Button
            onClick={() => void handleConfirmarStatus()}
            variant="contained"
            disabled={alterandoStatus}
          >
            {alterandoStatus ? "Salvando..." : "Confirmar"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmacaoExclusao}
        onClose={excluindoCelula ? undefined : () => setConfirmacaoExclusao(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Excluir célula</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja excluir a célula{" "}
            <strong>{celula.nome}</strong>? O histórico será preservado.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmacaoExclusao(false)}
            disabled={excluindoCelula}
          >
            Cancelar
          </Button>
          <Button
            onClick={() => void handleConfirmarExclusaoCelula()}
            variant="contained"
            color="error"
            disabled={excluindoCelula}
          >
            {excluindoCelula ? "Excluindo..." : "Excluir"}
          </Button>
        </DialogActions>
      </Dialog>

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
