"use client";

import { useId, useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Typography,
} from "@mui/material";
import {
    IconAlertCircle,
    IconAlertTriangle,
    IconCheck,
    IconChevronDown,
    IconClockPause,
    IconId,
    IconMessageCircle,
    IconNotebook,
    IconUser,
} from "@tabler/icons-react";
import type { ReactElement } from "react";
import { BRAND, BRAND_HOVER, DANGER, WARNING, FOCUS_OUTLINE } from "../lib/tokens";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export type Severidade = "critico" | "alerta" | "observacao";

export type MembroAtencao = {
    id: string;
    nome: string;
    avatarUrl?: string;
    severidade: Severidade;
    motivos: string[];
    diasSemContato: number;
};

type Props = {
    membro: MembroAtencao;
    index: number;
    onVerFicha?: (id: string) => void;
    onEnviarMensagem?: (id: string) => void;
    onRegistrarPastoreio?: (id: string) => void;
    onMarcarAcompanhado?: (id: string) => void;
    onAdiar?: (id: string) => void;
};

const SEVERIDADE_COR: Record<Severidade, string> = {
    critico: DANGER,
    alerta: WARNING,
    observacao: BRAND,
};

const SEVERIDADE_LABEL: Record<Severidade, string> = {
    critico: "Crítico",
    alerta: "Alerta",
    observacao: "Observação",
};

const SEVERIDADE_ICONE: Record<Severidade, ReactElement> = {
    critico: <IconAlertTriangle size={12} />,
    alerta: <IconAlertCircle size={12} />,
    observacao: <IconAlertCircle size={12} />,
};

const STAGGER_DELAY_MS = 50;

const ACAO_PRINCIPAL_SX = {
    py: 1,
    "& .MuiListItemIcon-root": { color: BRAND },
    "& .MuiListItemText-primary": {
        fontSize: "0.95rem",
        fontWeight: 600,
        color: theme.palette.text.title,
    },
    "&:hover, &.Mui-focusVisible": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
};

const ACAO_SECUNDARIA_SX = {
    "& .MuiListItemIcon-root": { color: "text.secondary" },
    "& .MuiListItemText-primary": {
        fontSize: "0.85rem",
        color: "text.secondary",
    },
};

