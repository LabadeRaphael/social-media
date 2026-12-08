"use client";

import {
    Suspense,
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Box,
    Button,
    Stack,
    Typography,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import { useRouter, useSearchParams } from "next/navigation";

import {
    ShieldCheck,
    CircleAlert,
    RefreshCw,
    ArrowLeft,
} from "lucide-react";

import VerificationLoader from "@/components/verification-loader";
import AuthLayout from "@/components/auth/auth-layout";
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

function VerifyEmailChangeContent() {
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

    const handleVerification = useCallback(
        async (verificationToken: string) => {
            setStatus("checking");
            setErrorMessage("");

            try {
                const response =
                    await verifyEmailChange(verificationToken);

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
        },
        []
    );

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
    }, [token, handleVerification]);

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
        <AuthLayout
            title={statusContent.title}
            description={statusContent.description}
            brandHeading="Your account, your identity."
            brandDescription="Keeping your email address up to date helps protect your Nestfinity account and ensures you stay connected."
        >
            <Stack
                spacing={2.5}
                alignItems="center"
                textAlign="center"
                width="100%"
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
                {isSuccess && (
                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={() =>
                            router.replace(
                                "/auth/login?reason=email-changed"
                            )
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

                {/* Pending confirmation */}
                {isPending && (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            maxWidth: 420,
                            lineHeight: 1.7,
                        }}
                    >
                        Please check your other email inbox and
                        complete the remaining confirmation to
                        finish updating your account email.
                    </Typography>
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
                                startIcon={
                                    <RefreshCw size={17} />
                                }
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
                                router.replace(
                                    "/dashboard/chats?setActiveView=settings"
                                )
                            }
                            startIcon={
                                <ArrowLeft size={17} />
                            }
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
        </AuthLayout>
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

export default function VerifyEmailChangePage() {
    return (
        <Suspense fallback={<VerificationFallback />}>
            <VerifyEmailChangeContent />
        </Suspense>
    );
}

