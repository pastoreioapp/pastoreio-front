"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { IconHierarchy, IconPlus } from "@tabler/icons-react";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import Tab from "@mui/material/Tab";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { GrupoEstruturaDto } from "@/modules/celulas/application/dtos";
import { useEstruturaGrupos } from "../hooks/useEstruturaGrupos";
import {
  encontrarGrupoPorId,
  filtrarArvorePorBusca,
  totalGruposNaEstrutura,
} from "../lib/arvore-grupos";
import { buildOrganogramaGruposGraph } from "../lib/buildOrganogramaGruposGraph";
import { ArvoreGruposLista } from "./ArvoreGruposLista";
import { GrupoDetalhePanel } from "./GrupoDetalhePanel";
import { ModalGrupo } from "./ModalGrupo";
import { ModalVincularCelulas } from "./ModalVincularCelulas";
import { OrganogramaGruposFlow } from "./OrganogramaGruposFlow";
import { theme } from "@/ui/utils/theme";

const STYLE_TAB = {
  fontSize: { xs: "14px", md: "16px" },
  fontWeight: "500",
  minWidth: "unset",
  padding: { xs: 1.5, md: 2.5 },
  color: "text.secondary",
  "&.Mui-selected": { color: theme.palette.text.primary },
} as const;

type ModalGrupoState =
  | { aberto: false }
  | { aberto: true; modo: "criar"; grupoPai?: GrupoEstruturaDto | null }
  | { aberto: true; modo: "editar"; grupo: GrupoEstruturaDto };

