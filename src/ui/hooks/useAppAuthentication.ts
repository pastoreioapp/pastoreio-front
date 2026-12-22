"use client";

import { createClient } from "@/shared/supabase/client";
import type { UserLogin } from "@/modules/controleacesso/domain/types";
import { formatPhoneToE164 } from "@/ui/utils/validation";
import { useDispatch, useSelector } from "react-redux";
import {
  LoggedUserState,
  clearLoggedUser,
  setLoggedUser,
} from "@/ui/stores/features/loggedUserSlice";
import {
  resetAuthSession,
  setAuthError,
  setAuthInitialized,
  type AuthSessionState,
} from "@/ui/stores/features/authSessionSlice";
import { RootState } from "@/ui/stores";
import { useRouter } from "next/navigation";
import { getLoggedUser, signOut } from "@/app/actions/auth";

const CLIENT_SIGN_OUT_TIMEOUT_MS = 1500;
const AUTH_SESSION_ERROR_MESSAGE =
  "Não foi possível carregar os dados da sua sessão.";

export function useAppAuthentication() {
  const supabase = createClient();
  const dispatch = useDispatch();
  const router = useRouter();
  const loggedUser = useSelector<RootState>(
    (data) => data.loggedUser
  ) as LoggedUserState;
  const authSession = useSelector<RootState>(
    (data) => data.authSession
  ) as AuthSessionState;

  const runPasswordUserLogin = async (user: UserLogin): Promise<void> => {
    try {
      const loginType = user.loginType ?? "email";
      const loginValue =
        loginType === "phone"
          ? formatPhoneToE164(user.login.trim())
          : user.login.trim();

      const payload =
        loginType === "phone"
          ? { phone: loginValue, password: user.password }
          : { email: loginValue, password: user.password };

      const { data, error } = await supabase.auth.signInWithPassword(payload);

      if (error) throw error;

      if (data.user) {
        router.push("/dashboard");
      }
    } catch (error: unknown) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const runGoogleLogin = async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error: unknown) {
      console.error("Google login error:", error);
      throw error;
    }
  };

  const runUserRegister = async (
    login: string,
    password: string,
    fullName: string,
    loginType: "email" | "phone"
  ): Promise<void> => {
    try {
      const signUpPayload =
        loginType === "phone"
          ? {
              phone: login,
              password,
              options: {
                data: {
                  full_name: fullName,
                  name: fullName,
                },
              },
            }
          : {
              email: login,
              password,
              options: {
                data: {
                  full_name: fullName,
                  name: fullName,
                },
              },
            };

      const { data, error } = await supabase.auth.signUp(signUpPayload);

      if (error) throw error;

      if (data.user && !data.session) {
        const message =
          loginType === "phone"
            ? "Por favor, verifique seu telefone para confirmar a conta."
            : "Por favor, verifique seu email para confirmar a conta.";
        throw new Error(message);
      }

      if (data.user && data.session) {
        router.push("/dashboard");
      }
    } catch (error: unknown) {
      console.error("Register error:", error);
      throw error;
    }
  };

  const runResetPasswordForEmail = async (email: string): Promise<void> => {
    const redirectTo = `${window.location.origin}/api/auth/callback?next=/redefinir-senha`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
  };

  const runUpdatePassword = async (newPassword: string): Promise<void> => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  };

  const runLogout = async (): Promise<void> => {
    try {
      await signOut();
    } catch (error: unknown) {
      console.error("Logout error:", error);
    }

    dispatch(clearLoggedUser());

    try {
      await Promise.race([
        supabase.auth.signOut(),
        new Promise((resolve) => {
          window.setTimeout(resolve, CLIENT_SIGN_OUT_TIMEOUT_MS);
        }),
      ]);
    } catch (error: unknown) {
      console.error("Logout client error:", error);
    }

    window.location.assign("/login");
  };

  const retryAuthSession = async (): Promise<void> => {
    dispatch(resetAuthSession());

    try {
      const loggedUserData = await getLoggedUser();
      if (loggedUserData) {
        dispatch(setLoggedUser(loggedUserData));
      } else {
        dispatch(clearLoggedUser());
      }
      dispatch(setAuthInitialized());
    } catch (error: unknown) {
      console.error("Auth session retry error:", error);
      dispatch(clearLoggedUser());
      dispatch(setAuthError(AUTH_SESSION_ERROR_MESSAGE));
    }
  };

  const userIsAuthenticated = (): boolean =>
    !!loggedUser && !!loggedUser.id;

  return {
    runGoogleLogin,
    runPasswordUserLogin,
    runUserRegister,
    runResetPasswordForEmail,
    runUpdatePassword,
    runLogout,
    retryAuthSession,
    userIsAuthenticated,
    loggedUser,
    authInitialized: authSession.initialized,
    authErro: authSession.erro,
  };
}
