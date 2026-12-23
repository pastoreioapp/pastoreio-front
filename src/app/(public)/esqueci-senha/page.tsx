import type { Metadata } from "next";
import { RecuperarSenha } from "../components/RecuperarSenha";

export const metadata: Metadata = {
    title: "Recuperar senha | Pastoreio",
    description: "Receba por e-mail o link para redefinir sua senha do Pastoreio.",
};

export default function EsqueciSenhaPage() {
    return <RecuperarSenha />;
}
