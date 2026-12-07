
import { Box, Typography } from "@mui/material";
import { ReactNode } from "react";

interface AuthFormContainerProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export default function AuthFormContainer({
  title,
  description,
  children,
}: AuthFormContainerProps) {
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 440,
        mx: "auto",
      }}
    >
      <Typography
        variant="h4"
        fontWeight={800}
        letterSpacing="-0.04em"
        sx={{
          fontSize: {
            xs: "1.55rem",
            sm: "1.8rem",
            md: "1.9rem",
          },
          mb: 1,
        }}
      >
        {title}
      </Typography>

      {description && (
        <Typography
          color="text.secondary"
          sx={{
            mb: 3,
            fontSize: { xs: "0.9rem", sm: "0.98rem" },
            lineHeight: 1.55,
          }}
        >
          {description}
        </Typography>
      )}

      {children}
    </Box>
  );
}
