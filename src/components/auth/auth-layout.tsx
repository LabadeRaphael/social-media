
"use client";

import { ReactNode, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useTheme } from "@mui/material/styles";
import AOS from "aos";
import "aos/dist/aos.css";

import AuthBrandPanel from "./auth-brand-panel";
import AuthFormContainer from "./auth-form-container";

interface AuthLayoutProps {
  title: string;
  description?: string;
  brandHeading?: string;
  brandDescription?: string;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  description,
  brandHeading,
  brandDescription,
  children,
}: AuthLayoutProps) {
  const theme = useTheme();
  const mode = theme.palette.mode;

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: "ease-in-out",
      once: true,
    });
  }, []);

  return (
    <Container
      maxWidth="lg"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: { xs: 2, sm: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 1080,
          overflow: "hidden",
          borderRadius: { xs: 2, sm: 3 },
          backgroundColor:
            mode === "light"
              ? theme.palette.secondary.contrastText
              : theme.palette.primary.contrastText,
          border: `1px solid ${
            mode === "light"
              ? "rgba(90, 55, 20, 0.08)"
              : "rgba(255, 194, 68, 0.12)"
          }`,
          boxShadow:
            mode === "light"
              ? "0 18px 55px rgba(65, 39, 10, 0.12)"
              : "0 18px 55px rgba(0, 0, 0, 0.35)",
        }}
      >
        <Grid container>
          {/* Branding side */}
          <Grid item xs={12} md={6}>
            <AuthBrandPanel
              heading={brandHeading}
              description={brandDescription}
            />
          </Grid>

          {/* Form side */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: {
                xs: 3,
                sm: 4,
                md: 4,
                lg: 5,
              },
            }}
          >
            <Box
              sx={{
                width: "100%",
                py: { xs: 1, sm: 2 },
              }}
              data-aos="fade-left"
              data-aos-delay="150"
            >
              <AuthFormContainer
                title={title}
                description={description}
              >
                {children}
              </AuthFormContainer>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
}
