"use client";

import {
    Box,
    AppBar,
    Toolbar,
    IconButton,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { Profile } from "./Profile";
import { IconMenu2 } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { getAccessibleMenuItemByPath } from "../sidebar/MenuItems";
import { poppins } from "@/ui/utils/fonts";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";

interface HeaderProps {
    onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
    const pathname = usePathname();
    const { loggedUser } = useAppAuthentication();
    const currentItem = getAccessibleMenuItemByPath(pathname, loggedUser?.perfis);
    const pageTitle = currentItem ? currentItem.title : "Central da Célula";
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const pageTitleHeader = (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
            {currentItem && (
                <Box
                    sx={{
                        width: { xs: 32, md: 40 },
                        height: { xs: 32, md: 40 },
                        flexShrink: 0,
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "rgba(94, 121, 179, 0.1)",
                        color: "#5E79B3",
                    }}
                >
                    <currentItem.icon size={isMobile ? 18 : 22} stroke={1.75} />
                </Box>
            )}
            <Typography
                component="h1"
                noWrap
                sx={{
                    fontSize: { xs: "1rem", sm: "1.15rem", md: "1.3rem" },
                    fontWeight: 600,
                    color: "#1B212D",
                    fontFamily: poppins.style.fontFamily,
                }}
            >
                {pageTitle}
            </Typography>
        </Box>
    );

    return (
        <AppBar
            position="sticky"
            sx={{
                background: "#FFFFFF",
                border: "1px solid #E9EDF5",
                borderRadius: "20px",
                boxShadow:
                    "0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(94, 121, 179, 0.08)",
                px: { xs: 1, sm: 2, md: 3 },
                py: { xs: 1, md: 1.5 },
                margin: 0,
            }}
        >
            <Toolbar
                disableGutters
                sx={{
                    width: "100%",
                    minHeight: "unset",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    padding: 0,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
                    {isMobile && (
                        <IconButton
                            onClick={onMenuClick}
                            aria-label="Abrir menu"
                            sx={{
                                padding: { xs: "6px", sm: "8px" },
                                color: "#1B212D",
                                "&:hover": {
                                    backgroundColor: "rgba(94, 121, 179, 0.08)",
                                },
                            }}
                        >
                            <IconMenu2 size={26} />
                        </IconButton>
                    )}
                    {!isMobile && pageTitleHeader}
                </Box>
                {isMobile && pageTitleHeader}
                {/* TODO: botão de notificações desabilitado pois ainda não temos notificações */}
                <Profile />
            </Toolbar>
        </AppBar>
    );
}
