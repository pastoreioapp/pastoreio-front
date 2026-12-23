"use client";

import { Box, IconButton, Typography } from "@mui/material";
import { IconX } from "@tabler/icons-react";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    titulo: React.ReactNode;
    subtitulo?: React.ReactNode;
    onClose: () => void;
    fecharDesabilitado?: boolean;
    /** Use com `aria-labelledby` no Dialog. */
    tituloId?: string;
};

export function ModalHeader({
    titulo,
    subtitulo,
    onClose,
    fecharDesabilitado,
    tituloId,
}: Props) {
    return (
        <Box
            sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.primary.light} 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                px: { xs: 2, md: 3 },
                py: { xs: 2, md: 3 },
            }}
        >
            <Box sx={{ minWidth: 0 }}>
                <Typography
                    id={tituloId}
                    component="h2"
                    sx={{
                        color: theme.palette.common.white,
                        fontSize: { xs: "1.05rem", md: "1.15rem" },
                        fontWeight: 700,
                        lineHeight: 1.2,
                    }}
                >
                    {titulo}
                </Typography>
                {subtitulo ? (
                    <Typography
                        sx={{
                            color: alpha(theme.palette.common.white, 0.85),
                            fontSize: "0.8rem",
                            mt: 0.25,
                        }}
                    >
                        {subtitulo}
                    </Typography>
                ) : null}
            </Box>
            <IconButton
                onClick={onClose}
                disabled={fecharDesabilitado}
                aria-label="Fechar"
                sx={{
                    color: theme.palette.common.white,
                    "&:hover": { bgcolor: alpha(theme.palette.common.white, 0.15) },
                    "&.Mui-disabled": { color: alpha(theme.palette.common.white, 0.5) },
                }}
            >
                <IconX size={20} />
            </IconButton>
        </Box>
    );
}
