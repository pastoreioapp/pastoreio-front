"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormHelperText,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  createGrupo,
  updateGrupo,
} from "@/app/actions/secretaria/grupos";
import type {
  CreateGrupoDto,
  GrupoEstruturaDto,
  GruposApresentacaoDto,
  UpdateGrupoDto,
} from "@/modules/celulas/application/dtos";
import type { TipoGrupo } from "@/modules/celulas/domain/tipo-grupo";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { tratarResultadoMutacaoVinculo } from "../lib/tratarResultadoMutacao";
import { contarCelulasNoSubarvore } from "../lib/arvore-grupos";
import {
  itemCatalogoTipo,
  proximoTipoFilhoNoCatalogo,
} from "../lib/catalogo-tipos-grupo";
import { enqueueSnackbar } from "notistack";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
} as const;

type ModoCriar = {
  modo: "criar";
  grupoPai?: GrupoEstruturaDto | null;
  tipoInicial?: TipoGrupo;
};

type ModoEditar = {
  modo: "editar";
  grupo: GrupoEstruturaDto;
};

type Props = (ModoCriar | ModoEditar) & {
  open: boolean;
  apresentacao: GruposApresentacaoDto;
  sedes: readonly GrupoEstruturaDto[];
  onClose: () => void;
  recarregar: () => void;
};

function contarSubgrupos(grupo: GrupoEstruturaDto): number {
  return grupo.subgrupos.reduce(
    (total, filho) => total + 1 + contarSubgrupos(filho),
    0,
  );
}

