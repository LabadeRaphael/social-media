
"use client";

import Image from "next/image";
import { Box, Stack } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";

export default function VerificationLoader() {
    const theme = useTheme();
    const gold = theme.palette.primary.main;

    return (
        <Box
            sx={{
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Stack alignItems="center" spacing={3} sx={{ px: 3 }}>
                <Box
                    sx={{
                        position: "relative",
                        width: 72,
                        height: 72,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",

                        "&::before": {
                            content: '""',
                            position: "absolute",
                            inset: 0,
                            borderRadius: "50%",
                            border: `2px solid ${alpha(gold, 0.16)}`,
                        },

                        "&::after": {
                            content: '""',
                            position: "absolute",
                            inset: 0,
                            borderRadius: "50%",
                            border: "2px solid transparent",
                            borderTopColor: gold,
                            borderRightColor: alpha(gold, 0.35),
                            animation: "verification-orbit 1.8s linear infinite",
                        },

                        "@keyframes verification-orbit": {
                            to: { transform: "rotate(360deg)" },
                        },

                        "@media (prefers-reduced-motion: reduce)": {
                            "&::after": { animation: "none" },
                        },
                    }}
                >
                    <Box
                        sx={{
                            width: 54,
                            height: 54,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: "background.paper",
                            boxShadow: `0 4px 24px ${alpha(gold, 0.16)}`,
                            animation: "verification-pulse 2s ease-in-out infinite",

                            "@keyframes verification-pulse": {
                                "0%, 100%": {
                                    transform: "scale(1)",
                                    opacity: 1,
                                },
                                "50%": {
                                    transform: "scale(0.94)",
                                    opacity: 0.85,
                                },
                            },

                            "@media (prefers-reduced-motion: reduce)": {
                                animation: "none",
                            },
                        }}
                    >
                        <Image
                            src="/logo.png"
                            alt="Nestfinity logo"
                            width={40}
                            height={40}
                            priority
                            style={{
                                borderRadius: "50%",
                                objectFit: "cover",
                            }}
                        />
                    </Box>
                </Box>
            </Stack>
        </Box>
    );
}
