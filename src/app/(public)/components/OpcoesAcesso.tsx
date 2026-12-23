"use client";

import Image from "next/image";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import { IconMail, IconPhone } from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { botaoPrimarioSx } from "./estilos";

type Props = {
    rotuloEmail: string;
    rotuloTelefone: string;
    onEmail: () => void;
    onTelefone: () => void;
};

export function OpcoesAcesso({ rotuloEmail, rotuloTelefone, onEmail, onTelefone }: Props) {
    const appAuthentication = useAppAuthentication();

    const handleGoogleClick = async () => {
        try {
            await appAuthentication.runGoogleLogin();
        } catch {
            enqueueSnackbar("Falha ao realizar login com Google. Tente novamente.", { variant: "error", autoHideDuration: 2000 });
        }
    };

    return (
        <Stack gap={1.5}>
            <Button
                fullWidth
                variant="contained"
                onClick={onEmail}
                startIcon={<IconMail size={21} aria-hidden="true" />}
                sx={botaoPrimarioSx}
            >
                {rotuloEmail}
            </Button>
            <Button
                fullWidth
                onClick={onTelefone}
                startIcon={<IconPhone size={21} aria-hidden="true" />}
                sx={{
                    bgcolor: "surface.brandSoftStart",
                    color: "primary.dark",
                    "&:hover": { bgcolor: "surface.brandSoftBlue" },
                }}
            >
                {rotuloTelefone}
            </Button>
            <Divider sx={{ color: "text.secondary", typography: "body2", my: 0.5 }}>ou</Divider>
            <Button
                fullWidth
                variant="outlined"
                onClick={handleGoogleClick}
                startIcon={<Image src="/images/icons/icon-google.svg" alt="" width={20} height={20} />}
                sx={{
                    borderColor: "border.timeline",
                    color: "text.strong",
                    "&:hover": { borderColor: "primary.light", bgcolor: "surface.soft" },
                }}
            >
                Continuar com Google
            </Button>
        </Stack>
    );
}
