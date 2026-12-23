"use client";

import {
    Box,
    AppBar,
    Toolbar,
    IconButton,
    Typography,
} from "@mui/material";
import { Profile } from "./Profile";
import { HeaderIconButton } from "./HeaderIconButton";
import { HeaderNotifications } from "./HeaderNotifications";
import { IconMenu2, IconSearch } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { enqueueSnackbar } from "notistack";
import { getCurrentPage } from "../sidebar/MenuItems";
import { poppins } from "@/ui/utils/fonts";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    isMobile: boolean;
    mobileOpen: boolean;
    onMenuClick: () => void;
};

// TODO: abrir a busca global quando ela existir.
const handleSearch = () =>
    enqueueSnackbar("Busca disponível em breve!", { variant: "info", autoHideDuration: 2000 });

export function Header({ isMobile, mobileOpen, onMenuClick }: Props) {
    const pathname = usePathname();
    const { loggedUser } = useAppAuthentication();
    const currentPage = getCurrentPage(pathname, loggedUser?.perfis);

    const pageTitleHeader = (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
            {currentPage && (
                <Box
                    sx={{
                        width: { xs: 32, md: 40 },
                        height: { xs: 32, md: 40 },
                        flexShrink: 0,
                        borderRadius: "12px",
                        display: "flex",
                        [theme.breakpoints.down(400)]: { display: "none" },
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                    }}
                >
                    <currentPage.icon size={isMobile ? 18 : 22} stroke={1.75} aria-hidden="true" />
                </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
                <Typography
                    noWrap
                    sx={{
                        fontSize: { xs: "clamp(0.875rem, 4.25vw, 1rem)", sm: "1.1rem", md: "1.2rem" },
                        fontWeight: 600,
                        lineHeight: 1.3,
                        color: theme.palette.text.strong,
                        fontFamily: poppins.style.fontFamily,
                    }}
                >
                    {currentPage?.headerTitle}
                </Typography>
            </Box>
        </Box>
    );

    return (
        <AppBar
            position="sticky"
            sx={{
                background: theme.palette.background.paper,
                border: `1px solid ${theme.palette.border.header}`,
                borderRadius: "20px",
                boxShadow:
                    `0 1px 2px ${alpha(theme.palette.shadow, 0.04)}, 0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,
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
                    gap: { xs: 0.5, sm: 1 },
                    padding: 0,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
                    {isMobile && (
                        <IconButton
                            onClick={(event) => {
                                event.currentTarget.focus({ preventScroll: true });
                                onMenuClick();
                            }}
                            aria-label="Abrir menu"
                            aria-controls="menu-lateral"
                            aria-expanded={mobileOpen}
                            aria-haspopup="dialog"
                            sx={{
                                width: 44,
                                height: 44,
                                color: theme.palette.text.strong,
                                "&:hover": {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                                },
                                "&.Mui-focusVisible": {
                                    outline: `2px solid ${theme.palette.primary.main}`,
                                    outlineOffset: 2,
                                },
                            }}
                        >
                            <IconMenu2 size={26} />
                        </IconButton>
                    )}
                    {!isMobile && pageTitleHeader}
                </Box>
                {isMobile && pageTitleHeader}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        flexShrink: 0,
                    }}
                >
                    <HeaderNotifications />
                    <Box
                        role="separator"
                        aria-orientation="vertical"
                        sx={{
                            width: "1px",
                            height: { xs: 36, sm: 40 },
                            mx: { xs: 0.75, sm: 2.5 },
                            backgroundColor: theme.palette.border.header,
                            flexShrink: 0,
                        }}
                    />
                    <Profile />
                </Box>
            </Toolbar>
        </AppBar>
    );
}
