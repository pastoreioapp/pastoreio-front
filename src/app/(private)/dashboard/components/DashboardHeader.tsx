"use client";

import { Box, Button } from "@mui/material";
import { IconCalendarCheck, IconUserPlus } from "@tabler/icons-react";
import { BRAND, BRAND_HOVER, FOCUS_OUTLINE } from "../lib/tokens";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    onLancarFrequencia?: () => void;
    onRegistrarMembro?: () => void;
};

export function DashboardHeader({
    onLancarFrequencia,
    onRegistrarMembro,
}: Props) {
    const buttonBaseSx = {
        textTransform: "none" as const,
        fontWeight: 700,
        fontSize: "0.85rem",
        py: 0.85,
        px: 2,
        borderRadius: 2,
        boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.05)}`,
        flex: { xs: 1, sm: "0 0 auto" },
        whiteSpace: "normal" as const,
        lineHeight: 1.2,
        textAlign: "center" as const,
        minWidth: 0,
        "& .MuiButton-startIcon": {
            alignSelf: "center",
        },
        ...FOCUS_OUTLINE,
    };

    return (
        <Box
            component="header"
            sx={{
                display: "flex",
                justifyContent: "flex-end",
                mb: 3,
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexShrink: 0,
                    width: { xs: "100%", sm: "auto" },
                }}
            >
                <Button
                    variant="contained"
                    onClick={onLancarFrequencia}
                    startIcon={<IconCalendarCheck size={16} />}
                    sx={{
                        ...buttonBaseSx,
                        bgcolor: BRAND,
                        color: theme.palette.common.white,
                        "&:hover": {
                            bgcolor: BRAND_HOVER,
                            boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.08)}`,
                        },
                    }}
                >
                    Lançar frequência
                </Button>
                <Button
                    variant="outlined"
                    onClick={onRegistrarMembro}
                    aria-label="Registrar membro ou visitante"
                    startIcon={<IconUserPlus size={16} />}
                    sx={{
                        ...buttonBaseSx,
                        bgcolor: theme.palette.background.paper,
                        color: BRAND,
                        borderColor: alpha(theme.palette.primary.main, 0.25),
                        "&:hover": {
                            borderColor: BRAND,
                            bgcolor: alpha(theme.palette.primary.main, 0.06),
                        },
                    }}
                >
                    Novo membro
                </Button>
            </Box>
        </Box>
    );
}
