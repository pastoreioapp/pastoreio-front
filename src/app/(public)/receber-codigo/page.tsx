import type { Metadata } from "next";
import { ReceberCodigo } from "../components/ReceberCodigo";

export const metadata: Metadata = {
    title: "Verificar e-mail | Pastoreio",
    description: "Informe o código recebido por e-mail.",
};

export default function ReceberCodigoPage() {
    return <ReceberCodigo />;
}
