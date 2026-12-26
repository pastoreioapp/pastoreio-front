"use client";

import { CheckCircle } from "@mui/icons-material";
import {
    Box,
    Checkbox,
    CircularProgress,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { IconCheck } from "@tabler/icons-react";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export type TrajetoriaItem = {
    id: number;
    label: string;
    checked: boolean;
};

/** Fase do formulário. "Sem fase" tem `id` e `numero` nulos. */
export type TrajetoriaFase = {
    id: number | null;
    numero: number | null;
    title: string;
    items: TrajetoriaItem[];
};

function faseConcluida(fase: TrajetoriaFase): boolean {
    return fase.items.length > 0 && fase.items.every((item) => item.checked);
}

function AnelProgresso({
    valor,
    etapa,
    concluida,
}: {
    valor: number;
    etapa: number | null;
    concluida: boolean;
}) {
    const theme = useTheme();

    const cor = concluida
        ? theme.palette.success.main
        : theme.palette.primary.main;

    return (
        <Box sx={{ position: "relative", display: "inline-flex", mb: 1.5 }}>
            <CircularProgress
                variant="determinate"
                value={100}
                size={56}
                thickness={3}
                sx={{ color: theme.palette.border.inactive, position: "absolute" }}
            />

            <CircularProgress
                variant="determinate"
                value={valor}
                size={56}
                thickness={3}
                sx={{
                    color: cor,
                    "& .MuiCircularProgress-circle": {
                        strokeLinecap: "round",
                        transition: "stroke-dashoffset 0.6s ease",
                    },
                }}
            />

            <Box
                sx={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {concluida ? (
                    <IconCheck size={22} stroke={2.5} color={cor} />
                ) : (
                    <Typography
                        sx={{
                            fontSize: "1rem",
                            fontWeight: 700,
                            color: theme.palette.text.secondary,
                        }}
                    >
                        {etapa}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

function EtapaCadastroCard({
    fase,
    onToggle,
}: {
    fase: TrajetoriaFase;
    onToggle: (itemId: number) => void;
}) {
    const theme = useTheme();

    const itens = fase.items;
    const totalConcluidos = itens.filter((item) => item.checked).length;
    const isConcluida = faseConcluida(fase);
    const progresso =
        itens.length > 0 ? (totalConcluidos / itens.length) * 100 : 0;

    return (
        <Paper
            variant="outlined"
            sx={{
                width: { xs: "100%", sm: "250px" },
                minHeight: 360,
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                bgcolor: isConcluida ? theme.palette.status.successBg : theme.palette.surface.subtle,
                border: isConcluida ? "2px solid" : "1px solid",
                borderColor: isConcluida ? alpha(theme.palette.success.main, 0.3) : "divider",
                p: 3,
                transition: "border-color 0.3s, background-color 0.3s",
            }}
        >
            <AnelProgresso
                valor={progresso}
                etapa={fase.numero}
                concluida={isConcluida}
            />

            <Typography
                sx={{
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    mb: 0.25,
                    textAlign: "center",
                    wordBreak: "break-word",
                }}
            >
                {fase.title}
            </Typography>

            <Typography
                sx={{
                    fontSize: "0.7rem",
                    fontWeight: isConcluida ? 800 : 500,
                    color: isConcluida
                        ? theme.palette.success.main
                        : theme.palette.text.secondary,
                    mb: 2,
                }}
            >
                {isConcluida
                    ? "Concluída"
                    : `${totalConcluidos} de ${itens.length} concluídos`}
            </Typography>

            <Stack spacing={0} sx={{ width: "100%" }}>
                {itens.map((item) => (
                    <Box
                        key={item.id}
                        display="flex"
                        alignItems="center"
                        sx={{
                            py: 0.25,
                            borderRadius: 1,
                        }}
                    >
                        <Checkbox
                            checked={item.checked}
                            onChange={() => onToggle(item.id)}
                            size="small"
                            disableRipple
                            inputProps={{ "aria-label": item.label }}
                            icon={
                                <Box
                                    sx={{
                                        border: "1.5px solid",
                                        borderColor: theme.palette.border.strong,
                                        width: 16,
                                        height: 16,
                                        borderRadius: "4px",
                                    }}
                                />
                            }
                            checkedIcon={
                                <CheckCircle
                                    sx={{
                                        fontSize: "1.25rem",
                                        color: theme.palette.success.main,
                                    }}
                                />
                            }
                            sx={{ p: 0.5 }}
                        />

                        <Typography
                            sx={{
                                fontSize: "0.85rem",
                                color: item.checked
                                    ? theme.palette.text.secondary
                                    : theme.palette.text.primary,
                                textDecoration: item.checked
                                    ? "line-through"
                                    : "none",
                                ml: 0.5,
                                lineHeight: 1.35,
                                minWidth: 0,
                                wordBreak: "break-word",
                            }}
                        >
                            {item.label}
                        </Typography>
                    </Box>
                ))}
            </Stack>
        </Paper>
    );
}

/** Indicador das fases numeradas; cada uma fica verde quando concluída. */
function TrajetoriaStepper({ fases }: { fases: TrajetoriaFase[] }) {
    const stepperColors = {
        greenPrimary: theme.palette.status.successSoft,
        greyLine: theme.palette.border.neutral,
        lightGreyText: theme.palette.text.hint,
    };

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
                overflowX: "auto",
                py: 1,
                mb: 3.5,
                width: "100%",
                maxWidth: 980,
                mx: "auto",
            }}
        >
            {fases.map((fase, index) => {
                const isFirst = index === 0;
                const isLast = index === fases.length - 1;
                const concluida = faseConcluida(fase);

                const leftLineColor = isFirst
                    ? "transparent"
                    : faseConcluida(fases[index - 1])
                      ? stepperColors.greenPrimary
                      : stepperColors.greyLine;

                const rightLineColor = isLast
                    ? "transparent"
                    : concluida
                      ? stepperColors.greenPrimary
                      : stepperColors.greyLine;

                return (
                    <Box
                        key={fase.id}
                        sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                        }}
                    >
                        <Box
                            sx={{
                                flex: 1,
                                height: "2px",
                                backgroundColor: leftLineColor,
                                mr: { xs: 0.25, sm: 1 },
                                transition: "background-color 0.4s ease-in-out",
                            }}
                        />

                        <Box
                            title={fase.title}
                            sx={{
                                width: { xs: 28, sm: 36 },
                                height: { xs: 28, sm: 36 },
                                minWidth: { xs: 28, sm: 36 },
                                fontSize: { xs: "0.8rem", sm: "0.875rem" },
                                borderRadius: "50%",
                                backgroundColor: concluida
                                    ? stepperColors.greenPrimary
                                    : theme.palette.surface.chip,
                                color: concluida
                                    ? theme.palette.common.white
                                    : stepperColors.lightGreyText,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 700,
                                zIndex: 1,
                                boxShadow: concluida
                                    ? `0 6px 14px ${alpha(theme.palette.status.successSoft, 0.28)}`
                                    : "none",
                                transition: "all 0.4s ease-in-out",
                            }}
                        >
                            {fase.numero}
                        </Box>

                        <Box
                            sx={{
                                flex: 1,
                                height: "2px",
                                backgroundColor: rightLineColor,
                                ml: { xs: 0.25, sm: 1 },
                                transition: "background-color 0.4s ease-in-out",
                            }}
                        />
                    </Box>
                );
            })}
        </Box>
    );
}

interface TrajetoriaProps {
    fasesList: TrajetoriaFase[];
    setFasesList: (list: TrajetoriaFase[]) => void;
}

export function Trajetoria({ fasesList, setFasesList }: TrajetoriaProps) {
    const handleToggle = (itemId: number) => {
        setFasesList(
            fasesList.map((fase) => ({
                ...fase,
                items: fase.items.map((item) =>
                    item.id === itemId
                        ? { ...item, checked: !item.checked }
                        : item,
                ),
            })),
        );
    };

    const fasesNumeradas = fasesList.filter((fase) => fase.numero !== null);

    return (
        <Box
            sx={{
                px: { xs: 2, sm: 4, md: 6.5 },
                pb: 6,
                pt: 3,
                height: "100%",
                display: "flex",
                flexDirection: "column",
            }}
        >
            {fasesNumeradas.length > 0 && (
                <TrajetoriaStepper fases={fasesNumeradas} />
            )}

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "flex-start",
                    gap: 2,
                    flexWrap: "wrap",
                    width: "100%",
                }}
            >
                {fasesList.map((fase) => (
                    <EtapaCadastroCard
                        key={fase.id ?? "sem-fase"}
                        fase={fase}
                        onToggle={handleToggle}
                    />
                ))}
            </Box>
        </Box>
    );
}
