"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Box, Card, Chip, Menu, MenuItem, Typography } from "@mui/material";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import { ORGANOGRAMA_CARD_WIDTH } from "../lib/layout";
import type { OrganogramaNodeData } from "../lib/types";
import { theme } from "@/ui/utils/theme";

function getNodePalette(data: OrganogramaNodeData) {
    if (data.isLeader) {
        return {
            cardBg: theme.palette.primary.main,
            textColor: theme.palette.common.white,
            avatarBg: theme.palette.surface.muted,
            avatarColor: theme.palette.primary.main,
            avatarBorder: theme.palette.border.avatar,
            chipBg: theme.palette.surface.sage,
            chipColor: theme.palette.text.strong,
        };
    }

    if (data.isAuxiliar) {
        return {
            cardBg: theme.palette.surface.sage,
            textColor: theme.palette.text.strong,
            avatarBg: theme.palette.primary.main,
            avatarColor: theme.palette.common.white,
            avatarBorder: theme.palette.surface.sage,
            chipBg: theme.palette.primary.main,
            chipColor: theme.palette.common.white,
        };
    }

    if (data.isVisitante) {
        return {
            cardBg: theme.palette.visitor.bg,
            textColor: theme.palette.visitor.text,
            avatarBg: theme.palette.visitor.main,
            avatarColor: theme.palette.common.white,
            avatarBorder: theme.palette.visitor.chip,
            chipBg: theme.palette.visitor.chip,
            chipColor: theme.palette.visitor.text,
        };
    }

    return {
        cardBg: theme.palette.surface.muted,
        textColor: theme.palette.text.strong,
        avatarBg: theme.palette.primary.main,
        avatarColor: theme.palette.common.white,
        avatarBorder: theme.palette.surface.sage,
        chipBg: theme.palette.surface.sage,
        chipColor: theme.palette.text.strong,
    };
}

export function PessoaNode({ id, data }: NodeProps<OrganogramaNodeData>) {
    const router = useRouter();
    const palette = getNodePalette(data);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const canOpenMemberMenu = !data.isLeader;
    const isMenuOpen = Boolean(anchorEl);

    function handleCardClick(event: React.MouseEvent<HTMLElement>) {
        if (!canOpenMemberMenu) {
            return;
        }

        setAnchorEl(event.currentTarget);
    }

    function handleCloseMenu() {
        setAnchorEl(null);
    }

    function handleViewMember() {
        router.push(`/membros?membroId=${id}`);
        handleCloseMenu();
    }

    return (
        <>
            <Card
                elevation={4}
                onClick={handleCardClick}
                sx={{
                    width: ORGANOGRAMA_CARD_WIDTH,
                    minHeight: 90,
                    padding: 1.5,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    bgcolor: palette.cardBg,
                    boxShadow: "none",
                    cursor: canOpenMemberMenu ? "pointer" : "default",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    "&:hover": canOpenMemberMenu
                        ? {
                              transform: "translateY(-1px)",
                              boxShadow: 5,
                          }
                        : undefined,
                }}
            >
                <Avatar
                    src={data.foto}
                    sx={{
                        bgcolor: palette.avatarBg,
                        color: palette.avatarColor,
                        width: 56,
                        height: 56,
                        border: "3px solid",
                        borderColor: palette.avatarBorder,
                    }}
                >
                    {data.label.charAt(0)}
                </Avatar>

                <Box>
                    <Typography
                        fontSize={14}
                        fontWeight={600}
                        color={palette.textColor}
                    >
                        {data.label}
                    </Typography>

                    <Box
                        sx={{
                            display: "flex",
                            gap: 0.5,
                            flexWrap: "wrap",
                            mt: 0.5,
                        }}
                    >
                        {data.tags.map((tag) => (
                            <Chip
                                key={tag}
                                label={tag}
                                size="small"
                                sx={{
                                    bgcolor: palette.chipBg,
                                    color: palette.chipColor,
                                    fontWeight: 600,
                                    borderRadius: 1,
                                    fontSize: 11,
                                }}
                            />
                        ))}
                    </Box>
                </Box>

                <Handle
                    type="target"
                    position={Position.Top}
                    style={{ opacity: 0 }}
                />
                <Handle
                    type="source"
                    position={Position.Bottom}
                    style={{ opacity: 0 }}
                />
            </Card>

            <Menu
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={handleCloseMenu}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
                <MenuItem onClick={handleViewMember}>Ver ficha do membro</MenuItem>
            </Menu>
        </>
    );
}
