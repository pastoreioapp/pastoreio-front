import type { Metadata } from "next";
import { PainelLogin } from "./components/PainelLogin";

export const metadata: Metadata = {
    title: "Entrar | Pastoreio",
    description: "Acesse sua conta do Pastoreio com e-mail, telefone ou Google.",
};

export default function LoginPage() {
    return <PainelLogin />;
}
