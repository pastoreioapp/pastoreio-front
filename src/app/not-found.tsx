"use client";

import Image from "next/image";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { poppins } from "@/ui/utils/fonts";
import PublicLayout from "./(public)/layout";
import { PainelPublico } from "./(public)/components/PainelPublico";
import { botaoPrimarioSx } from "./(public)/components/estilos";

export default function NotFound() {
    return (
        <PublicLayout>
            {/* "404" com a ovelha no lugar do zero. */}
            <Box
                aria-hidden="true"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    mb: { xs: 2, sm: 3 },
                    color: "primary.main",
                    fontFamily: poppins.style.fontFamily,
                    fontSize: { xs: "5.5rem", sm: "7.5rem" },
                    fontWeight: 700,
                    lineHeight: 1,
                    "& img": { width: "auto", height: { xs: 160, sm: 208 } },
                    "@media (max-height: 640px)": {
                        mb: 1,
                        fontSize: "4rem",
                        "& img": { height: 112 },
                    },
                }}
            >
                <span>4</span>
                <Image src="/images/icons/ovelha-not-found.svg" alt="" width={162} height={208} priority />
                <span>4</span>
            </Box>
            <PainelPublico
                titulo="Página não encontrada"
                descricao="Ela pode ter sido movida ou não existe mais."
            >
                <Button fullWidth component={Link} href="/dashboard" variant="contained" sx={botaoPrimarioSx}>
                    Voltar ao início
                </Button>
            </PainelPublico>
        </PublicLayout>
    );
}
