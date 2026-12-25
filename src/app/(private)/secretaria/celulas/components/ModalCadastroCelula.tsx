"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Avatar,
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
import { enqueueSnackbar } from "notistack";
import { listMembrosDisponiveisParaLiderar } from "@/app/actions/secretaria/celulas";
import { listGrupos } from "@/app/actions/secretaria/grupos";
import type {
  CelulaDetalheDto,
  CreateCelulaDto,
  GrupoListItemDto,
  UpdateCelulaDto,
} from "@/modules/celulas/application/dtos";
import { CATEGORIAS_CELULA } from "@/modules/celulas/domain/categoria-celula";
import { DIAS_SEMANA } from "@/modules/celulas/domain/dia-semana";
import { StatusCelula } from "@/modules/celulas/domain/status-celula";
import type { MembroListItemDto } from "@/modules/secretaria/application/dtos";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type CreateProps = {
  open: boolean;
  modo: "criar";
  celula?: undefined;
  onClose: () => void;
  onSave: (dto: CreateCelulaDto) => Promise<void>;
};

type EditProps = {
  open: boolean;
  modo: "editar";
  celula: CelulaDetalheDto;
  onClose: () => void;
  onSave: (dto: UpdateCelulaDto) => Promise<void>;
};

type Props = CreateProps | EditProps;

const inputSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: theme.palette.primary.main },
} as const;