export function ModalGrupo(props: Props) {
  const { open, onClose, recarregar, modo, apresentacao, sedes } = props;
  const grupoEdicao = modo === "editar" ? props.grupo : null;
  const grupoPaiCriacao = modo === "criar" ? props.grupoPai : null;
  const [nome, setNome] = useState(grupoEdicao?.nome ?? "");
  const [tipo, setTipo] = useState<TipoGrupo>(() => {
    if (modo === "editar") return props.grupo.tipo;
    if (grupoPaiCriacao) {
      return proximoTipoFilhoNoCatalogo(apresentacao, grupoPaiCriacao.tipo)
        ?? apresentacao.tipoGrupoMaisEspecifico;
    }
    return props.tipoInicial ?? apresentacao.tipoGrupoTopo;
  });
  const [grupoPaiId, setGrupoPaiId] = useState(() => {
    const id = grupoEdicao?.grupoPai ?? grupoPaiCriacao?.id;
    return id == null ? "" : String(id);
  });
  const [salvando, setSalvando] = useState(false);

  const tipoBloqueado = Boolean(grupoEdicao && grupoEdicao.subgrupos.length > 0);
  const itemTipoAtual = itemCatalogoTipo(apresentacao, tipo);
  const superiorExigido = itemTipoAtual?.superiorImediato ?? null;
  const exibeSuperior = superiorExigido != null;

  const opcoesSuperior = useMemo(() => {
    const opcoes: { id: number; nome: string; caminho: string }[] = [];

    function visitar(grupos: readonly GrupoEstruturaDto[], prefixo: string) {
      for (const grupo of grupos) {
        const caminho = prefixo ? `${prefixo} › ${grupo.nome}` : grupo.nome;
        if (grupo.id !== grupoEdicao?.id && grupo.tipo === superiorExigido) {
          opcoes.push({ id: grupo.id, nome: grupo.nome, caminho });
        }
        visitar(grupo.subgrupos, caminho);
      }
    }

    if (superiorExigido != null) visitar(sedes, "");
    return opcoes;
  }, [sedes, superiorExigido, grupoEdicao?.id]);

  const superiorSelecionado = opcoesSuperior.find((opcao) => String(opcao.id) === grupoPaiId);

  const avisoMovimentacao = useMemo(() => {
    if (!grupoEdicao || !exibeSuperior) return null;
    const paiAtual = grupoEdicao.grupoPai;
    const novoPai = superiorSelecionado?.id ?? null;
    if (paiAtual === novoPai) return null;
    const subgrupos = contarSubgrupos(grupoEdicao);
    const celulas = contarCelulasNoSubarvore(grupoEdicao);
    if (subgrupos === 0 && celulas === 0) return null;
    return `${subgrupos} subgrupo(s) e ${celulas} célula(s) acompanham esta movimentação.`;
  }, [grupoEdicao, superiorSelecionado?.id, exibeSuperior]);

  const titulo =
    modo === "editar"
      ? "Editar grupo"
      : grupoPaiCriacao
        ? "Novo subgrupo"
        : "Novo grupo";

  const handleSubmit = async () => {
    if (!nome.trim() || (exibeSuperior && !superiorSelecionado)) return;

    const dtoBase = {
      nome: nome.trim(),
      tipo,
      grupoPai: superiorSelecionado?.id ?? null,
    };

    try {
      setSalvando(true);
      if (modo === "editar") {
        const dto: UpdateGrupoDto = dtoBase;
        const resultado = await updateGrupo(props.grupo.id, dto);
        const ok = tratarResultadoMutacaoVinculo(resultado, {
          mensagemSucesso: "Grupo atualizado com sucesso.",
          recarregar,
        });
        if (ok) onClose();
      } else {
        const dto: CreateGrupoDto = dtoBase;
        const resultado = await createGrupo(dto);
        const ok = tratarResultadoMutacaoVinculo(resultado, {
          mensagemSucesso: "Grupo criado com sucesso.",
          recarregar,
        });
        if (ok) onClose();
      }
    } catch (error) {
      enqueueSnackbar(error instanceof Error ? error.message : "Não foi possível salvar o grupo.", {
        variant: "error",
      });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog
      open={open}
      aria-labelledby="modal-grupo-titulo"
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo={titulo}
        subtitulo="Defina o nome, o tipo e o superior imediato do grupo."
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="modal-grupo-titulo"
      />
      <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            fullWidth
            required
            sx={inputSx}
          />

          <TextField
            label="Tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoGrupo)}
            select
            fullWidth
            disabled={tipoBloqueado || Boolean(grupoPaiCriacao)}
            helperText={
              tipoBloqueado
                ? "Um grupo com subgrupos não pode mudar de tipo."
                : undefined
            }
            sx={inputSx}
          >
            {apresentacao.catalogoTiposGrupo.map((item) => (
              <MenuItem key={item.tipo} value={item.tipo}>
                {item.rotulo}
              </MenuItem>
            ))}
          </TextField>

          {exibeSuperior ? (
            <TextField
              label={`Superior (${itemTipoAtual?.superiorRotulo ?? ""})`}
              value={superiorSelecionado ? grupoPaiId : ""}
              onChange={(e) => setGrupoPaiId(e.target.value)}
              select
              fullWidth
              disabled={opcoesSuperior.length === 0}
              sx={inputSx}
            >
              {opcoesSuperior.map((opcao) => (
                <MenuItem key={opcao.id} value={String(opcao.id)}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
                      {opcao.nome}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        color: "text.secondary",
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      {opcao.caminho}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          ) : null}

          {exibeSuperior && opcoesSuperior.length === 0 ? (
            <FormHelperText error>
              Não há {itemTipoAtual?.superiorRotulo ?? "superior"} disponível para este tipo.
            </FormHelperText>
          ) : null}

          {avisoMovimentacao ? (
            <Typography
              sx={{
                fontSize: "0.85rem",
                color: theme.palette.text.primary,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                borderRadius: 2,
                p: 1.5,
              }}
            >
              {avisoMovimentacao}
            </Typography>
          ) : null}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} disabled={salvando} sx={{ textTransform: "none" }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={
            salvando ||
            !nome.trim() ||
            (exibeSuperior && !superiorSelecionado)
          }
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
        >
          {salvando ? "Salvando..." : "Salvar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}