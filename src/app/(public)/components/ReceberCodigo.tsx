"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { IconMailCheck } from "@tabler/icons-react";
import CustomTextField from "@/ui/components/ui/CustomTextField";
import { BotaoVoltar } from "./BotaoVoltar";
import { CampoRotulado } from "./CampoRotulado";
import { PainelPublico } from "./PainelPublico";
import { botaoPrimarioSx, formularioSx } from "./estilos";

export function ReceberCodigo() {
    return (
        <PainelPublico
            icone={<IconMailCheck size={32} />}
            titulo="Verificar e-mail"
            descricao="Enviamos um código para seu e-mail."
        >
            <Stack gap={2.5} sx={formularioSx}>
                <CampoRotulado id="code" rotulo="Código recebido">
                    <CustomTextField
                        id="code"
                        fullWidth
                        autoComplete="one-time-code"
                        placeholder="Digite o código"
                        required
                    />
                </CampoRotulado>

                <Typography color="text.secondary" textAlign="center">
                    Não recebeu o código? <Link href="/receber-codigo">Reenviar 30s</Link>
                </Typography>

                <Button variant="contained" fullWidth component={Link} href="/redefinir-senha" sx={botaoPrimarioSx}>
                    Confirmar
                </Button>
                <BotaoVoltar href="/esqueci-senha">Voltar</BotaoVoltar>
            </Stack>
        </PainelPublico>
    );
}
