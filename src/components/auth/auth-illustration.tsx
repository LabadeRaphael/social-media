
import Image from "next/image";
import { Box } from "@mui/material";

interface AuthIllustrationProps {
  maxWidth?: number;
}

export default function AuthIllustration({
  maxWidth = 390,
}: AuthIllustrationProps) {
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth,
        mx: "auto",
        position: "relative",
        aspectRatio: "3 / 2",
      }}
    >
      <Image
        src="/images/nestfinity-chat-illustration.png"
        alt="Nestfinity messaging illustration"
        fill
        priority
        sizes="(max-width: 600px) 85vw, (max-width: 900px) 40vw, 390px"
        style={{
          objectFit: "contain",
        }}
      />
    </Box>
  );
}
