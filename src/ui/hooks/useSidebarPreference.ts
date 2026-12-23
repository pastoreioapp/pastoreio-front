"use client";

import { useEffect, useState } from "react";
import { useMediaQuery } from "@mui/material";
import { theme } from "@/ui/utils/theme";

export function useSidebarPreference(userId?: string) {
    const compactDesktop = useMediaQuery(theme.breakpoints.between("md", "lg"));
    const [preference, setPreference] = useState<boolean | null>(null);
    const key = userId ? `pastoreio:sidebar:v1:${userId}` : null;

    useEffect(() => {
        try {
            const saved = key && window.localStorage.getItem(key);
            setPreference(saved === "true" || saved === "false" ? saved === "true" : null);
        } catch {
            setPreference(null);
        }
    }, [key]);

    const collapsed = preference ?? compactDesktop;

    function toggleCollapsed() {
        const next = !collapsed;
        setPreference(next);
        if (!key) return;

        try {
            window.localStorage.setItem(key, String(next));
        } catch {
            // Se o navegador bloquear o armazenamento, a escolha vale nesta sessão.
        }
    }

    return { collapsed, toggleCollapsed };
}
