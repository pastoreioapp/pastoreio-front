"use client";

import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { poppins } from "@/ui/utils/fonts";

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
                border: "2px dashed #DEE3EA",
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
                    color: "#1B212D",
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
                        bgcolor: "#5E79B3",
                        textTransform: "none",
                        borderRadius: 2,
                        px: 2.5,
                        "&:hover": { bgcolor: "#4A6499" },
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
                        color: "#4A6499",
                        borderColor: "#5E79B3",
                        "&:hover": {
                            borderColor: "#4A6499",
                            backgroundColor: "rgba(94, 121, 179, 0.06)",
                        },
                    }}
                >
                    {loggingOut ? "Saindo..." : "Sair"}
                </Button>
            </Box>
        </Box>
    );
}
