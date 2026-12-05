
"use client";

import {
  Box,
  Stack,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";

import { Sun, Moon, Laptop } from "lucide-react";
import { useThemeMode } from "./themeprovider";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
] as const;

export default function AppearanceSettings() {
  const { mode, setMode } = useThemeMode();

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="subtitle1" fontWeight={750}>
          Theme preference
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Choose how Nestfinity looks on your device.
        </Typography>
      </Box>

      <ToggleButtonGroup
        exclusive
        fullWidth
        value={mode}
        onChange={(_, nextMode) => {
          if (nextMode) setMode(nextMode);
        }}
        aria-label="Theme preference"
        sx={{
          gap: 1.5,
          "& .MuiToggleButtonGroup-grouped": {
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "12px !important",
            margin: 0,
          },
        }}
      >
        {themes.map(({ value, label, icon: Icon }) => (
          <ToggleButton
            key={value}
            value={value}
            sx={{
              py: 2,
              display: "flex",
              flexDirection: "column",
              gap: 1,
              textTransform: "none",
              color: "text.secondary",
              "&.Mui-selected": {
                color: "primary.main",
                bgcolor: "action.selected",
                borderColor: "primary.main",
              },
            }}
          >
            <Icon size={21} />
            <Typography variant="body2" fontWeight={650}>
              {label}
            </Typography>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );
}
