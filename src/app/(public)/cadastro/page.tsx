import type { Metadata } from "next";
import { PainelRegistro } from "./components/PainelRegistro";

export const metadata: Metadata = {
    title: "Criar conta | Pastoreio",
    description: "Crie sua conta do Pastoreio com e-mail, telefone ou Google.",
};

export default function CadastroPage() {
    return <PainelRegistro />;
}
