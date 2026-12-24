"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import {
    getAccessibleRouteConfigs,
    hasRequiredRole,
} from "@/modules/controleacesso/domain/navigation";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { AuthSessionError } from "./AuthSessionError";

type Props = {
    children: React.ReactNode,
    allowedRoles?: readonly string[]
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
    const router = useRouter();
    const pathname = usePathname();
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
    const primeiraRotaPermitida = getAccessibleRouteConfigs(loggedUser?.perfis)[0]?.href;
    const destinoRecusa =
        pathname === "/dashboard"
            ? (primeiraRotaPermitida ?? "/nao-autorizado")
            : "/nao-autorizado";

    useEffect(() => {
        if (shouldRedirectUnauthorized) {
            router.replace(destinoRecusa);
        }
    }, [router, shouldRedirectUnauthorized, destinoRecusa]);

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
