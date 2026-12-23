"use client";

import {
    Box,
    Drawer,
    IconButton,
    Paper,
    Tooltip,
    Typography,
    useMediaQuery,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
    IconLayoutSidebarLeftCollapse,
    IconLayoutSidebarLeftExpand,
    IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/ui/components/ui/Logo";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { useSidebarPreference } from "@/ui/hooks/useSidebarPreference";
import { poppins } from "@/ui/utils/fonts";
import { theme } from "@/ui/utils/theme";
import { getAccessibleMenuSections } from "./MenuItems";
import { PaisagemSidebar } from "./PaisagemSidebar";
import { SidebarNavigation } from "./SidebarNavigation";

type Props = {
    isMobile: boolean;
    mobileOpen: boolean;
    onClose: () => void;
};

const SIDEBAR_WIDTH = 264;
const COLLAPSED_WIDTH = 80;
// Altura interna do Header no desktop: 90px menos as bordas de 1px (em cima e embaixo).
// Se o padding do Header mudar, ajuste aqui para manter os dois alinhados.
const HEADER_HEIGHT = 88;
const SHORT_SCREEN = "@media (max-height: 680px)";
// Abaixo desta altura o versículo não cabe junto com os links sem criar rolagem.
const VERSE_HIDDEN = "@media (max-height: 740px)";

const panelStyle = {
    overflow: "hidden",
    // Mantém a paisagem (zIndex -1) dentro do painel.
    isolation: "isolate",
    color: theme.palette.common.white,
    backgroundColor: theme.palette.accent.blueDeep,
    boxShadow: `0 1px 2px ${alpha(theme.palette.shadow, 0.04)}, 0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,
    "& :focus-visible, & .Mui-focusVisible": {
        outline: `2px solid ${theme.palette.common.white}`,
        outlineOffset: -2,
    },
};

function SidebarHeader({ collapsed, canGoHome, onToggle, onClose }: {
    collapsed: boolean;
    canGoHome: boolean;
    onToggle: () => void;
    onClose?: () => void;
}) {
    const label = onClose ? "Fechar menu" : collapsed ? "Expandir menu" : "Recolher menu";
    const Icon = onClose ? IconX : collapsed ? IconLayoutSidebarLeftExpand : IconLayoutSidebarLeftCollapse;
    const logo = <Logo variant="white" iconOnly={collapsed} />;

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: collapsed ? "column" : "row",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
                minHeight: { xs: 88, md: HEADER_HEIGHT },
                pl: collapsed ? 1 : 3,
                pr: collapsed ? 1 : 2,
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                    height: { xs: 64, md: HEADER_HEIGHT },
                }}
            >
                {canGoHome ? (
                    <Box
                        component={Link}
                        href="/dashboard"
                        onClick={onClose}
                        aria-label="pastore.io: ir para a visão geral"
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: 44,
                            minHeight: 44,
                            borderRadius: 2,
                            textDecoration: "none",
                        }}
                    >
                        {logo}
                    </Box>
                ) : logo}
            </Box>
            <Tooltip title={onClose ? "" : label} placement="right">
                <IconButton
                    onClick={onClose ?? onToggle}
                    aria-label={label}
                    aria-controls={onClose ? undefined : "navegacao-principal"}
                    aria-expanded={onClose ? undefined : !collapsed}
                    sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 3,
                        color: alpha(theme.palette.common.white, 0.8),
                        "&:hover": {
                            backgroundColor: alpha(theme.palette.common.white, 0.1),
                            color: theme.palette.common.white,
                        },
                    }}
                >
                    <Icon size={22} stroke={1.75} aria-hidden="true" />
                </IconButton>
            </Tooltip>
        </Box>
    );
}


const VersiculoCard = () => (
    <Box sx={{ mt: "auto", px: 1, pt: 1, [VERSE_HIDDEN]: { display: "none" } }}>
        <Box
            sx={{
                position: "relative",
                overflow: "visible",
                borderRadius: "16px",
                border: `1px solid ${alpha(theme.palette.common.white, 0.25)}`,
                backgroundColor: alpha(theme.palette.accent.blueDeep, 0.85),
                p: 2,
                pr: 8,
                pb: 2.5,
                minHeight: 148,
            }}
        >
            <Typography
                sx={{
                    fontSize: "0.78rem",
                    lineHeight: 1.5,
                    fontWeight: 500,
                    color: alpha(theme.palette.common.white, 0.92),
                }}
            >
                “Procure conhecer o estado das tuas ovelhas e cuide dos seus rebanhos.”
            </Typography>
            <Typography
                sx={{
                    mt: 1,
                    fontFamily: poppins.style.fontFamily,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: theme.palette.common.white,
                }}
            >
                Provérbios 27:23
            </Typography>
            <Box
                sx={{
                    position: "absolute",
                    right: -32,
                    bottom: 0,
                    width: 120,
                    height: 120,
                    pointerEvents: "none",
                }}
            >
                <Image
                    src="/images/icons/ovelha-mascote.svg"
                    alt=""
                    width={120}
                    height={120}
                />
            </Box>
        </Box>
    </Box>
);

export function Sidebar({ isMobile, mobileOpen, onClose }: Props) {
    const { loggedUser } = useAppAuthentication();
    const sections = getAccessibleMenuSections(loggedUser?.perfis);
    const canGoHome = sections.some(({ items }) => items.some(({ href }) => href === "/dashboard"));
    const preference = useSidebarPreference(loggedUser?.id);
    const collapsed = !isMobile && preference.collapsed;
    const onNavigate = isMobile ? onClose : undefined;
    const duration = useMediaQuery("(prefers-reduced-motion: reduce)") ? 0 : 200;

    const content = (
        <>
            <PaisagemSidebar collapsed={collapsed} duration={duration} />
            <SidebarHeader
                collapsed={collapsed}
                canGoHome={canGoHome}
                onToggle={preference.toggleCollapsed}
                onClose={onNavigate}
            />
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    overflowX: "hidden",
                    overscrollBehavior: "contain",
                    px: collapsed ? 1.5 : 2,
                    pt: 1,
                    pb: 2,
                    gap: 2.5,
                    [SHORT_SCREEN]: { pb: 1, gap: 1.5 },
                    "&::-webkit-scrollbar": { width: "6px" },
                    "&::-webkit-scrollbar-thumb": {
                        backgroundColor: alpha(theme.palette.common.white, 0.3),
                        borderRadius: 3,
                    },
                }}
            >
                <SidebarNavigation sections={sections} collapsed={collapsed} onNavigate={onNavigate} />
                {!collapsed && <VersiculoCard />}
            </Box>
        </>
    );

    if (isMobile) {
        return (
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                transitionDuration={duration}
                ModalProps={{ keepMounted: true }}
                PaperProps={{
                    id: "menu-lateral",
                    role: "dialog",
                    "aria-modal": true,
                    "aria-label": "Menu principal",
                    sx: { ...panelStyle, width: SIDEBAR_WIDTH, maxWidth: "100%" },
                }}
            >
                {content}
            </Drawer>
        );
    }

    return (
        <Paper
            component="aside"
            elevation={0}
            sx={{
                ...panelStyle,
                display: { xs: "none", md: "flex" },
                flexDirection: "column",
                flexShrink: 0,
                alignSelf: "flex-start",
                position: "sticky",
                top: "var(--shell-gap)",
                height: "calc(100dvh - 2 * var(--shell-gap))",
                width: collapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH,
                transition: theme.transitions.create("width", { duration }),
                borderRadius: 6,
            }}
        >
            {content}
        </Paper>
    );
}
