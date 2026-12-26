import type { Metadata } from "next";
import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { TrajetoriaScreen } from "./components/TrajetoriaScreen";

export const metadata: Metadata = {
  title: "Gerenciar trajetória",
  description: "Fases e passos da trajetória da igreja",
};

export default function TrajetoriaSecretariaPage() {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <TrajetoriaScreen />
    </ProtectedRoute>
  );
}
