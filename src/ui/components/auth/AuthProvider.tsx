/**
 * AuthProvider - Componente wrapper para gerenciar autenticação
 *
 * Registra a subscription do Supabase onAuthStateChange uma única vez
 * na aplicação e sincroniza o estado do Redux com a sessão do usuário.
 *
 * O callback de autenticação precisa retornar rápido: consultas ao Supabase
 * dentro dele podem travar o lock da sessão e impedir login, carregamento
 * das telas e logout.
 *
 * Deve ser colocado no root da aplicação, dentro do ProviderStore.
 */
"use client";

import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/shared/supabase/client";
import { getLoggedUser } from "@/app/actions/auth";
import { setLoggedUser, clearLoggedUser } from "@/ui/stores/features/loggedUserSlice";
import { setAuthError, setAuthInitialized } from "@/ui/stores/features/authSessionSlice";
import type { AuthChangeEvent } from "@supabase/supabase-js";

const AUTH_BOOTSTRAP_TIMEOUT_MS = 12000;
const AUTH_SESSION_ERROR_MESSAGE =
    "Não foi possível carregar os dados da sua sessão.";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const supabase = createClient();
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname();
    const pathnameRef = useRef(pathname);
    const syncGenerationRef = useRef(0);

    pathnameRef.current = pathname;

    useEffect(() => {
        let cancelled = false;
        let bootstrapCompleted = false;
        let bootstrapTimeoutId = 0;

        const markBootstrapCompleted = () => {
            bootstrapCompleted = true;
            window.clearTimeout(bootstrapTimeoutId);
        };

        const syncLoggedUser = async () => {
            const generation = ++syncGenerationRef.current;

            try {
                const loggedUserData = await getLoggedUser();
                if (cancelled || generation !== syncGenerationRef.current) {
                    return;
                }

                if (loggedUserData) {
                    dispatch(setLoggedUser(loggedUserData));
                } else {
                    dispatch(clearLoggedUser());
                }

                dispatch(setAuthInitialized());
                markBootstrapCompleted();
            } catch (error) {
                if (cancelled || generation !== syncGenerationRef.current) {
                    return;
                }

                console.error("Auth session bootstrap error:", error);
                dispatch(clearLoggedUser());
                dispatch(setAuthError(AUTH_SESSION_ERROR_MESSAGE));
                markBootstrapCompleted();
            }
        };

        const scheduleSync = () => {
            window.setTimeout(() => {
                if (!cancelled) {
                    void syncLoggedUser();
                }
            }, 0);
        };

        bootstrapTimeoutId = window.setTimeout(() => {
            if (!cancelled && !bootstrapCompleted) {
                dispatch(setAuthError(AUTH_SESSION_ERROR_MESSAGE));
            }
        }, AUTH_BOOTSTRAP_TIMEOUT_MS);

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event: AuthChangeEvent, session) => {
                if (event === "PASSWORD_RECOVERY" && session?.user) {
                    if (pathnameRef.current !== "/redefinir-senha") {
                        router.push("/redefinir-senha");
                    }
                    return;
                }

                if (event === "SIGNED_OUT") {
                    syncGenerationRef.current += 1;
                    dispatch(clearLoggedUser());
                    dispatch(setAuthInitialized());
                    markBootstrapCompleted();
                    return;
                }

                if (
                    event === "SIGNED_IN" ||
                    event === "INITIAL_SESSION" ||
                    event === "TOKEN_REFRESHED" ||
                    event === "USER_UPDATED"
                ) {
                    scheduleSync();
                }
            },
        );

        scheduleSync();

        return () => {
            cancelled = true;
            window.clearTimeout(bootstrapTimeoutId);
            subscription.unsubscribe();
        };
    }, [supabase, dispatch, router]);

    return <>{children}</>;
}
