"use client";

import {
    Box,
    Drawer,
    List,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    IconButton,
    Typography,
} from "@mui/material";
import { IconX } from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import { MenuItemType, getAccessibleMenuSections } from "./MenuItems";
import { usePathname } from "next/navigation";
import { poppins } from "@/ui/utils/fonts";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";

interface SidebarProps {
    mobileOpen: boolean;
    onDrawerToggle: () => void;
}

const SIDEBAR_WIDTH = 264;
const CONTENT_PADDING_X = 2;

const BRAND = "#5E79B3";
const BRAND_DARK = "#4A6499";
const TEXT_MUTED = "#5B6478";
const TEXT_SUBTLE = "#98A2B3";
const BORDER = "#E9EDF5";

const PAPER_SHADOW =
    "0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(94, 121, 179, 0.08)";

const NavItem = ({
    item,
    selected,
    onNavigate,
}: {
    item: MenuItemType;
    selected: boolean;
    onNavigate?: () => void;
}) => {
    const Icon = item.icon;

    return (
        <ListItemButton
            component={Link}
            href={item.href}
            selected={selected}
            onClick={onNavigate}
            sx={{
                position: "relative",
                borderRadius: "10px",
                mb: 0.5,
                py: 1.25,
                px: 1.5,
                gap: 1.5,
                color: TEXT_MUTED,
                transition: "background-color 0.2s ease-in-out, color 0.2s ease-in-out",
                "& .MuiListItemIcon-root": {
                    minWidth: "auto",
                    color: "inherit",
                },
                "& .MuiListItemText-root": { my: 0 },
                "& .MuiListItemText-primary": {
                    fontFamily: poppins.style.fontFamily,
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    color: "inherit",
                },
                "&:hover": {
                    backgroundColor: "rgba(94, 121, 179, 0.06)",
                    color: "#1B212D",
                },
                "&.Mui-selected": {
                    backgroundColor: "rgba(94, 121, 179, 0.1)",
                    color: BRAND_DARK,
                    "&:hover": { backgroundColor: "rgba(94, 121, 179, 0.1)" },
                    "& .MuiListItemText-primary": { fontWeight: 600 },
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        left: (theme) => `-${theme.spacing(CONTENT_PADDING_X)}`,
                        top: 8,
                        bottom: 8,
                        width: 3,
                        borderRadius: "0 3px 3px 0",
                        backgroundColor: BRAND,
                    },
                },
            }}
        >
            <ListItemIcon>
                <Icon size={20} stroke={1.75} />
            </ListItemIcon>
            <ListItemText primary={item.title} />
        </ListItemButton>
    );
};

const SidebarSections = ({ onNavigate }: { onNavigate?: () => void }) => {
    const pathname = usePathname();
    const { loggedUser } = useAppAuthentication();
    const sections = getAccessibleMenuSections(loggedUser?.perfis);

    return (
        <Box component="nav">
            {sections.map((section) => (
                <Box key={section.title} sx={{ mt: 2.5 }}>
                    <Typography
                        sx={{
                            px: 1.5,
                            mb: 1,
                            fontFamily: poppins.style.fontFamily,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: TEXT_SUBTLE,
                        }}
                    >
                        {section.title}
                    </Typography>
                    <List disablePadding>
                        {section.items.map((item) => (
                            <NavItem
                                key={item.id}
                                item={item}
                                selected={
                                    pathname === item.href ||
                                    pathname.startsWith(`${item.href}/`)
                                }
                                onNavigate={onNavigate}
                            />
                        ))}
                    </List>
                </Box>
            ))}
        </Box>
    );
};

const LogoArea = () => (
    <Box sx={{ display: "flex", justifyContent: "center", px: CONTENT_PADDING_X }}>
        <Image
            src="/images/logos/Logo.svg"
            alt="pastore.io"
            width={124}
            height={114}
            priority
        />
    </Box>
);

const VersiculoCard = () => (
    <Box sx={{ px: CONTENT_PADDING_X, pt: 1 }}>
        <Box
            sx={{
                position: "relative",
                overflow: "visible",
                borderRadius: "16px",
                border: "1px solid #E3E9F6",
                background: "linear-gradient(135deg, #EEF2FB 0%, #F8FAFE 100%)",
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
                    color: "#475069",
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
                    color: "#1B212D",
                }}
            >
                Provérbios 27:23
            </Typography>
            <Box
                sx={{
                    position: "absolute",
                    right: -32,
                    bottom: -12,
                    width: 132,
                    height: 132,
                    pointerEvents: "none",
                }}
            >
                <Image
                    src="/images/cards/ovelha-mascote.png"
                    alt=""
                    width={132}
                    height={132}
                />
            </Box>
        </Box>
    </Box>
);

const SidebarContent = ({
    onNavigate,
    onClose,
}: {
    onNavigate?: () => void;
    onClose?: () => void;
}) => (
    <Box
        sx={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            bgcolor: "#FFFFFF",
            py: 3,
        }}
    >
        {onClose && (
            <IconButton
                onClick={onClose}
                aria-label="Fechar menu"
                sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    color: TEXT_MUTED,
                    zIndex: 1,
                    "&:hover": { backgroundColor: "rgba(94, 121, 179, 0.08)" },
                }}
            >
                <IconX size={20} />
            </IconButton>
        )}
        <LogoArea />
        <Box
            sx={{
                flexGrow: 1,
                overflowY: "auto",
                overflowX: "hidden",
                px: CONTENT_PADDING_X,
                pb: 2,
                "&::-webkit-scrollbar": { width: "6px" },
                "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#D5DBE7",
                    borderRadius: "10px",
                },
            }}
        >
            <SidebarSections onNavigate={onNavigate} />
        </Box>
        <VersiculoCard />
    </Box>
);

export function Sidebar({ mobileOpen, onDrawerToggle }: SidebarProps) {
    return (
        <>
            <Box
                sx={{
                    width: { xs: 0, md: SIDEBAR_WIDTH },
                    flexShrink: 0,
                    display: { xs: "none", md: "block" },
                }}
            >
                <Drawer
                    anchor="left"
                    open
                    variant="permanent"
                    sx={{
                        "& .MuiDrawer-paper": {
                            position: "fixed",
                            top: 0,
                            left: 0,
                            margin: { md: "27px 0 27px 50px" },
                            height: "calc(100% - 54px)",
                        },
                    }}
                    PaperProps={{
                        sx: {
                            width: SIDEBAR_WIDTH,
                            overflowX: "hidden",
                            backgroundColor: "#FFFFFF",
                            border: `1px solid ${BORDER}`,
                            borderRadius: "24px",
                            boxShadow: PAPER_SHADOW,
                        },
                    }}
                >
                    <SidebarContent />
                </Drawer>
            </Box>
            <Drawer
                anchor="left"
                open={mobileOpen}
                onClose={onDrawerToggle}
                variant="temporary"
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": {
                        width: SIDEBAR_WIDTH,
                        borderRight: "none",
                        overflowX: "hidden",
                        backgroundColor: "#FFFFFF",
                        boxShadow: PAPER_SHADOW,
                    },
                }}
            >
                <SidebarContent onNavigate={onDrawerToggle} onClose={onDrawerToggle} />
            </Drawer>
        </>
    );
}
