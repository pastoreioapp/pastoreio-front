import type { Metadata } from "next";
import { NovaSenha } from "../components/NovaSenha";

export const metadata: Metadata = {
    title: "Redefinir senha | Pastoreio",
    description: "Crie uma nova senha para sua conta do Pastoreio.",
};

export default function RedefinirSenhaPage() {
    return <NovaSenha />;
}
