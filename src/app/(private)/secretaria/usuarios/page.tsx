import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UsuariosScreen } from "./components/UsuariosScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Usuários",
  description: "Gestão de contas e papéis",
};

export default function UsuariosPage() {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <UsuariosScreen />
    </ProtectedRoute>
  );
}