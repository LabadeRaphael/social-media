import type { SxProps, Theme } from "@mui/material";

export interface FileCardProps {
  mediaUrl: string | null;
  fileName: string | null;
  theme: Theme;
  sx?: SxProps<Theme>;
}