import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { CelulasScreen } from "./components/CelulasScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Células",
  description: "Gestão de células",
};

export default function CelulasPage() {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <CelulasScreen />
    </ProtectedRoute>
  );
}
