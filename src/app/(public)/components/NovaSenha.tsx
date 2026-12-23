"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import { IconCircleCheck, IconLinkOff, IconLock } from "@tabler/icons-react";
import { enqueueSnackbar } from "notistack";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { getPasswordValidationError } from "@/ui/utils/validation";
import { createClient } from "@/shared/supabase/client";
import { BotaoVoltar } from "./BotaoVoltar";
import { CampoSenha } from "./CampoSenha";
import { PainelPublico } from "./PainelPublico";
import { botaoPrimarioSx, formularioSx } from "./estilos";

type PageState = "loading" | "form" | "success" | "no-session";

export function NovaSenha() {
    const router = useRouter();
    const { runUpdatePassword } = useAppAuthentication();

    const [pageState, setPageState] = useState<PageState>("loading");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [newPasswordTouched, setNewPasswordTouched] = useState(false);
    const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data: { user } }) => {
            setPageState(user ? "form" : "no-session");
        });
    }, []);

    const newPasswordError = newPasswordTouched
        ? getPasswordValidationError(newPassword)
        : null;

    const confirmPasswordError =
        confirmPasswordTouched && !confirmPassword
            ? "Campo obrigatório"
            : confirmPasswordTouched && confirmPassword !== newPassword
              ? "As senhas não coincidem"
              : null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setNewPasswordTouched(true);
        setConfirmPasswordTouched(true);

        const pwError = getPasswordValidationError(newPassword);
        if (pwError || confirmPassword !== newPassword) return;

        setSubmitting(true);
        try {
            await runUpdatePassword(newPassword);
            setPageState("success");
            enqueueSnackbar("Senha atualizada com sucesso!", {
                variant: "success",
                autoHideDuration: 3000,
            });
        } catch {
            enqueueSnackbar(
                "Não foi possível atualizar a senha. Tente novamente.",
                { variant: "error", autoHideDuration: 4000 }
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (pageState === "loading") {
        return (
            <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress aria-label="Verificando o link" />
            </Box>
        );
    }

    if (pageState === "no-session") {
        return (
            <PainelPublico
                icone={<IconLinkOff size={32} />}
                titulo="Link inválido ou expirado"
                descricao="Solicite um novo link de recuperação de senha."
            >
                <Stack gap={1.5}>
                    <Button
                        variant="contained"
                        fullWidth
                        component={Link}
                        href="/esqueci-senha"
                        sx={botaoPrimarioSx}
                    >
                        Solicitar novo link
                    </Button>
                    <BotaoVoltar href="/login">Voltar para o login</BotaoVoltar>
                </Stack>
            </PainelPublico>
        );
    }

    if (pageState === "success") {
        return (
            <PainelPublico
                icone={<IconCircleCheck size={32} />}
                titulo="Senha atualizada"
                descricao="Sua senha foi redefinida com sucesso. Faça login com a nova senha."
            >
                <Button variant="contained" fullWidth onClick={() => router.push("/login")} sx={botaoPrimarioSx}>
                    Ir para o login
                </Button>
            </PainelPublico>
        );
    }

    return (
        <PainelPublico
            icone={<IconLock size={32} />}
            titulo="Crie uma nova senha"
            descricao="Seu e-mail foi verificado. Use pelo menos 6 caracteres."
        >
            <Stack component="form" onSubmit={handleSubmit} gap={2.5} sx={formularioSx}>
                <CampoSenha
                    id="password-new"
                    rotulo="Nova senha"
                    autoFocus
                    autoComplete="new-password"
                    placeholder="Digite a nova senha"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onBlur={() => setNewPasswordTouched(true)}
                    error={!!newPasswordError}
                    helperText={newPasswordError}
                    disabled={submitting}
                />
                <CampoSenha
                    id="password-confirm"
                    rotulo="Confirme sua senha"
                    autoComplete="new-password"
                    placeholder="Repita a nova senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() => setConfirmPasswordTouched(true)}
                    error={!!confirmPasswordError}
                    helperText={confirmPasswordError}
                    disabled={submitting}
                />

                <Button type="submit" variant="contained" fullWidth disabled={submitting} sx={botaoPrimarioSx}>
                    {submitting ? <CircularProgress size={24} color="inherit" aria-label="Salvando" /> : "Confirmar"}
                </Button>
                <BotaoVoltar href="/esqueci-senha">Solicitar novo link</BotaoVoltar>
            </Stack>
        </PainelPublico>
    );
}
