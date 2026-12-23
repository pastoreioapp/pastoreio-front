"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/ui/components/sidebar/Sidebar";
import { getCurrentPage } from "@/ui/components/sidebar/MenuItems";
import { Header } from "@/ui/components/header/Header";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { PageBanner } from "./PageBanner";
import { getBannerContent } from "./getBannerContent";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export function PrivateShell({ children }: { children: ReactNode }) {
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { loggedUser } = useAppAuthentication();
  const currentPage = getCurrentPage(pathname, loggedUser?.perfis);

  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  return (
    <Box
      sx={{
        "--shell-gap": theme.spacing(3),
        display: "flex",
        minHeight: "100dvh",
        backgroundColor: theme.palette.surface.page,
        px: { xs: 2, sm: 2.5, md: 3, lg: 6 },
        py: { xs: 2, sm: 2.5, md: "var(--shell-gap)" },
        gap: "var(--shell-gap)",
      }}
    >
      <Sidebar
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minWidth: 0,
          gap: "var(--shell-gap)",
        }}
      >
        <Header
          isMobile={isMobile}
          mobileOpen={mobileOpen}
          onMenuClick={() => setMobileOpen(true)}
        />
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.border.header}`,
            borderRadius: "24px",
            boxShadow: `0 1px 2px ${alpha(theme.palette.shadow, 0.04)}, 0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,
          }}
        >
          {currentPage && (
            <PageBanner {...getBannerContent(currentPage, loggedUser?.nome)} />
          )}
          <Box
            sx={{
              position: "relative",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              minHeight: 0,
              // Sobe sobre o banner, deixando a paisagem aparecer nas laterais.
              mt: currentPage ? { xs: -6, md: -9 } : 0,
              mx: { xs: 1, sm: 1.5, md: 3 },
              px: { xs: 1.5, sm: 2, md: 2 },
              pt: { xs: 2.5, md: 3 },
              pb: { xs: 2.5, sm: 4, md: 5 },
              backgroundColor: theme.palette.background.paper,
              borderRadius: "16px 16px 0 0",
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
