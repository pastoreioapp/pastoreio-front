"use client";

import { useState, type MouseEvent } from "react";
import {
    Box,
    Menu,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { IconBell } from "@tabler/icons-react";
import { HeaderIconButton } from "./HeaderIconButton";
import { poppins } from "@/ui/utils/fonts";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export function HeaderNotifications() {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const isOpen = Boolean(anchorEl);

    const handleOpen = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <Box>
            <HeaderIconButton
                ativo={isOpen}
                aria-label="Notificações"
                aria-controls="notifications-menu"
                aria-haspopup="true"
                aria-expanded={isOpen}
                onClick={handleOpen}
            >
                <IconBell size={isMobile ? 20 : 22} stroke={1.75} aria-hidden="true" />
            </HeaderIconButton>

            <Menu
                id="notifications-menu"
                anchorEl={anchorEl}
                open={isOpen}
                onClose={handleClose}
                keepMounted
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                sx={{
                    "& .MuiMenu-paper": {
                        width: { xs: 300, sm: 340 },
                        mt: 1,
                        borderRadius: "16px",
                        border: `1px solid ${theme.palette.border.header}`,
                        boxShadow: `0 12px 32px ${alpha(theme.palette.shadow, 0.12)}`,
                        overflow: "hidden",
                        maxWidth: "calc(100vw - 24px)",
                    },
                }}
            >
                <Box
                    sx={{
                        px: 2,
                        py: 1.5,
                        borderBottom: `1px solid ${theme.palette.border.header}`,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.06)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
                    }}
                >
                    <Typography
                        component="h2"
                        sx={{
                            fontFamily: poppins.style.fontFamily,
                            fontSize: "1rem",
                            fontWeight: 600,
                            color: theme.palette.text.strong,
                        }}
                    >
                        Notificações
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{ color: theme.palette.text.subtle, mt: 0.25, fontSize: "0.8rem" }}
                    >
                        Você está em dia
                    </Typography>
                </Box>

                <Box sx={{ p: 2 }}>
                    <Box
                        sx={{
                            py: 3,
                            px: 2,
                            borderRadius: "12px",
                            border: `2px dashed ${theme.palette.border.dashed}`,
                            backgroundColor: theme.palette.surface.subtle,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            textAlign: "center",
                            gap: 1,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.text.secondary,
                            }}
                        >
                            <IconBell size={26} stroke={1.5} />
                        </Box>
                        <Typography
                            sx={{
                                fontFamily: poppins.style.fontFamily,
                                fontWeight: 600,
                                fontSize: "0.9rem",
                                color: theme.palette.text.strong,
                            }}
                        >
                            Nenhuma notificação
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{ color: theme.palette.text.subtle, maxWidth: 240, lineHeight: 1.5 }}
                        >
                            Quando houver novidades para você, elas aparecerão aqui.
                        </Typography>
                    </Box>
                </Box>
            </Menu>
        </Box>
    );
}