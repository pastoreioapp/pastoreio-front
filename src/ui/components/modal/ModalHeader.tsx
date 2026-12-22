"use client";

import { Box, IconButton, Typography } from "@mui/material";
import { IconX } from "@tabler/icons-react";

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
                background: "linear-gradient(135deg, #4A6499 0%, #5E79B3 40%, #7B95CC 100%)",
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
                        color: "#fff",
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
                            color: "rgba(255,255,255,0.85)",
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
                    color: "#fff",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.15)" },
                    "&.Mui-disabled": { color: "rgba(255,255,255,0.5)" },
                }}
            >
                <IconX size={20} />
            </IconButton>
        </Box>
    );
}
