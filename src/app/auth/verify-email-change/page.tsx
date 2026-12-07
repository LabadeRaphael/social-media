
"use client";

import {
    Suspense,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Box,
    Button,
    Container,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

import AOS from "aos";
import "aos/dist/aos.css";

import {
    ShieldCheck,
    CircleAlert,
    RefreshCw,
    ArrowLeft,
} from "lucide-react";

import VerificationLoader from "@/components/verification-loader";
import { verifyEmailChange } from "@/api/user";

type VerificationStatus =
    | "checking"
    | "success"
    | "pending"
    | "error"
    | "missing";

const getErrorMessage = (error: unknown): string => {
    const err = error as {
        message?: string | string[];
        response?: {
            data?: {
                message?: string | string[];
            };
        };
    };

    const message =
        err?.response?.data?.message ?? err?.message;

    if (Array.isArray(message)) {
        return message.join(", ");
    }

    return typeof message === "string"
        ? message
        : "We couldn't verify your email change. Please try again.";
};

function VerifyRecoverAccountContent() {
    const theme = useTheme();
    const mode = theme.palette.mode;

    const router = useRouter();
    const searchParams = useSearchParams();

    const token = searchParams.get("token");

    const [status, setStatus] =
        useState<VerificationStatus>("checking");

    const [errorMessage, setErrorMessage] =
        useState("");

    // Prevent duplicate requests in React Strict Mode.
    const processedToken = useRef<string | null>(null);

    const isDark = mode === "dark";
    const accentColor = theme.palette.primary.main;

    const handleVerification = async (
        verificationToken: string
    ) => {
        setStatus("checking");
        setErrorMessage("");

        try {
            const response = await verifyEmailChange(verificationToken);
            console.log("Verification response:", response.data);
            console.log("Completed:", response.completed);
            console.log("Completed type:", typeof response.completed);
            if (response.completed) {
                setStatus("success");
            } else {
                setStatus("pending");
            }

            setErrorMessage(response.message || "");
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
            setStatus("error");
        }
    };

    useEffect(() => {
        AOS.init({
            duration: 800,
            easing: "ease-in-out",
            once: true,
        });
    }, []);

    useEffect(() => {
        if (!token) {
            setStatus("missing");
            return;
        }

        if (processedToken.current === token) {
            return;
        }

        processedToken.current = token;

        handleVerification(token);
    }, [token]);

    const handleRetry = () => {
        if (!token) return;

        processedToken.current = token;

        handleVerification(token);
    };

    const isChecking = status === "checking";
    const isSuccess = status === "success";
    const isPending = status === "pending";
    const hasFailed =
        status === "error" || status === "missing";

    const getStatusContent = () => {
        if (isChecking) {
            return {
                icon: <VerificationLoader />,
                title: "Verifying your email change",
                description:
                    "Please wait while we securely confirm your new email address.",
            };
        }

        if (isSuccess) {
            return {
                icon: <ShieldCheck size={48} />,
                title: "Email changed successfully!",
                description:
                    "Both email addresses have been confirmed. Your Nestfinity account email has been successfully updated.",
            };
        }

        if (isPending) {
            return {
                icon: <ShieldCheck size={48} />,
                title: "Confirmation received",
                description:
                    errorMessage ||
                    "This email address has been confirmed. The email change is waiting for confirmation from the other email address.",
            };
        }

        if (status === "missing") {
            return {
                icon: <CircleAlert size={48} />,
                title: "Verification link missing",
                description:
                    "We couldn't find a verification token in this link. Please check your email and use the correct verification link.",
            };
        }

        return {
            icon: <CircleAlert size={48} />,
            title: "Email change unsuccessful",
            description: errorMessage,
        };
    };

    const statusContent = getStatusContent();

    const statusColor = isSuccess
        ? isDark
            ? accentColor
            : theme.palette.success.main
        : hasFailed
            ? theme.palette.error.main
            : accentColor;

    return (
        <Container
            maxWidth="lg"
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: { xs: 2, sm: 3, md: 4 },
                py: { xs: 3, sm: 4 },
            }}
        >
            <Paper
                data-aos="fade-up"
                data-aos-duration="800"
                elevation={3}
                sx={{
                    borderRadius: { xs: 1, sm: 2 },
                    overflow: "hidden",
                    width: { xs: "100%", sm: "90%", md: "80%", lg: 900 },
                    maxWidth: "100%",
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
                }}
            >
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "5fr 7fr",
                        },
                        minHeight: { md: 530 },
                    }}
                >
                    {/* Branding section */}
                    <Box
                        sx={{
                            backgroundColor: isDark
                                ? theme.palette.text.primary
                                : theme.palette.primary.contrastText,
                            color: isDark
                                ? theme.palette.background.default
                                : theme.palette.background.paper,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            p: { xs: 3, sm: 4, md: 5 },
                        }}
                    >
                        <Box>
                            <Image
                                src="/logo.png"
                                alt="Nestfinity logo"
                                width={70}
                                height={70}
                                priority
                                style={{
                                    borderRadius: "50%",
                                }}
                            />

                            <Typography
                                variant="h3"
                                fontWeight="bold"
                                sx={{
                                    fontSize: {
                                        xs: "1.5rem",
                                        sm: "1.8rem",
                                        md: "2rem",
                                    },
                                    mt: 2,
                                    mb: 1,
                                }}
                            >
                                Nestfinity
                            </Typography>

                            <Typography
                                variant="body1"
                                sx={{
                                    fontSize: {
                                        xs: "0.85rem",
                                        sm: "0.95rem",
                                    },
                                    opacity: 0.85,
                                }}
                            >
                                Your account security starts
                                with a verified email address.
                            </Typography>
                        </Box>
                    </Box>

                    {/* Email change verification section */}
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            backgroundColor: isDark
                                ? theme.palette.primary.contrastText
                                : theme.palette.secondary.contrastText,
                            p: {
                                xs: 3,
                                sm: 4,
                                md: 5,
                            },
                        }}
                    >
                        <Stack
                            spacing={2.5}
                            alignItems="center"
                            textAlign="center"
                        >
                            {/* Status icon */}
                            <Box
                                sx={{
                                    width: 88,
                                    height: 88,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: statusColor,
                                    backgroundColor: isSuccess
                                        ? isDark
                                            ? "rgba(255,194,68,0.12)"
                                            : theme.palette.success.light
                                        : hasFailed
                                            ? theme.palette.error.light
                                            : "rgba(255,194,68,0.12)",
                                }}
                            >
                                {statusContent.icon}
                            </Box>

                            {/* Status information */}
                            <Box>
                                <Typography
                                    variant="h4"
                                    fontWeight="bold"
                                    sx={{
                                        fontSize: {
                                            xs: "1.35rem",
                                            sm: "1.55rem",
                                            md: "1.75rem",
                                        },
                                        mb: 1,
                                    }}
                                >
                                    {statusContent.title}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        lineHeight: 1.8,
                                        maxWidth: 420,
                                        mx: "auto",
                                    }}
                                >
                                    {statusContent.description}
                                </Typography>
                            </Box>

                            {/* Loading information */}
                            {isChecking && (
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    This should only take a moment...
                                </Typography>
                            )}

                            {/* Successful verification */}
                            {status === "success" && (
                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    onClick={() =>
                                        router.replace("/auth/login?reason=email-changed")
                                    }
                                    sx={{
                                        mt: 1,
                                        py: 1.3,
                                        borderRadius: 2,
                                        fontWeight: "bold",
                                        textTransform: "none",
                                    }}
                                >
                                    Continue to Login
                                </Button>
                            )}

                            {/* Failed verification */}
                            {hasFailed && (
                                <Stack
                                    spacing={2}
                                    width="100%"
                                    sx={{ mt: 1 }}
                                >
                                    {status === "error" && token && (
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            onClick={handleRetry}
                                            disabled={isChecking}
                                            startIcon={<RefreshCw size={17} />}
                                            sx={{
                                                py: 1.2,
                                                borderRadius: 2,
                                                fontWeight: "bold",
                                                textTransform: "none",
                                            }}
                                        >
                                            Try verification again
                                        </Button>
                                    )}

                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        onClick={() =>
                                            router.push("/dashboard/chats?setActiveView=settings")
                                        }
                                        startIcon={<ArrowLeft size={17} />}
                                        sx={{
                                            py: 1.2,
                                            borderRadius: 2,
                                            borderColor: accentColor,
                                            color: "text.primary",
                                            textTransform: "none",
                                        }}
                                    >
                                        Back to Account Settings
                                    </Button>
                                </Stack>
                            )}

                            {/* Footer */}
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ pt: 1 }}
                            >
                                © {new Date().getFullYear()} Nestfinity.
                                All rights reserved.
                            </Typography>
                        </Stack>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
}

function VerificationFallback() {
    const theme = useTheme();

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: theme.palette.background.default,
            }}
        >
            <VerificationLoader />
        </Box>
    );
}

export default function VerifyRecoverAccountPage() {
    return (
        <Suspense fallback={<VerificationFallback />}>
            <VerifyRecoverAccountContent />
        </Suspense>
    );
}
