"use client";

import { useState, MouseEvent } from "react";
import { poppins } from "@/ui/utils/fonts";
import { getInitials } from "@/ui/utils/getInitials";
import {
    Avatar,
    Box,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Divider,
    Typography,
    Switch,
    Badge,
    Button,
    Snackbar,
    Alert as MuiAlert,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    IconBrightnessUp,
    IconSettings,
    IconUser,
    IconHeadphones,
    IconChevronDown,
    IconLogout2,
} from "@tabler/icons-react";
import UserProfileDialog from "./UserProfileDialog";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { getPerfilLabel } from "@/ui/utils/getPerfilLabel";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

const onlineBadgeStyle = {
    "& .MuiBadge-badge": {
        backgroundColor: theme.palette.status.online,
        color: theme.palette.status.online,
        boxShadow: `0 0 0 2px ${theme.palette.common.white}`,
        "&::after": {
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            animation: "ripple 1.2s infinite ease-in-out",
            border: "1px solid currentColor",
            content: '""',
        },
    },
    "@keyframes ripple": {
        "0%": {
            transform: "scale(.8)",
            opacity: 1,
        },
        "100%": {
            transform: "scale(2.4)",
            opacity: 0,
        },
    },
};

interface ProfileProps {
    onMenuItemClick?: (item: string) => void;
}

