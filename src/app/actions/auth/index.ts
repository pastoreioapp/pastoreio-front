"use server";

import type { LoggedUserResponse } from "@/modules/controleacesso/domain/types";
import { getCurrentUser, signOutUser } from "@/modules/controleacesso/application/auth.service";
import { createClient } from "@/shared/supabase/server";

export async function getLoggedUser(): Promise<LoggedUserResponse | null> {
    const supabase = await createClient();
    return getCurrentUser(supabase);
}

export async function signOut(): Promise<void> {
    const supabase = await createClient();
    await signOutUser(supabase);
}
