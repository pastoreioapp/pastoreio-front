"use client";

import { Box, List, ListItem, ListItemButton, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { poppins } from "@/ui/utils/fonts";
import { theme } from "@/ui/utils/theme";
import type { MenuItemType, MenuSectionType } from "./MenuItems";

type Props = {
    sections: MenuSectionType[];
    collapsed: boolean;
    onNavigate?: () => void;
};

function NavItem({ item, selected, collapsed, onNavigate }: {
    item: MenuItemType;
    selected: boolean;
    collapsed: boolean;
    onNavigate?: () => void;
}) {
    const Icon = item.icon;
    const { white } = theme.palette.common;
    const link = (
        <ListItemButton
            component={Link}
            href={item.href}
            selected={selected}
            aria-current={selected ? "page" : undefined}
            aria-label={collapsed ? item.title : undefined}
            onClick={onNavigate}
            sx={{
                minHeight: { xs: 48, md: 44 },
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius: 3,
                px: collapsed ? 1 : 1.5,
                gap: 1.5,
                color: alpha(white, 0.88),
                fontFamily: poppins.style.fontFamily,
                fontSize: "0.9rem",
                fontWeight: selected ? 600 : 500,
                lineHeight: 1.5,
                whiteSpace: "nowrap",
                transition: theme.transitions.create(["background-color", "color"], { duration: 200 }),
                "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                "& svg": { flexShrink: 0 },
                "&:hover": {
                    backgroundColor: alpha(white, 0.1),
                    color: white,
                },
                "&.Mui-selected": {
                    backgroundColor: alpha(white, 0.2),
                    color: white,
                    "&:hover": { backgroundColor: alpha(white, 0.24) },
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        left: 0,
                        top: "25%",
                        bottom: "25%",
                        width: 3,
                        borderRadius: 1,
                        backgroundColor: white,
                    },
                },
            }}
        >
            <Icon size={20} stroke={selected ? 2 : 1.75} aria-hidden="true" />
            {!collapsed && item.title}
        </ListItemButton>
    );

    return (
        <ListItem disablePadding>
            {collapsed ? (
                <Tooltip title={item.title} placement="right" arrow>
                    {link}
                </Tooltip>
            ) : link}
        </ListItem>
    );
}

export function SidebarNavigation({ sections, collapsed, onNavigate }: Props) {
    const pathname = usePathname();

    return (
        <Box
            component="nav"
            id="navegacao-principal"
            aria-label="Navegação principal"
            sx={{
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
                gap: { xs: 2, md: collapsed ? 1.5 : 2.5 },
            }}
        >
            {sections.map((section) => (
                <Box key={section.title}>
                    {!collapsed && (
                        <Typography
                            component="h2"
                            sx={{
                                px: 1.5,
                                mb: 1,
                                fontFamily: poppins.style.fontFamily,
                                fontSize: "0.8rem",
                                fontWeight: 600,
                                letterSpacing: "0.06em",
                                textTransform: "uppercase",
                                color: alpha(theme.palette.common.white, 0.7),
                            }}
                        >
                            {section.title}
                        </Typography>
                    )}
                    <List
                        aria-label={section.title}
                        disablePadding
                        sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                    >
                        {section.items.map((item) => (
                            <NavItem
                                key={item.id}
                                item={item}
                                selected={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                                collapsed={collapsed}
                                onNavigate={onNavigate}
                            />
                        ))}
                    </List>
                </Box>
            ))}
        </Box>
    );
}
