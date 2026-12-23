import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import { Logo } from "@/ui/components/ui/Logo";
import { PaisagemPublica } from "./components/PaisagemPublica";

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Box
            component="main"
            sx={{
                position: "relative",
                isolation: "isolate",
                minHeight: "100dvh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: { xs: 3, sm: 4 },
                px: 2,
                pt: 3,
                pb: { xs: 10, sm: 12 },
                "@media (max-height: 640px)": {
                    gap: 2,
                    pt: 2,
                    pb: { sm: 2 },
                },
            }}
        >
            <PaisagemPublica />
            <Box sx={{ zoom: { xs: 0.75, sm: 1, opacity: '70%' }, "@media (max-height: 640px)": { zoom: 0.7 } }}>
                <Logo variant="white" size={64} />
            </Box>
            <Card
                elevation={9}
                sx={{
                    width: "100%",
                    maxWidth: 464,
                    px: { xs: 3, sm: 5.5 },
                    py: { xs: 3.5, sm: 5 },
                    bgcolor: "background.paper",
                    borderRadius: { xs: 5, sm: 6 },
                    overflow: "visible",
                    "@media (max-height: 640px)": { py: 3 },
                }}
            >
                {children}
            </Card>
        </Box>
    );
}
