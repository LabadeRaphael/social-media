import type { FileCardProps } from "@/types/file-card";
import { Box, Typography } from "@mui/material";
import { FileIcon } from "lucide-react";
import Image from "next/image";

const FileCard = ({
  mediaUrl,
  fileName,
  theme,
  sx = {},
}: FileCardProps) => {
  const getFileType = (name?: string | null) => {
    const ext = name?.split(".").pop()?.toLowerCase();

    if (!ext) return "unknown";
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return "image";
    if (["mp3", "wav", "ogg"].includes(ext)) return "audio";
    if (["mp4", "mov", "webm"].includes(ext)) return "video";
    if (["pdf", "docx"].includes(ext)) return "pdf";

    return "other";
  };

  const fileType = getFileType(fileName);

  if (!mediaUrl) {
    return (
      <Box sx={{ textAlign: "center", ...sx }}>
        <FileIcon size={48} />
        <Typography variant="subtitle2">
          Preview Not Available
        </Typography>
      </Box>
    );
  }

  switch (fileType) {

    case "image":
      return (
        <Box sx={{ width: "100%", height: "100%", ...sx }}>
          <Image
            src={mediaUrl}
            alt={fileName ?? "File preview"}
            width={500}
            height={500}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
            unoptimized
          />
        </Box>
      );

    case "audio":
      return (
        <audio controls style={{ width: "100%" }}>
          <source src={mediaUrl} />
          Your browser does not support the audio element.
        </audio>
      );

    case "video":
      return (
        <video controls style={{ width: "100%", height: "100%" }}>
          <source src={mediaUrl} />
          Your browser does not support the video element.
        </video>
      );

    case "pdf":
      return (
        <Box
          sx={{
            textAlign: "center",
            color:
              theme.palette.mode === "light"
                ? theme.palette.secondary.contrastText
                : theme.palette.secondary.main,
            ...sx,
          }}
        >
          <FileIcon size={48} />
          <Typography variant="subtitle2">PDF Preview</Typography>
        </Box>
      );

    default:
      return (
        <Box sx={{ textAlign: "center", ...sx }}>
          <FileIcon size={48} />
          <Typography variant="subtitle2">
            Preview Not Available
          </Typography>
        </Box>
      );
  }
};

export default FileCard;