export function Profile({ onMenuItemClick }: ProfileProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [activeItem, setActiveItem] = useState<string | null>(null);
    const [openProfileDialog, setOpenProfileDialog] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const { runLogout, loggedUser } = useAppAuthentication();
    const usuario = loggedUser?.id ? loggedUser : null;

    const avatarUrl = usuario?.avatarUrl || null;

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const handleClick = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleItemClick = async (item: string) => {
        if (item === "Sair") {
            handleClose();
            setLoggingOut(true);

            try {
                await runLogout();
            } catch {
                setToastOpen(true);
            } finally {
                setLoggingOut(false);
            }
        } else if (item === "Perfil") {
            setOpenProfileDialog(true);
            handleClose();
        } else {
            setActiveItem(item);
            if (onMenuItemClick) onMenuItemClick(item);
            handleClose();
        }
    };

    const isOpen = Boolean(anchorEl);

    const menuItemStyles = {
        py: 1,
        borderRadius: "8px",
        "&.Mui-selected, &:hover": {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            "& .MuiListItemIcon-root, & .MuiTypography-root": {
                color: theme.palette.primary.dark,
                fontWeight: 500,
            },
        },
        "& .MuiListItemIcon-root": {
            minWidth: "40px",
            color: theme.palette.text.menu,
        },
        "& .MuiTypography-root": {
            color: theme.palette.text.menu,
            fontWeight: 500,
        },
    };

    const primeiroSobrenome = usuario?.sobrenome?.split(" ")[0] || "";
    const nomeCompleto = usuario ? `${usuario.nome || ""} ${primeiroSobrenome}`.trim() : "";
    const perfilLabel = usuario ? getPerfilLabel(usuario.perfis) : "";

    return (
        <Box>
            <Button
                aria-controls="profile-menu"
                aria-haspopup="true"
                onClick={handleClick}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    textTransform: "none",
                    padding: isMobile ? "4px" : "6px 10px 6px 6px",
                    borderRadius: "14px",
                    backgroundColor: isOpen ? alpha(theme.palette.primary.main, 0.08) : "transparent",
                    color: theme.palette.text.strong,
                    minWidth: "auto",
                    "&:hover": {
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    },
                }}
            >
                <Avatar
                    src={avatarUrl || undefined}
                    sx={{
                        width: { xs: 32, sm: 36, md: 40 },
                        height: { xs: 32, sm: 36, md: 40 },
                        bgcolor: theme.palette.primary.main,
                        fontSize: { xs: "12px", sm: "13px", md: "14px" },
                        fontWeight: "600",
                        color: theme.palette.common.white,
                        boxShadow: `0 0 0 2px ${theme.palette.common.white}, 0 0 0 3px ${theme.palette.border.brandSoft}`,
                    }}
                >
                    {!avatarUrl &&
                        (usuario
                            ? getInitials(usuario.nome, usuario.sobrenome)
                            : "")}
                </Avatar>
                {!isMobile && (
                    <>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                textAlign: "left",
                                maxWidth: 180,
                                minWidth: 0,
                            }}
                        >
                            <Typography
                                noWrap
                                sx={{
                                    maxWidth: "100%",
                                    fontFamily: poppins.style.fontFamily,
                                    fontSize: "0.9rem",
                                    fontWeight: 600,
                                    lineHeight: 1.3,
                                    color: theme.palette.text.strong,
                                }}
                            >
                                {nomeCompleto}
                            </Typography>
                            {perfilLabel && (
                                <Typography
                                    noWrap
                                    sx={{
                                        maxWidth: "100%",
                                        fontSize: "0.75rem",
                                        lineHeight: 1.3,
                                        color: theme.palette.text.subtle,
                                    }}
                                >
                                    {perfilLabel}
                                </Typography>
                            )}
                        </Box>
                        <IconChevronDown
                            size={18}
                            color={theme.palette.text.subtle}
                            style={{
                                transition: "transform 0.2s ease-in-out",
                                transform: isOpen
                                    ? "rotate(180deg)"
                                    : "rotate(0deg)",
                            }}
                        />
                    </>
                )}
            </Button>

            <Menu
                id="profile-menu"
                anchorEl={anchorEl}
                keepMounted
                open={isOpen}
                onClose={handleClose}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                sx={{
                    "& .MuiMenu-paper": {
                        width: "260px",
                        mt: 1,
                        borderRadius: "16px",
                        border: `1px solid ${theme.palette.border.header}`,
                        boxShadow: `0 12px 32px ${alpha(theme.palette.shadow, 0.12)}`,
                        padding: 1,
                    },
                }}
            >
                <Box
                    sx={{
                        padding: "12px 8px",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <Badge
                        overlap="circular"
                        anchorOrigin={{
                            vertical: "bottom",
                            horizontal: "right",
                        }}
                        variant="dot"
                        sx={onlineBadgeStyle}
                    >
                        <Avatar
                            src={avatarUrl || undefined}
                            sx={{
                                bgcolor: theme.palette.primary.main,
                                width: 48,
                                height: 48,
                                fontSize: "16px",
                                fontWeight: "600",
                                color: theme.palette.common.white,
                            }}
                        >
                            {!avatarUrl &&
                                (usuario
                                    ? getInitials(
                                          usuario.nome,
                                          usuario.sobrenome,
                                      )
                                    : "")}
                        </Avatar>
                    </Badge>
                    <Box ml={2} sx={{ overflow: "hidden" }}>
                        <Typography
                            variant="h6"
                            component="h2"
                            fontWeight="600"
                            sx={{
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                            }}
                        >
                            {nomeCompleto}
                        </Typography>
                        <Typography
                            variant="body2"
                            color={theme.palette.text.muted}
                            title={usuario ? usuario.email : ""}
                            sx={{
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "block",
                            }}
                        >
                            {usuario
                                ? usuario.email
                                : "usuário não autenticado"}
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ my: 1 }} />

                <MenuItem
                    selected={activeItem === "Perfil"}
                    onClick={() => handleItemClick("Perfil")}
                    sx={menuItemStyles}
                >
                    <ListItemIcon>
                        <IconUser size={20} />
                    </ListItemIcon>
                    <ListItemText primary="Perfil" />
                </MenuItem>

                <MenuItem
                    disabled={true}
                    selected={activeItem === "Ajustes"}
                    onClick={() => handleItemClick("Ajustes")}
                    sx={menuItemStyles}
                >
                    <ListItemIcon>
                        <IconSettings size={20} />
                    </ListItemIcon>
                    <ListItemText primary="Ajustes" />
                </MenuItem>

                <Divider sx={{ my: 1 }} />

                <MenuItem
                    disabled={true}
                    sx={{
                        ...menuItemStyles,
                        justifyContent: "space-between",
                        "&:hover": {
                            backgroundColor: "transparent",
                        },
                    }}
                >
                    <Box display="flex" alignItems="center">
                        <ListItemIcon>
                            <IconBrightnessUp size={20} />
                        </ListItemIcon>
                        <ListItemText primary="Tema" />
                    </Box>
                    <Switch
                        defaultChecked
                        onClick={(e) => e.stopPropagation()}
                    />
                </MenuItem>

                <MenuItem
                    disabled={true}
                    selected={activeItem === "Suporte"}
                    onClick={() => handleItemClick("Suporte")}
                    sx={menuItemStyles}
                >
                    <ListItemIcon>
                        <IconHeadphones size={20} />
                    </ListItemIcon>
                    <ListItemText primary="Suporte" />
                </MenuItem>

                <Divider sx={{ my: 1 }} />

                <MenuItem
                    disabled={loggingOut}
                    onClick={() => handleItemClick("Sair")}
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 1,
                        borderRadius: "8px",
                        "&:hover": {
                            backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        },
                        "& .MuiListItemIcon-root": {
                            justifyContent: "center",
                            minWidth: "auto",
                            paddingRight: 1,
                            color: theme.palette.primary.dark,
                        },
                        "& .MuiListItemText-root": {
                            flex: "none",
                        },
                        "& .MuiTypography-root": {
                            color: theme.palette.primary.dark,
                            fontWeight: 600,
                        },
                    }}
                >
                    <ListItemIcon>
                        <IconLogout2 size={20} />
                    </ListItemIcon>
                    <ListItemText primary="Sair" />
                </MenuItem>

                {usuario && (
                    <UserProfileDialog
                        open={openProfileDialog}
                        onClose={() => setOpenProfileDialog(false)}
                        user={usuario}
                    />
                )}
            </Menu>

            <Snackbar
                open={toastOpen}
                autoHideDuration={3000}
                onClose={() => setToastOpen(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <MuiAlert severity="error" sx={{ width: "100%" }}>
                    Nao foi possivel finalizar o logout. Tente novamente.
                </MuiAlert>
            </Snackbar>
        </Box>
    );
}
