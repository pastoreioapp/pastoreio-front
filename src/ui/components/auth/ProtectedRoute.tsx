"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { hasRequiredRole } from "@/modules/controleacesso/domain/navigation";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { AuthSessionError } from "./AuthSessionError";

type Props = {
    children: React.ReactNode,
    allowedRoles?: readonly string[]
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
    const router = useRouter();
    const {
        loggedUser,
        userIsAuthenticated,
        authInitialized,
        authErro,
        retryAuthSession,
        runLogout,
    } = useAppAuthentication();
    const isAuthenticated = userIsAuthenticated();
    const hasLoggedUser = Boolean(loggedUser?.id);
    const requiresRoles = Boolean(allowedRoles && allowedRoles.length > 0);
    const hasSomeRole = requiresRoles
        ? hasRequiredRole(loggedUser?.perfis, allowedRoles)
        : true;
    const shouldRedirectUnauthorized =
        isAuthenticated && hasLoggedUser && requiresRoles && !hasSomeRole;
    const shouldRedirectToLogin = authInitialized && !authErro && !isAuthenticated;

    useEffect(() => {
        if (shouldRedirectUnauthorized) {
            router.replace("/nao-autorizado");
        }
    }, [router, shouldRedirectUnauthorized]);

    useEffect(() => {
        if (shouldRedirectToLogin) {
            router.replace("/login");
        }
    }, [router, shouldRedirectToLogin]);

    if (!authInitialized) {
        return <LoadingBox />;
    }

    if (authErro && !isAuthenticated) {
        return (
            <AuthSessionError
                message={authErro}
                onRetry={retryAuthSession}
                onLogout={runLogout}
            />
        );
    }

    if (!requiresRoles) {
        if (!isAuthenticated) return <LoadingBox />;

        return <>{children}</>;
    }

    if (!isAuthenticated || !hasLoggedUser) {
        return <LoadingBox />;
    }

    if (shouldRedirectUnauthorized) {
        return null;
    }

    return <>{children}</>;
}
