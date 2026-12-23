"use client";

import type { ComponentProps } from "react";
import InputMask from "react-input-mask";
import CustomTextField from "@/ui/components/ui/CustomTextField";
import { CampoRotulado } from "./CampoRotulado";

type Props = {
    tipo: "email" | "phone";
    valor: string;
    erro: string | null;
    onChange: (valor: string) => void;
    onBlur: () => void;
};

function focarTelefone(input: HTMLInputElement | null) {
    // A máscara precisa terminar de montar antes de posicionar o cursor no primeiro dígito.
    if (input) requestAnimationFrame(() => input.focus());
}

export function CampoLogin({ tipo, valor, erro, onChange, onBlur }: Props) {
    const propsComuns = {
        id: "login",
        required: true,
        fullWidth: true,
        error: !!erro,
        helperText: erro,
        autoComplete: "username",
    };

    return (
        <CampoRotulado id="login" rotulo={tipo === "email" ? "E-mail" : "Telefone"}>
            {tipo === "phone" ? (
                <InputMask
                    mask="99 99999-9999"
                    maskChar={null}
                    value={valor}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                >
                    {(inputProps: ComponentProps<typeof CustomTextField>) => (
                        <CustomTextField
                            {...inputProps}
                            {...propsComuns}
                            inputRef={focarTelefone}
                            type="tel"
                            placeholder="11 99999-9999"
                        />
                    )}
                </InputMask>
            ) : (
                <CustomTextField
                    {...propsComuns}
                    autoFocus
                    type="email"
                    placeholder="Digite seu e-mail"
                    value={valor}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                />
            )}
        </CampoRotulado>
    );
}
