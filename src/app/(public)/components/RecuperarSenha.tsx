"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import { IconLock, IconMailCheck } from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import CustomTextField from "@/ui/components/ui/CustomTextField";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { isValidEmail } from "@/ui/utils/validation";
import { BotaoVoltar } from "./BotaoVoltar";
import { CampoRotulado } from "./CampoRotulado";
import { PainelPublico } from "./PainelPublico";
import { botaoPrimarioSx, formularioSx } from "./estilos";

export function RecuperarSenha() {
    const { runResetPasswordForEmail } = useAppAuthentication();

    const [email, setEmail] = useState("");
    const [emailTouched, setEmailTouched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const emailError =
        emailTouched && !email.trim()
            ? "Campo obrigatório"
            : emailTouched && !isValidEmail(email)
              ? "Digite um email válido"
              : null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setEmailTouched(true);

        if (!isValidEmail(email.trim())) return;

        setLoading(true);
        try {
            await runResetPasswordForEmail(email.trim());
            setEmailSent(true);
        } catch {
            enqueueSnackbar(
                "Não foi possível enviar o email de recuperação. Tente novamente.",
                { variant: "error", autoHideDuration: 4000 }
            );
        } finally {
            setLoading(false);
        }
    };

    if (emailSent) {
        return (
            <PainelPublico
                icone={<IconMailCheck size={32} />}
                titulo="E-mail enviado"
                descricao="Se o endereço informado estiver cadastrado, você receberá um e-mail com instruções para redefinir sua senha."
            >
                <BotaoVoltar href="/login">Voltar para o login</BotaoVoltar>
            </PainelPublico>
        );
    }

    return (
        <PainelPublico
            icone={<IconLock size={32} />}
            titulo="Recuperar senha"
            descricao="Informe seu e-mail para receber o link de redefinição."
        >
            <Stack component="form" onSubmit={handleSubmit} gap={2.5} sx={formularioSx}>
                <CampoRotulado id="email" rotulo="E-mail">
                    <CustomTextField
                        id="email"
                        fullWidth
                        autoFocus
                        autoComplete="email"
                        placeholder="Digite seu e-mail"
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setEmailTouched(true)}
                        error={!!emailError}
                        helperText={emailError}
                        disabled={loading}
                    />
                </CampoRotulado>

                <Button type="submit" variant="contained" fullWidth disabled={loading} sx={botaoPrimarioSx}>
                    {loading ? <CircularProgress size={24} color="inherit" aria-label="Enviando" /> : "Enviar link"}
                </Button>
                <BotaoVoltar href="/login">Voltar para o login</BotaoVoltar>
            </Stack>
        </PainelPublico>
    );
}
