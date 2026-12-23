"use client";

import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { poppins } from "@/ui/utils/fonts";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    message: string;
    onRetry: () => Promise<void>;
    onLogout: () => Promise<void>;
};

export function AuthSessionError({ message, onRetry, onLogout }: Props) {
    const [retrying, setRetrying] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const busy = retrying || loggingOut;

    const handleRetry = async () => {
        setRetrying(true);
        try {
            await onRetry();
        } finally {
            setRetrying(false);
        }
    };

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await onLogout();
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <Box
            sx={{
                border: `2px dashed ${theme.palette.border.dashed}`,
                width: "100%",
                minHeight: 280,
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
                px: 3,
                py: 4,
                textAlign: "center",
            }}
        >
            <Typography
                sx={{
                    fontFamily: poppins.style.fontFamily,
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    color: theme.palette.text.strong,
                }}
            >
                Não foi possível carregar sua sessão
            </Typography>
            <Typography sx={{ color: "text.secondary", fontSize: "16px", maxWidth: 460 }}>
                Não foi possível continuar. Tente novamente ou saia para entrar de novo.
            </Typography>
            <Box sx={{ width: "100%", maxWidth: 520 }}>
                <ErrorBox message={message} />
            </Box>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "center", mt: 1 }}>
                <Button
                    variant="contained"
                    disabled={busy}
                    onClick={() => {
                        void handleRetry();
                    }}
                    sx={{
                        bgcolor: theme.palette.primary.main,
                        textTransform: "none",
                        borderRadius: 2,
                        px: 2.5,
                        "&:hover": { bgcolor: theme.palette.primary.dark },
                    }}
                >
                    {retrying ? "Tentando novamente..." : "Tentar novamente"}
                </Button>
                <Button
                    variant="outlined"
                    disabled={busy}
                    onClick={() => {
                        void handleLogout();
                    }}
                    sx={{
                        textTransform: "none",
                        borderRadius: 2,
                        px: 2.5,
                        color: theme.palette.primary.dark,
                        borderColor: theme.palette.primary.main,
                        "&:hover": {
                            borderColor: theme.palette.primary.dark,
                            backgroundColor: alpha(theme.palette.primary.main, 0.06),
                        },
                    }}
                >
                    {loggingOut ? "Saindo..." : "Sair"}
                </Button>
            </Box>
        </Box>
    );
}
