"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { enqueueSnackbar } from "notistack";
import CustomTextField from "@/ui/components/ui/CustomTextField";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import {
    getLoginValidationError,
    getPasswordValidationError,
    formatPhoneToE164,
    isValidEmail,
    isValidPhone,
} from "@/ui/utils/validation";
import { BotaoVoltar } from "../../components/BotaoVoltar";
import { CampoLogin } from "../../components/CampoLogin";
import { CampoRotulado } from "../../components/CampoRotulado";
import { CampoSenha } from "../../components/CampoSenha";
import { OpcoesAcesso } from "../../components/OpcoesAcesso";
import { PainelPublico } from "../../components/PainelPublico";
import { botaoPrimarioSx, formularioSx } from "../../components/estilos";

export type RegisterLoginType = "email" | "phone";

type RegisterStep = "menu" | RegisterLoginType;

const TITULOS = {
    menu: "Crie sua conta",
    email: "Cadastrar com e-mail",
    phone: "Cadastrar com telefone",
};

export function PainelRegistro() {
    const appAuthentication = useAppAuthentication();

    const [step, setStep] = useState<RegisterStep>("menu");
    const [userLogin, setUserLogin] = useState<string>("");
    const [firstName, setFirstName] = useState<string>("");
    const [lastName, setLastName] = useState<string>("");
    const [userPassword, setUserPassword] = useState<string>("");
    const [loginTouched, setLoginTouched] = useState(false);
    const [firstNameTouched, setFirstNameTouched] = useState(false);
    const [lastNameTouched, setLastNameTouched] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);

    const loginType: RegisterLoginType = step === "phone" ? "phone" : "email";

    const handleBack = () => {
        setStep("menu");
        setUserLogin("");
        setFirstName("");
        setLastName("");
        setUserPassword("");
        setLoginTouched(false);
        setFirstNameTouched(false);
        setLastNameTouched(false);
        setPasswordTouched(false);
    };

    const getLoginValueForApi = (): string => {
        if (loginType === "phone" && userLogin.trim()) {
            return formatPhoneToE164(userLogin.trim());
        }
        return userLogin.trim();
    };

    const isLoginValid = (): boolean => {
        if (!userLogin.trim()) return false;
        return loginType === "email" ? isValidEmail(userLogin.trim()) : isValidPhone(userLogin.trim());
    };

    const loginError = loginTouched ? getLoginValidationError(userLogin, loginType) : null;
    const firstNameError = firstNameTouched && !firstName.trim() ? "Campo obrigatório" : null;
    const lastNameError = lastNameTouched && !lastName.trim() ? "Campo obrigatório" : null;
    const passwordError = passwordTouched ? getPasswordValidationError(userPassword) : null;

    const handleRegistrarButtonClick = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoginTouched(true);
        setFirstNameTouched(true);
        setLastNameTouched(true);
        setPasswordTouched(true);

        if (!isLoginValid()) {
            enqueueSnackbar(loginError || "Preencha o campo de login corretamente.", { variant: "error", autoHideDuration: 2000 });
            return;
        }
        if (passwordError) {
            enqueueSnackbar(passwordError, { variant: "error", autoHideDuration: 2000 });
            return;
        }
        if (firstNameError || lastNameError) {
            enqueueSnackbar("Preencha nome e sobrenome.", { variant: "error" });
            return;
        }
        if (firstName.trim() && lastName.trim() && userPassword) {
            try {
                const loginValue = getLoginValueForApi();
                const fullName = `${firstName.trim()} ${lastName.trim()}`;

                await appAuthentication.runUserRegister(loginValue, userPassword, fullName, loginType);
            } catch (error: any) {
                const errorMessage = error.message || "Falha ao registrar conta. Tente novamente mais tarde ou contate os administradores";
                enqueueSnackbar(errorMessage, { variant: "error", autoHideDuration: 2000 });
            }
        } else {
            enqueueSnackbar("Preencha todos os campos obrigatórios.", { variant: "error", autoHideDuration: 2000 });
        }
    };

    return (
        <PainelPublico
            titulo={TITULOS[step]}
            descricao={step === "menu" ? "Escolha como você prefere se cadastrar." : undefined}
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
                        Já tem uma conta? <Link href="/login">Entrar</Link>
                    </Typography>
                </>
            ) : (
                <Stack component="form" onSubmit={handleRegistrarButtonClick} gap={2} sx={formularioSx}>
                    <CampoLogin
                        tipo={loginType}
                        valor={userLogin}
                        erro={loginError}
                        onChange={setUserLogin}
                        onBlur={() => setLoginTouched(true)}
                    />

                    <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
                        <CampoRotulado id="firstName" rotulo="Nome">
                            <CustomTextField
                                required
                                fullWidth
                                error={!!firstNameError}
                                helperText={firstNameError}
                                id="firstName"
                                autoComplete="given-name"
                                placeholder="Seu nome"
                                value={firstName}
                                onChange={(event) => setFirstName(event.target.value)}
                                onBlur={() => setFirstNameTouched(true)}
                            />
                        </CampoRotulado>
                        <CampoRotulado id="lastName" rotulo="Sobrenome">
                            <CustomTextField
                                required
                                fullWidth
                                error={!!lastNameError}
                                helperText={lastNameError}
                                id="lastName"
                                autoComplete="family-name"
                                placeholder="Seu sobrenome"
                                value={lastName}
                                onChange={(event) => setLastName(event.target.value)}
                                onBlur={() => setLastNameTouched(true)}
                            />
                        </CampoRotulado>
                    </Stack>

                    <CampoSenha
                        id="password"
                        rotulo="Senha"
                        error={!!passwordError}
                        helperText={passwordError}
                        autoComplete="new-password"
                        placeholder="Crie sua senha"
                        value={userPassword}
                        onChange={(event) => setUserPassword(event.target.value)}
                        onBlur={() => setPasswordTouched(true)}
                    />

                    <Typography variant="body2" color="text.secondary" textAlign="center">
                        Ao criar sua conta, você concorda com os <Link href="/termos">Termos de Serviço</Link> e a{" "}
                        <Link href="/privacidade">Política de Privacidade</Link>.
                    </Typography>

                    <Button fullWidth type="submit" variant="contained" sx={botaoPrimarioSx}>
                        Criar conta
                    </Button>
                    <BotaoVoltar onClick={handleBack}>Outras formas de cadastro</BotaoVoltar>
                </Stack>
            )}
        </PainelPublico>
    );
}
