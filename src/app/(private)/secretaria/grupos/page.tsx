import { Suspense } from "react";
import type { Metadata } from "next";
import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { GruposScreen } from "./components/GruposScreen";

export const metadata: Metadata = {
  title: "Gerenciar grupos",
  description: "Estrutura hierárquica de grupos e organograma da igreja",
};

export default function GruposSecretariaPage() {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <Suspense fallback={<LoadingBox />}>
        <GruposScreen />
      </Suspense>
    </ProtectedRoute>
  );
}