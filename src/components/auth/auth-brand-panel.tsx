
"use client";

import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Image from "next/image";
import AuthIllustration from "./auth-illustration";

interface AuthBrandPanelProps {
  heading?: string;
  description?: string;
}

export default function AuthBrandPanel({
  heading = "Welcome to Nestfinity",
  description = "Sign up and start connecting with your world.",
}: AuthBrandPanelProps) {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        height: "100%",
        minHeight: { xs: 280, sm: 320, md: 650 },
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: { xs: 3, sm: 4, md: 4.5, lg: 5 },
        color:
          mode === "light"
            ? theme.palette.text.primary
            : theme.palette.common.white,
        background:
          mode === "light"
            ? "linear-gradient(155deg, #fffaf2 0%, #fff0d9 60%, #ffe0ae 100%)"
            : "linear-gradient(155deg, #120802 0%, #211307 65%, #38210c 100%)",
        "&::before": {
          content: '""',
          position: "absolute",
          width: { xs: 220, md: 340 },
          height: { xs: 220, md: 340 },
          border: `1px solid ${mode === "light" ? "rgba(255,194,68,0.28)" : "rgba(255,194,68,0.2)"}`,
          borderRadius: "50%",
          top: -150,
          right: -120,
          zIndex: -1,
        },
        "&::after": {
          content: '""',
          position: "absolute",
          width: "120%",
          height: 170,
          bottom: -125,
          left: "-10%",
          borderTop: `1px solid ${mode === "light" ? "rgba(255,194,68,0.4)" : "rgba(255,194,68,0.25)"}`,
          borderRadius: "50%",
          transform: "rotate(-8deg)",
          zIndex: -1,
        },
      }}
    >
      {/* Brand identity */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Image
          src="/images/logo.png"
          alt="Nestfinity logo"
          width={64}
          height={64}
          priority
          style={{
            width: 64,
            height: 64,
            objectFit: "contain",
            borderRadius: "50%",
          }}
        />

        <Typography
          variant="h5"
          fontWeight={800}
          letterSpacing="-0.04em"
          sx={{ fontSize: { xs: "1.35rem", sm: "1.65rem" } }}
        >
          Nestfinity
        </Typography>
      </Box>

      {/* Welcome copy */}
      <Box
        sx={{
          mt: { xs: 3, md: 5 },
          alignSelf: "stretch",
        }}
      >
        <Typography
          variant="h3"
          fontWeight={800}
          letterSpacing="-0.045em"
          lineHeight={1.08}
          sx={{
            fontSize: {
              xs: "1.8rem",
              sm: "2.2rem",
              md: "2.35rem",
              lg: "2.65rem",
            },
            maxWidth: 390,
          }}
        >
          {heading}
        </Typography>

        <Typography
          sx={{
            mt: 1.5,
            maxWidth: 350,
            fontSize: { xs: "0.9rem", sm: "1rem", md: "1.05rem" },
            lineHeight: 1.65,
            color:
              mode === "light"
                ? "rgba(37, 24, 12, 0.82)"
                : "rgba(255, 239, 213, 0.85)",
          }}
        >
          {description}
        </Typography>
      </Box>

      {/* Signature illustration */}
      <Box
        sx={{
          mt: { xs: 1, md: 2 },
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <AuthIllustration
          maxWidth={440}
        />
      </Box>
    </Box>
  );
}
