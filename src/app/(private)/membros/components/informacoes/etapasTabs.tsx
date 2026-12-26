import { TabContext, TabList, TabPanel } from "@mui/lab";
import { Box, Tab, Typography } from "@mui/material";
import { useState } from "react";
import { EtapaCard } from "./etapaCard";
import { CursoCard } from "./cursoCard";
import { FrequenciaCalendario } from "./frequenciaCalendario";
import { useTrajetoriaMembro } from "../../hooks/useTrajetoriaMembro";
import { useCursosDoMembro } from "../../hooks/useCursosDoMembro";
import { useFrequenciasMembro } from "../../hooks/useFrequenciasMembro";
import { IconInfoCircleFilled } from "@tabler/icons-react";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { theme } from "@/ui/utils/theme";

const STYLE_TAB = {
    fontSize: { xs: "14px", md: "16px" },
    fontWeight: "500",
    width: { xs: "auto", md: "180px" },
    minWidth: "unset",
    padding: { xs: 1.5, md: 2.5 },
    color: "text.secondary",
    "&.Mui-selected": {
        color: theme.palette.text.primary,
    },
};

export function EtapasTabs({ membroId }: { membroId: number }) {
    const [tab, setTab] = useState("1");
    const { trajetoria, loading, erro } = useTrajetoriaMembro(membroId);
    const {
        cursos,
        loading: cursosLoading,
        erro: cursosErro,
    } = useCursosDoMembro(membroId);
    const {
        frequencias,
        loading: freqLoading,
        erro: freqErro,
    } = useFrequenciasMembro(membroId);

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                pt: 2,
                width: "100%",
            }}
        >
            <TabContext value={tab}>
                <Box
                    sx={{
                        borderBottom: 1,
                        borderColor: "divider",
                    }}
                >
                    <TabList
                        onChange={(e, v) => setTab(v)}
                        TabIndicatorProps={{
                            sx: {
                                backgroundColor: theme.palette.primary.main,
                                borderRadius: "1.5px",
                            },
                        }}
                    >
                        <Tab label="Trajetória" value="1" sx={STYLE_TAB} />
                        <Tab label="Cursos EMP" value="2" sx={STYLE_TAB} />
                        <Tab label="Frequência" value="3" sx={STYLE_TAB} />
                    </TabList>
                </Box>
                <TabPanel
                    value="1"
                    sx={{ px: 0, pt: 3, pb: 0 }}
                >
                    {loading && <LoadingBox />}
                    {erro && <ErrorBox message={erro} />}
                    {!loading && !erro && trajetoria && trajetoria.grupos.length > 0 && (
                        <Box
                            display="flex"
                            justifyContent="center"
                            gap={2}
                            flexWrap="wrap"
                        >
                            {trajetoria.grupos.map((grupo) => (
                                <EtapaCard
                                    key={grupo.id ?? "sem-fase"}
                                    etapa={grupo.numero}
                                    titulo={grupo.nome}
                                    itens={grupo.passos.map((p) => ({
                                        label: p.nome,
                                        concluido: p.concluido,
                                    }))}
                                />
                            ))}
                        </Box>
                    )}
                    {!loading && !erro && (!trajetoria || trajetoria.grupos.length === 0) && (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            py={4}
                        >
                            <Typography
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    color: "text.secondary",
                                }}
                            >
                                <IconInfoCircleFilled size={24} />
                                {trajetoria
                                    ? "A trajetória não tem passos cadastrados."
                                    : "Nenhuma trajetória ativa encontrada."}
                            </Typography>
                        </Box>
                    )}
                </TabPanel>
                <TabPanel value="2" sx={{ px: 0, pt: 3, pb: 0 }}>
                    {cursosLoading && <LoadingBox />}
                    {cursosErro && <ErrorBox message={cursosErro} />}
                    {!cursosLoading && !cursosErro && cursos.length > 0 && (
                        <Box
                            display="flex"
                            justifyContent="center"
                            gap={2}
                            flexWrap="wrap"
                        >
                            {cursos.map((curso) => (
                                <CursoCard
                                    key={curso.inscricaoId}
                                    cursoNome={curso.cursoNome}
                                    turmaNome={curso.turmaNome}
                                    status={curso.status}
                                    statusLabel={curso.statusLabel}
                                    dataInicio={curso.dataInicio}
                                    dataFim={curso.dataFim}
                                    dataConclusao={curso.dataConclusao}
                                />
                            ))}
                        </Box>
                    )}
                    {!cursosLoading && !cursosErro && cursos.length === 0 && (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            py={4}
                        >
                            <Typography
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    color: "text.secondary",
                                }}
                            >
                                <IconInfoCircleFilled size={24} />
                                Nenhum curso encontrado.
                            </Typography>
                        </Box>
                    )}
                </TabPanel>
                <TabPanel
                    value="3"
                    sx={{ px: 0, pt: 3, pb: 0 }}
                >
                    {freqLoading && <LoadingBox />}
                    {freqErro && <ErrorBox message={freqErro} />}
                    {!freqLoading && !freqErro && frequencias.length > 0 && (
                        <FrequenciaCalendario frequencias={frequencias} />
                    )}
                    {!freqLoading && !freqErro && frequencias.length === 0 && (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            py={4}
                        >
                            <Typography
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    color: "text.secondary",
                                }}
                            >
                                <IconInfoCircleFilled size={24} />
                                Nenhuma frequência registrada.
                            </Typography>
                        </Box>
                    )}
                </TabPanel>
            </TabContext>
        </Box>
    );
}
