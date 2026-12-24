"use client";

import { useState } from "react";
import { Box, Grid, IconButton, Tooltip, Typography, type SxProps, type Theme } from "@mui/material";
import { IconArrowLeft, IconPencil, IconUserMinus, IconUserSearch } from "@tabler/icons-react";
import type { MembroDaCelulaListItemDto } from "@/modules/celulas/application/dtos";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { InformacaoHeader } from "./informacoesHeader";
import { InformacoesGroup } from "./informacoesGroup";
import { EtapasTabs } from "./etapasTabs";
import { ModalConfirmarDesvinculo } from "./ModalConfirmarDesvinculo";
import { enqueueSnackbar } from "notistack";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const MensagemNenhumMembroSelecionado = () => (
    <Box
        sx={{
            border: `2px dashed ${theme.palette.border.dashed}`,
            width: "100%",
            height: "100%",
            borderRadius: 3,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
        }}
    >
        <IconUserSearch size={48} stroke={1.5} color={theme.palette.text.secondary} />
        <Typography sx={{ color: "text.secondary", fontSize: "16px" }}>
            Selecione um membro para visualizar suas informações
        </Typography>
    </Box>
);

const FUNCOES_DESVINCULAVEIS = [
    PapelCelula.MEMBRO,
    PapelCelula.VISITANTE,
] as const;

export function Informacao({
    data,
    onBack,
    onDesvincular,
    desvincularMembro,
    podeDesvincular: podeDesvincularProp,
    onEditar,
    refreshKey = 0,
    sx,
}: {
    data: MembroDaCelulaListItemDto | null;
    onBack?: () => void;
    onDesvincular?: () => void;
    desvincularMembro?: (vinculoId: number) => Promise<void>;
    podeDesvincular?: boolean;
    onEditar?: () => void;
    refreshKey?: number;
    sx?: SxProps<Theme>;
}) {
    const [modalAberto, setModalAberto] = useState(false);
    const [desvinculando, setDesvinculando] = useState(false);

    if (!data) return <MensagemNenhumMembroSelecionado />;

    const grupos = [
        {
            titulo: "Dados Pessoais",
            campos: [
                { label: "Telefone", valor: data.telefone },
                { label: "Email", valor: data.email },
                { label: "Nascimento", valor: data.dataNascimento ? formatarDataCompleta(data.dataNascimento) : null },
                { label: "Endereço", valor: data.endereco },
            ],
        },
        {
            titulo: "Dados Familiares",
            campos: [
                { label: "Estado Civil", valor: data.estadoCivil },
                { label: "Cônjuge", valor: data.conjuge },
                { label: "Filhos", valor: data.filhos },
            ],
        },
        {
            titulo: "Dados Ministeriais",
            campos: [
                { label: "Discípulo de", valor: data.discipulador },
                { label: "Discipulando", valor: data.discipulando },
                { label: "Ministério", valor: data.ministerio },
            ],
        },
    ];

    const handleEditar = () => {
        if (onEditar) {
            onEditar();
            return;
        }
        enqueueSnackbar("Funcionalidade disponível em breve!", { variant: "info", autoHideDuration: 2000 });
    };

    const podeDesvincular =
        Boolean(desvincularMembro) &&
        (podeDesvincularProp ??
            (!!data.funcao &&
                (FUNCOES_DESVINCULAVEIS as readonly PapelCelula[]).includes(
                    data.funcao,
                )));

    async function handleConfirmarDesvinculo() {
        if (!data || !desvincularMembro) return;
        try {
            setDesvinculando(true);
            await desvincularMembro(data.vinculoId);
            setModalAberto(false);
            enqueueSnackbar("Membro desvinculado com sucesso!", { variant: "success", autoHideDuration: 2000 });
            onDesvincular?.();
        } catch (error: unknown) {
            enqueueSnackbar(
                error instanceof Error ? error.message : "Erro ao desvincular membro",
                { variant: "error", autoHideDuration: 3000 },
            );
        } finally {
            setDesvinculando(false);
        }
    }

    return (
        <Box
            sx={{
                borderRadius: 3,
                overflow: "hidden",
                boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.07)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.04)}`,
                bgcolor: theme.palette.background.paper,
                width: "100%",
                height: "100%",
                ...sx,
            }}
        >
            <Box
                sx={{
                    height: { xs: 80, md: 100 },
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
                    position: "relative",
                }}
            >
                {onBack && (
                    <Box
                        sx={{
                            position: "absolute",
                            top: 12,
                            left: 12,
                            display: "flex",
                            alignItems: "center",
                        }}
                    >
                        <IconButton
                            onClick={onBack}
                            sx={{
                                color: theme.palette.common.white,
                                "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
                            }}
                        >
                            <IconArrowLeft size={22} />
                        </IconButton>
                        <Typography
                            sx={{
                                fontSize: "0.9rem",
                                fontWeight: 600,
                                color: alpha(theme.palette.common.white, 0.9),
                                cursor: "pointer",
                            }}
                            onClick={onBack}
                        >
                            Voltar
                        </Typography>
                    </Box>
                )}
                <Box
                    sx={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        display: "flex",
                        gap: 0.5,
                    }}
                >
                    {podeDesvincular && (
                        <Tooltip title="Desvincular da célula">
                            <IconButton
                                onClick={() => setModalAberto(true)}
                                sx={{
                                    color: theme.palette.common.white,
                                    "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
                                }}
                            >
                                <IconUserMinus size={20} />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Tooltip title="Editar">
                        <IconButton
                            onClick={handleEditar}
                            sx={{
                                color: theme.palette.common.white,
                                "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
                            }}
                        >
                            <IconPencil size={20} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            <Box sx={{ px: { xs: 3, md: 5 }, pb: { xs: 3, md: 5 } }}>
                <Box sx={{ mb: 3 }}>
                    <InformacaoHeader
                        nome={data.nome}
                        funcao={data.funcao}
                        avatarUrl={data.avatarUrl}
                    />
                </Box>

                <Grid container spacing={2} sx={{ mb: 1 }}>
                    {grupos.map((grupo) => (
                        <Grid item xs={12} md={4} key={grupo.titulo}>
                            <InformacoesGroup
                                titulo={grupo.titulo}
                                campos={grupo.campos}
                            />
                        </Grid>
                    ))}
                </Grid>

                <EtapasTabs key={`${data.id}-${refreshKey}`} membroId={data.id} />
            </Box>

            <ModalConfirmarDesvinculo
                open={modalAberto}
                nomeDoMembro={data.nome ?? "este membro"}
                loading={desvinculando}
                onClose={() => setModalAberto(false)}
                onConfirm={handleConfirmarDesvinculo}
            />
        </Box>
    );
}