const selectMenuProps = {
  PaperProps: {
    sx: {
      borderRadius: 2,
      mt: 0.5,
      boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.07)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.04)}`,
      "& .MuiMenuItem-root": {
        fontSize: "0.9rem",
        "&.Mui-selected": {
          bgcolor: alpha(theme.palette.primary.main, 0.1),
        },
        "&.Mui-selected:hover": {
          bgcolor: alpha(theme.palette.primary.main, 0.1),
        },
        "&:hover": {
          bgcolor: alpha(theme.palette.primary.main, 0.06),
        },
      },
    },
  },
} as const;

const listboxSx = {
  maxHeight: 240,
  py: 0.5,
  "&::-webkit-scrollbar": { width: "6px" },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: theme.palette.surface.scrollbar,
    borderRadius: "10px",
  },
  "&::-webkit-scrollbar-track": { backgroundColor: theme.palette.surface.muted },
} as const;

const formInicial = {
  nome: "",
  categoria: "",
  grupoId: "",
  liderMembroIds: [] as number[],
  diaSemana: "",
  horario: "",
  local: "",
  status: StatusCelula.INATIVA as string,
};

function horarioParaInput(horario: string | null): string {
  if (!horario) return "";
  return horario.slice(0, 5);
}

export function ModalCadastroCelula(props: Props) {
  const { open, onClose, modo } = props;
  const [form, setForm] = useState(formInicial);
  const [membros, setMembros] = useState<MembroListItemDto[]>([]);
  const [grupos, setGrupos] = useState<GrupoListItemDto[]>([]);
  const [carregandoMembros, setCarregandoMembros] = useState(false);
  const [carregandoGrupos, setCarregandoGrupos] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const celulaEdicao = modo === "editar" ? props.celula : null;

  useEffect(() => {
    if (!open) {
      setForm(formInicial);
      setSalvando(false);
      return;
    }

    if (celulaEdicao) {
      setForm({
        nome: celulaEdicao.nome,
        categoria: celulaEdicao.categoria ?? "",
        grupoId: celulaEdicao.grupoId != null ? String(celulaEdicao.grupoId) : "",
        liderMembroIds: [],
        diaSemana: celulaEdicao.diaSemana ?? "",
        horario: horarioParaInput(celulaEdicao.horario),
        local: celulaEdicao.local ?? "",
        status: celulaEdicao.status,
      });
    } else {
      setForm(formInicial);
    }

    let ativo = true;

    async function carregarDados() {
      try {
        setCarregandoGrupos(true);
        if (modo === "criar") setCarregandoMembros(true);

        const gruposPromise = listGrupos();
        const membrosPromise =
          modo === "criar"
            ? listMembrosDisponiveisParaLiderar()
            : Promise.resolve([] as MembroListItemDto[]);

        const [gruposData, membrosData] = await Promise.all([
          gruposPromise,
          membrosPromise,
        ]);
        if (!ativo) return;
        setGrupos(gruposData);
        setMembros(membrosData);
      } catch (error: unknown) {
        if (!ativo) return;
        enqueueSnackbar(
          error instanceof Error
            ? error.message
            : "Erro ao carregar dados do formulário",
          { variant: "error", autoHideDuration: 3000 },
        );
      } finally {
        if (ativo) {
          setCarregandoGrupos(false);
          setCarregandoMembros(false);
        }
      }
    }

    void carregarDados();

    return () => {
      ativo = false;
    };
  }, [open, modo, celulaEdicao]);

  const membrosOrdenados = useMemo(() => {
    const unicos = new Map<number, MembroListItemDto>();
    for (const membro of membros) {
      unicos.set(membro.id, membro);
    }

    return Array.from(unicos.values()).sort((a, b) =>
      (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR"),
    );
  }, [membros]);

  const lideresSelecionados = useMemo(
    () =>
      membrosOrdenados.filter((membro) =>
        form.liderMembroIds.includes(membro.id),
      ),
    [form.liderMembroIds, membrosOrdenados],
  );

  const atualizarCampo = (
    campo: keyof typeof form,
    valor: string | number[],
  ) => {
    setForm((atual) => {
      const proximo = { ...atual, [campo]: valor };
      if (modo === "criar" && campo === "liderMembroIds") {
        const ids = Array.isArray(valor) ? valor : [];
        proximo.status =
          ids.length > 0 ? StatusCelula.ATIVA : StatusCelula.INATIVA;
      }
      return proximo;
    });
  };

  const handleSubmit = async () => {
    if (!form.nome.trim()) {
      enqueueSnackbar("Informe o nome da célula.", {
        variant: "error",
        autoHideDuration: 2500,
      });
      return;
    }

    if (!form.categoria) {
      enqueueSnackbar("Informe a categoria da célula.", {
        variant: "error",
        autoHideDuration: 2500,
      });
      return;
    }

    const grupoId = form.grupoId ? Number(form.grupoId) : null;
    const dadosComuns = {
      nome: form.nome,
      categoria: form.categoria,
      grupoId,
      diaSemana: form.diaSemana || null,
      horario: form.horario || null,
      local: form.local || null,
    };

    try {
      setSalvando(true);
      if (modo === "editar") {
        await props.onSave(dadosComuns);
      } else {
        const liderMembroIds = form.liderMembroIds;
        const status =
          (form.status as StatusCelula) || StatusCelula.INATIVA;
        if (status === StatusCelula.ATIVA && liderMembroIds.length === 0) {
          enqueueSnackbar("Não é possível criar uma célula ativa sem líder.", {
            variant: "error",
            autoHideDuration: 2500,
          });
          return;
        }
        await props.onSave({
          ...dadosComuns,
          liderMembroIds,
          liderMembroId: liderMembroIds[0] ?? null,
          status,
        });
      }
    } catch (error: unknown) {
      enqueueSnackbar(
        error instanceof Error
          ? error.message
          : modo === "editar"
            ? "Não foi possível salvar a célula."
            : "Não foi possível criar a célula.",
        { variant: "error", autoHideDuration: 3000 },
      );
    } finally {
      setSalvando(false);
    }
  };

  const semGrupos = !carregandoGrupos && grupos.length === 0;
  const edicaoComGrupo =
    modo === "editar" && celulaEdicao != null && celulaEdicao.grupoId != null;
  const permiteSemGrupo = modo === "criar" || !edicaoComGrupo;
  const caminhoGrupoSelecionado = useMemo(() => {
    if (!form.grupoId) return "";
    const grupo = grupos.find((item) => String(item.id) === form.grupoId);
    return grupo?.caminho ?? celulaEdicao?.grupoNome ?? "";
  }, [form.grupoId, grupos, celulaEdicao?.grupoNome]);

  return (
    <Dialog
      open={open}
      aria-labelledby="cadastro-celula-titulo"
      onClose={salvando ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <ModalHeader
        titulo={modo === "editar" ? "Editar célula" : "Nova célula"}
        subtitulo={
          modo === "editar"
            ? "Atualize os dados da célula."
            : "Preencha os dados para cadastrar uma nova célula."
        }
        onClose={onClose}
        fecharDesabilitado={salvando}
        tituloId="cadastro-celula-titulo"
      />

      <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            label="Nome da célula"
            value={form.nome}
            onChange={(event) => atualizarCampo("nome", event.target.value)}
            fullWidth
            required
            sx={{ ...inputSx, gridColumn: { xs: "1", sm: "1 / -1" } }}
          />

          <TextField
            label="Categoria"
            value={form.categoria}
            onChange={(event) => atualizarCampo("categoria", event.target.value)}
            fullWidth
            select
            required
            SelectProps={{ MenuProps: selectMenuProps }}
            sx={inputSx}
          >
            {CATEGORIAS_CELULA.map((categoria) => (
              <MenuItem key={categoria} value={categoria}>
                {categoria}
              </MenuItem>
            ))}
          </TextField>

          <Box>
            <TextField
              label="Grupo"
              value={form.grupoId}
              onChange={(event) => atualizarCampo("grupoId", event.target.value)}
              fullWidth
              select
              disabled={carregandoGrupos || semGrupos}
              SelectProps={{ MenuProps: selectMenuProps }}
              sx={inputSx}
            >
              {permiteSemGrupo ? <MenuItem value="">Não informado</MenuItem> : null}
              {grupos.map((grupo) => (
                <MenuItem key={grupo.id} value={String(grupo.id)}>
                  <Box sx={{ minWidth: 0, py: 0.5 }}>
                    <Typography
                      sx={{
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      {grupo.nome}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.72rem",
                        color: "text.secondary",
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                        lineHeight: 1.3,
                      }}
                    >
                      {grupo.caminho}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>
            {semGrupos ? (
              <FormHelperText>
                Não há grupos registrados. A célula pode ser salva sem grupo.
              </FormHelperText>
            ) : caminhoGrupoSelecionado ? (
              <FormHelperText sx={{ wordBreak: "break-word" }}>
                {caminhoGrupoSelecionado}
              </FormHelperText>
            ) : null}
          </Box>

          {modo === "criar" ? (
            <Autocomplete
              multiple
              options={membrosOrdenados}
              value={lideresSelecionados}
              onChange={(_, membros) =>
                atualizarCampo(
                  "liderMembroIds",
                  membros.map((membro) => membro.id),
                )
              }
              getOptionLabel={(membro) => membro.nome ?? `Membro #${membro.id}`}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              filterOptions={(options, { inputValue }) => {
                const termo = inputValue.trim().toLowerCase();
                if (!termo) return options;
                return options.filter((membro) => {
                  const nome = (membro.nome ?? "").toLowerCase();
                  const email = (membro.email ?? "").toLowerCase();
                  return nome.includes(termo) || email.includes(termo);
                });
              }}
              loading={carregandoMembros}
              disabled={carregandoMembros}
              noOptionsText="Nenhum membro disponível para liderar"
              loadingText="Carregando membros..."
              clearText="Limpar"
              openText="Abrir"
              closeText="Fechar"
              ListboxProps={{ sx: listboxSx }}
              componentsProps={{
                paper: {
                  sx: {
                    borderRadius: 2,
                    mt: 0.5,
                    boxShadow:
                      `0 1px 3px ${alpha(theme.palette.common.black, 0.07)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.04)}`,
                  },
                },
              }}
              renderOption={(optionProps, membro) => {
                const nome = membro.nome ?? `Membro #${membro.id}`;
                return (
                  <Box
                    component="li"
                    {...optionProps}
                    key={membro.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      py: 1,
                      px: 1.5,
                    }}
                  >
                    <Avatar
                      src={membro.avatarUrl ?? undefined}
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.common.white,
                        fontSize: "0.85rem",
                        fontWeight: 700,
                      }}
                    >
                      {nome.trim().charAt(0).toUpperCase() || "?"}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: "0.9rem",
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                          lineHeight: 1.3,
                        }}
                      >
                        {nome}
                      </Typography>
                      {membro.email ? (
                        <Typography
                          sx={{
                            fontSize: "0.75rem",
                            color: "text.secondary",
                            lineHeight: 1.3,
                          }}
                        >
                          {membro.email}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Líderes"
                  placeholder="Pesquisar membros"
                  sx={inputSx}
                />
              )}
            />
          ) : null}

          <TextField
            label="Dia da semana"
            value={form.diaSemana}
            onChange={(event) => atualizarCampo("diaSemana", event.target.value)}
            fullWidth
            select
            SelectProps={{ MenuProps: selectMenuProps }}
            sx={inputSx}
          >
            <MenuItem value="">Não informado</MenuItem>
            {DIAS_SEMANA.map((dia) => (
              <MenuItem key={dia} value={dia}>
                {dia}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Horário"
            type="time"
            value={form.horario}
            onChange={(event) => atualizarCampo("horario", event.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
            sx={inputSx}
          />

          <TextField
            label="Local"
            value={form.local}
            onChange={(event) => atualizarCampo("local", event.target.value)}
            fullWidth
            sx={{ ...inputSx, gridColumn: { xs: "1", sm: "1 / -1" } }}
          />

          {modo === "criar" ? (
            <TextField
              label="Status"
              value={form.status}
              onChange={(event) => atualizarCampo("status", event.target.value)}
              fullWidth
              select
              SelectProps={{ MenuProps: selectMenuProps }}
              sx={inputSx}
            >
              <MenuItem value={StatusCelula.ATIVA}>Ativa</MenuItem>
              <MenuItem value={StatusCelula.INATIVA}>Inativa</MenuItem>
            </TextField>
          ) : null}
        </Box>
      </DialogContent>

      <DialogActions sx={{ borderTop: `1px solid ${theme.palette.border.main}`, px: 3, py: 2, gap: 1 }}>
        <Button
          color="inherit"
          onClick={onClose}
          disabled={salvando}
          sx={{ fontWeight: 700, textTransform: "none" }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={salvando}
          sx={{
            bgcolor: theme.palette.primary.main,
            "&:hover": { bgcolor: theme.palette.primary.dark },
            borderRadius: 2,
            fontWeight: 700,
            textTransform: "none",
            px: 3,
          }}
        >
          {salvando
            ? "Salvando..."
            : modo === "editar"
              ? "Salvar alterações"
              : "Criar célula"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