export function GruposScreen() {
  const router = useRouter();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));
  const { estrutura, loading, erro, recarregar } = useEstruturaGrupos();

  const [aba, setAba] = useState<"estrutura" | "organograma">("estrutura");
  const [busca, setBusca] = useState("");
  const [grupoSelecionadoId, setGrupoSelecionadoId] = useState<number | null>(null);
  const [modalGrupo, setModalGrupo] = useState<ModalGrupoState>({ aberto: false });
  const [modalVincular, setModalVincular] = useState(false);

  const estruturaFiltrada = useMemo(() => {
    if (!estrutura) return null;
    return filtrarArvorePorBusca(estrutura, busca);
  }, [estrutura, busca]);

  const grupoSelecionado = useMemo(() => {
    if (!estrutura || grupoSelecionadoId == null) return null;
    return encontrarGrupoPorId(estrutura.sedes, grupoSelecionadoId);
  }, [estrutura, grupoSelecionadoId]);

  const grafoOrganograma = useMemo(() => {
    if (!estrutura) return { nodes: [], edges: [] };
    return buildOrganogramaGruposGraph(estrutura);
  }, [estrutura]);

  const totalGrupos = estrutura ? totalGruposNaEstrutura(estrutura.sedes) : 0;
  const totalFiltrados = estruturaFiltrada
    ? totalGruposNaEstrutura(estruturaFiltrada.sedes)
    : 0;

  useEffect(() => {
    if (grupoSelecionadoId != null && estrutura && !grupoSelecionado) {
      setGrupoSelecionadoId(null);
    }
  }, [estrutura, grupoSelecionadoId, grupoSelecionado]);

  const mostrarLista = !isMobile || !grupoSelecionado;
  const mostrarDetalhe = !isMobile || Boolean(grupoSelecionado);

  if (loading) {
    return (
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LoadingBox />
      </Box>
    );
  }

  if (erro || !estrutura || !estruturaFiltrada) {
    return (
      <Box sx={{ flex: 1 }}>
        <ErrorBox message={erro ?? "Não foi possível carregar os grupos."} />
      </Box>
    );
  }

  const abrirCriarGrupo = () => {
    setModalGrupo({ aberto: true, modo: "criar", grupoPai: null });
  };

  return (
    <Box sx={{ width: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <TabContext value={aba}>
        <Box sx={{ pt: "10px", flexShrink: 0 }}>
          <TabList
            onChange={(_, valor: "estrutura" | "organograma") => setAba(valor)}
            TabIndicatorProps={{
              sx: { backgroundColor: theme.palette.primary.main, borderRadius: "1.5px" },
            }}
          >
            <Tab label="Estrutura" value="estrutura" sx={STYLE_TAB} />
            <Tab label="Organograma" value="organograma" sx={STYLE_TAB} />
          </TabList>
        </Box>

        <TabPanel value="estrutura" sx={{ px: 0, flex: 1, minHeight: 0 }}>
          <Box
            sx={{
              display: "flex",
              pt: 2,
              gap: { xs: 3, md: 5 },
              flexDirection: { xs: "column", md: "row" },
              minHeight: 0,
              flex: 1,
            }}
          >
            {mostrarLista ? (
              <Box sx={{ width: { xs: "100%", md: 348 }, flexShrink: 0 }}>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <TextField
                    id="busca-grupos"
                    label="Pesquisar grupos"
                    variant="outlined"
                    placeholder="Pesquisar grupos"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    sx={{
                      flex: 1,
                      "& .MuiOutlinedInput-root": {
                        height: 40,
                        backgroundColor: theme.palette.surface.input,
                        borderRadius: 2,
                        "& fieldset": { borderColor: theme.palette.border.input },
                        "&:hover fieldset": { borderColor: theme.palette.border.hover },
                        "&.Mui-focused fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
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
                          <Search sx={{ color: theme.palette.text.placeholder }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <IconButton
                    onClick={abrirCriarGrupo}
                    aria-label="Novo grupo"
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

                <Typography
                  sx={{ fontSize: "0.8rem", color: "text.secondary", mt: 1, mb: 0.5 }}
                >
                  {busca.trim()
                    ? `${totalFiltrados} de ${totalGrupos} grupos`
                    : `${totalGrupos} grupos`}
                </Typography>

                {estruturaFiltrada.sedes.length === 0 ? (
                  <Box
                    sx={{
                      border: `2px dashed ${theme.palette.border.dashed}`,
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 2,
                      py: 6,
                      mt: 2,
                    }}
                  >
                    <IconHierarchy size={48} stroke={1.5} color={theme.palette.text.secondary} />
                    <Typography sx={{ color: "text.secondary", textAlign: "center", px: 2 }}>
                      {totalGrupos === 0
                        ? "Nenhum grupo cadastrado. Crie o primeiro grupo para começar."
                        : "Nenhum grupo encontrado para esta busca."}
                    </Typography>
                  </Box>
                ) : (
                  <ArvoreGruposLista
                    sedes={estruturaFiltrada.sedes}
                    grupoSelecionadoId={grupoSelecionadoId}
                    onSelecionar={setGrupoSelecionadoId}
                  />
                )}
              </Box>
            ) : null}

            {mostrarDetalhe ? (
              <Box sx={{ flex: 1, minWidth: 0, minHeight: { xs: 360, md: 480 } }}>
                {grupoSelecionado ? (
                  <GrupoDetalhePanel
                    grupo={grupoSelecionado}
                    sedes={estrutura.sedes}
                    mostrarVoltar={isMobile}
                    onVoltar={() => setGrupoSelecionadoId(null)}
                    onEditar={() =>
                      setModalGrupo({
                        aberto: true,
                        modo: "editar",
                        grupo: grupoSelecionado,
                      })
                    }
                    onNovoSubgrupo={() =>
                      setModalGrupo({
                        aberto: true,
                        modo: "criar",
                        grupoPai: grupoSelecionado,
                      })
                    }
                    onVincularCelulas={() => setModalVincular(true)}
                    onExcluido={() => setGrupoSelecionadoId(null)}
                    recarregar={recarregar}
                  />
                ) : (
                  <Box
                    sx={{
                      border: `2px dashed ${theme.palette.border.dashed}`,
                      width: "100%",
                      height: "100%",
                      minHeight: 280,
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <IconHierarchy
                      size={48}
                      stroke={1.5}
                      color={theme.palette.text.secondary}
                    />
                    <Typography sx={{ color: "text.secondary", fontSize: "16px" }}>
                      Selecione um grupo para ver os detalhes
                    </Typography>
                  </Box>
                )}
              </Box>
            ) : null}
          </Box>
        </TabPanel>

        <TabPanel value="organograma" sx={{ px: 0, pt: 2, flex: 1, minHeight: 420 }}>
          <OrganogramaGruposFlow
            nodes={grafoOrganograma.nodes}
            edges={grafoOrganograma.edges}
            onGrupoClick={(grupoId) => {
              setGrupoSelecionadoId(grupoId);
              setAba("estrutura");
            }}
            onCelulaClick={(celulaId) => {
              router.push(`/secretaria/celulas/${celulaId}`);
            }}
          />
        </TabPanel>
      </TabContext>

      {modalGrupo.aberto ? (
        modalGrupo.modo === "editar" ? (
          <ModalGrupo
            open
            modo="editar"
            grupo={modalGrupo.grupo}
            apresentacao={estrutura.apresentacao}
            sedes={estrutura.sedes}
            onClose={() => setModalGrupo({ aberto: false })}
            recarregar={recarregar}
          />
        ) : (
          <ModalGrupo
            open
            modo="criar"
            grupoPai={modalGrupo.grupoPai}
            apresentacao={estrutura.apresentacao}
            sedes={estrutura.sedes}
            onClose={() => setModalGrupo({ aberto: false })}
            recarregar={recarregar}
          />
        )
      ) : null}

      {modalVincular && grupoSelecionado ? (
        <ModalVincularCelulas
          open
          grupo={grupoSelecionado}
          estrutura={estrutura}
          onClose={() => setModalVincular(false)}
          onSalvo={recarregar}
          recarregar={recarregar}
        />
      ) : null}
    </Box>
  );
}