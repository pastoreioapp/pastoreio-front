import { Suspense } from "react";
import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { MultiplicacoesSecretariaScreen } from "./components/MultiplicacoesSecretariaScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solicitações de multiplicação",
  description: "Deliberação das multiplicações pela Secretaria",
};

export default function MultiplicacoesSecretariaPage() {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <Suspense fallback={<LoadingBox />}>
        <MultiplicacoesSecretariaScreen />
      </Suspense>
    </ProtectedRoute>
  );
}
