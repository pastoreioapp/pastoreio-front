"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { Sidebar } from "@/ui/components/sidebar/Sidebar";
import { Header } from "@/ui/components/header/Header";

export default function PrivateShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  return (
    <Box
      sx={{
        display: "flex",
        backgroundColor: "#F4F7FF",
        padding: { xs: "15px", sm: "20px", md: "27px 50px" },
        gap: "27px",
      }}
    >
      <Sidebar mobileOpen={mobileOpen} onDrawerToggle={handleDrawerToggle} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          width: {
            xs: "calc(100vw - 30px)",
            sm: "calc(100vw - 40px)",
            md: "calc(100vw - 391px)",
          },
          minHeight: {
            xs: "calc(100vh - 30px)",
            md: "calc(100vh - 54px)",
          },
          gap: "27px",
        }}
      >
        <Header onMenuClick={handleDrawerToggle} />
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E9EDF5",
            borderRadius: "24px",
            boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(94, 121, 179, 0.08)",
            padding: { xs: "20px", sm: "30px", md: "40px" },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
