"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { enqueueSnackbar } from "notistack";
import {
    getLoginValidationError,
    isValidEmail,
    isValidPhone,
} from "@/ui/utils/validation";
import { BotaoVoltar } from "../../components/BotaoVoltar";
import { CampoLogin } from "../../components/CampoLogin";
import { CampoSenha } from "../../components/CampoSenha";
import { OpcoesAcesso } from "../../components/OpcoesAcesso";
import { PainelPublico } from "../../components/PainelPublico";
import { botaoPrimarioSx, formularioSx } from "../../components/estilos";

export type LoginType = "email" | "phone";

type LoginStep = "menu" | LoginType;

const TITULOS = {
    menu: "Acesse sua conta",
    email: "Entrar com e-mail",
    phone: "Entrar com telefone",
};

export function PainelLogin() {
    const appAuthentication = useAppAuthentication();

    const [step, setStep] = useState<LoginStep>("menu");
    const [userLogin, setUserLogin] = useState<string>("");
    const [userPassword, setUserPassword] = useState<string>("");
    const [loginTouched, setLoginTouched] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);

    const loginType: LoginType = step === "phone" ? "phone" : "email";

    const handleBack = () => {
        setStep("menu");
        setUserLogin("");
        setUserPassword("");
        setLoginTouched(false);
        setPasswordTouched(false);
    };

    const isLoginValid = (): boolean => {
        if (!userLogin.trim()) return false;
        return loginType === "email" ? isValidEmail(userLogin.trim()) : isValidPhone(userLogin.trim());
    };

    const loginError = loginTouched ? getLoginValidationError(userLogin, loginType) : null;
    const passwordError = passwordTouched && !userPassword.trim() ? "Senha é obrigatória" : null;

    const handleLoginButtonClick = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoginTouched(true);
        setPasswordTouched(true);

        if (!isLoginValid()) {
            enqueueSnackbar(loginError || "Preencha o campo de login corretamente.", {
                variant: "error",
                autoHideDuration: 2000,
            });
            return;
        }
        if (userPassword) {
            try {
                await appAuthentication.runPasswordUserLogin({
                    login: userLogin.trim(),
                    password: userPassword,
                    loginType,
                });
            } catch (error: any) {
                if (
                    error.message?.includes("Invalid login credentials") ||
                    error.status === 401
                ) {
                    enqueueSnackbar("Usuário e/ou senha incorreto(s)", { variant: "error", autoHideDuration: 2000 });
                } else {
                    enqueueSnackbar(
                        "Falha ao realizar o login. Tente novamente mais tarde ou contate os administradores",
                        { variant: "error", autoHideDuration: 2000 }
                    );
                }
            }
        } else {
            enqueueSnackbar("Preencha todos os campos obrigatórios.", { variant: "error", autoHideDuration: 2000 });
        }
    };

    return (
        <PainelPublico
            titulo={TITULOS[step]}
            descricao={step === "menu" ? "Escolha como você prefere entrar." : undefined}
        >
            {step === "menu" ? (
                <>
                    <OpcoesAcesso
                        rotuloEmail={TITULOS.email}
                        rotuloTelefone={TITULOS.phone}
                        onEmail={() => setStep("email")}
                        onTelefone={() => setStep("phone")}
                    />
                    <Typography color="text.secondary" textAlign="center">
                        Ainda não tem uma conta? <Link href="/cadastro">Cadastre-se</Link>
                    </Typography>
                </>
            ) : (
                <Stack component="form" onSubmit={handleLoginButtonClick} gap={2.5} sx={formularioSx}>
                    <CampoLogin
                        tipo={loginType}
                        valor={userLogin}
                        erro={loginError}
                        onChange={setUserLogin}
                        onBlur={() => setLoginTouched(true)}
                    />
                    <CampoSenha
                        id="password"
                        rotulo="Senha"
                        acao={<Link href="/esqueci-senha">Esqueceu a senha?</Link>}
                        error={!!passwordError}
                        helperText={passwordError}
                        autoComplete="current-password"
                        placeholder="Digite sua senha"
                        value={userPassword}
                        onChange={(event) => setUserPassword(event.target.value)}
                        onBlur={() => setPasswordTouched(true)}
                    />

                    <Button fullWidth type="submit" variant="contained" sx={botaoPrimarioSx}>
                        Entrar
                    </Button>
                    <BotaoVoltar onClick={handleBack}>Outras formas de entrar</BotaoVoltar>
                </Stack>
            )}
        </PainelPublico>
    );
}