export function MembroAtencaoItem({
    membro,
    index,
    onVerFicha,
    onEnviarMensagem,
    onRegistrarPastoreio,
    onMarcarAcompanhado,
    onAdiar,
}: Props) {
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const baseId = useId();
    const botaoId = `${baseId}-acoes-botao`;
    const menuId = `${baseId}-acoes-menu`;
    const menuAberto = Boolean(menuAnchor);
    const corSeveridade = SEVERIDADE_COR[membro.severidade];

    const acionar = (acao?: (id: string) => void) => () => {
        setMenuAnchor(null);
        acao?.(membro.id);
    };

    const iniciais = membro.nome
        .split(" ")
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase())
        .join("");

    return (
        <Box
            component="li"
            sx={{
                display: "flex",
                gap: 2,
                p: { xs: 2, md: 2.5 },
                borderRadius: 2.5,
                border: `1px solid ${theme.palette.border.main}`,
                bgcolor: alpha(theme.palette.surface.lavender, 0.3),
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "stretch" },
                flexShrink: 0,
                position: "relative",
                overflow: "hidden",
                listStyle: "none",
                animation: `fadeInUp 400ms ease-out ${index * STAGGER_DELAY_MS}ms both`,
                "@keyframes fadeInUp": {
                    from: { opacity: 0, transform: "translateY(8px)" },
                    to: { opacity: 1, transform: "translateY(0)" },
                },
                "&::before": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 4,
                    bgcolor: corSeveridade,
                    borderRadius: "4px 0 0 4px",
                },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: { xs: "center", sm: "flex-start" },
                    gap: 1.5,
                    flex: 1,
                    minWidth: 0,
                }}
            >
                <Avatar
                    src={membro.avatarUrl}
                    sx={{
                        width: 48,
                        height: 48,
                        bgcolor: BRAND,
                        color: theme.palette.common.white,
                        fontWeight: 600,
                        fontSize: "1rem",
                        flexShrink: 0,
                    }}
                >
                    {iniciais || <IconUser size={22} />}
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Typography
                            component="span"
                            sx={{
                                fontSize: "1.05rem",
                                fontWeight: 700,
                                color: theme.palette.text.title,
                            }}
                        >
                            {membro.nome}
                        </Typography>
                        <Chip
                            icon={SEVERIDADE_ICONE[membro.severidade]}
                            label={SEVERIDADE_LABEL[membro.severidade]}
                            size="small"
                            sx={{
                                height: 24,
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                letterSpacing: "0.02em",
                                bgcolor: `${corSeveridade}14`,
                                color: corSeveridade,
                                borderRadius: 1,
                                "& .MuiChip-icon": { color: corSeveridade, ml: 0.5 },
                                "& .MuiChip-label": { px: 0.75 },
                            }}
                        />
                    </Box>
                    <Box
                        component="ul"
                        sx={{
                            m: 0,
                            pl: 2,
                            color: theme.palette.text.soft,
                            fontSize: "0.8rem",
                            lineHeight: 1.6,
                        }}
                    >
                        {membro.motivos.map((motivo, i) => (
                            <Typography
                                key={i}
                                component="li"
                                sx={{ fontSize: "0.9rem", color: theme.palette.text.titleSoft }}
                            >
                                {motivo}
                            </Typography>
                        ))}
                    </Box>
                </Box>
            </Box>

            <Button
                id={botaoId}
                variant="contained"
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                endIcon={<IconChevronDown size={18} />}
                aria-label={`Ações para ${membro.nome}`}
                aria-haspopup="menu"
                aria-controls={menuAberto ? menuId : undefined}
                aria-expanded={menuAberto ? "true" : undefined}
                sx={{
                    textTransform: "none",
                    bgcolor: BRAND,
                    color: theme.palette.common.white,
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    px: 2,
                    py: 0.75,
                    borderRadius: 2,
                    boxShadow: "none",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    alignSelf: { xs: "stretch", sm: "center" },
                    "&:hover": { bgcolor: BRAND_HOVER, boxShadow: "none" },
                    ...FOCUS_OUTLINE,
                }}
            >
                Ações
            </Button>
            <Menu
                id={menuId}
                anchorEl={menuAnchor}
                open={menuAberto}
                onClose={() => setMenuAnchor(null)}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                MenuListProps={{ "aria-labelledby": botaoId }}
                slotProps={{
                    paper: {
                        sx: { borderRadius: 2, minWidth: 220, mt: 0.5 },
                    },
                }}
            >
                <MenuItem onClick={acionar(onEnviarMensagem)} sx={ACAO_PRINCIPAL_SX}>
                    <ListItemIcon><IconMessageCircle size={20} /></ListItemIcon>
                    <ListItemText>Enviar mensagem</ListItemText>
                </MenuItem>
                <MenuItem onClick={acionar(onRegistrarPastoreio)} sx={ACAO_PRINCIPAL_SX}>
                    <ListItemIcon><IconNotebook size={20} /></ListItemIcon>
                    <ListItemText>Registrar pastoreio</ListItemText>
                </MenuItem>
                <MenuItem onClick={acionar(onVerFicha)} sx={ACAO_PRINCIPAL_SX}>
                    <ListItemIcon><IconId size={20} /></ListItemIcon>
                    <ListItemText>Ver ficha</ListItemText>
                </MenuItem>
                <Divider sx={{ my: 0.5 }} />
                <MenuItem onClick={acionar(onMarcarAcompanhado)} sx={ACAO_SECUNDARIA_SX}>
                    <ListItemIcon><IconCheck size={18} /></ListItemIcon>
                    <ListItemText>Marcar como acompanhado</ListItemText>
                </MenuItem>
                <MenuItem onClick={acionar(onAdiar)} sx={ACAO_SECUNDARIA_SX}>
                    <ListItemIcon><IconClockPause size={18} /></ListItemIcon>
                    <ListItemText>Adiar 7 dias</ListItemText>
                </MenuItem>
            </Menu>
        </Box>
    );
}

export function MembroAtencaoEmpty() {
    return (
        <Box
            sx={{
                border: `2px dashed ${theme.palette.border.dashed}`,
                borderRadius: 3,
                py: 5,
                px: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 1.5,
                textAlign: "center",
            }}
        >
            <IconAlertTriangle size={40} stroke={1.5} color={theme.palette.text.secondary} />
            <Typography sx={{ color: "text.secondary", fontSize: "0.95rem" }}>
                Não há membros destacados para atenção neste momento.
           
            </Typography>
        </Box>
    );
}
