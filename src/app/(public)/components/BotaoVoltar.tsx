"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import { IconArrowLeft } from "@tabler/icons-react";

type Props = { children: React.ReactNode } & ({ href: string } | { onClick: () => void });

export function BotaoVoltar({ children, ...destino }: Props) {
    const props = {
        startIcon: <IconArrowLeft size={18} aria-hidden="true" />,
        sx: { alignSelf: "center", minHeight: 44, color: "text.secondary", borderRadius: 2 },
    };

    return "href" in destino ? (
        <Button {...props} component={Link} href={destino.href}>
            {children}
        </Button>
    ) : (
        <Button {...props} type="button" onClick={destino.onClick}>
            {children}
        </Button>
    );
}
