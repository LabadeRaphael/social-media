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
  useTheme,
} from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  CircleAlert,
  ArrowLeft,
} from "lucide-react";

import AuthLayout from "@/components/auth/auth-layout";
import { useVerifyRecoverAccount } from "@/react-query/user-hook";
import VerificationLoader from "@/components/verification-loader";

type VerificationStatus =
  | "checking"
  | "success"
  | "error"
  | "missing";

const getErrorMessage = (error: any) => {
  const message =
    error?.response?.data?.message ??
    error?.data?.message ??
    error?.message;

  return Array.isArray(message)
    ? message.join(", ")
    : message || "Recovery link expired or invalid.";
};

function VerificationFallback() {
  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <VerificationLoader />
    </Box>
  );
}

function VerifyRecoverAccountContent() {
  const router = useRouter();
  const theme = useTheme();
  const mode = theme.palette.mode;

  const isDark = mode === "dark";
  const accentColor = theme.palette.primary.main;
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const { mutateAsync } = useVerifyRecoverAccount();

  const [status, setStatus] =
    useState<VerificationStatus>("checking");

  const [errorMessage, setErrorMessage] = useState("");

  const processedToken = useRef<string | null>(null);

  const handleVerification = useCallback(async () => {
    if (!token) {
      setStatus("missing");
      return;
    }

    if (processedToken.current === token) return;

    processedToken.current = token;

    setStatus("checking");
    setErrorMessage("");

    try {
      const response = await mutateAsync(token);

      if (response?.status === false) {
        setErrorMessage(
          response.message || "Unable to verify your recovery link."
        );
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setStatus("error");
    }
  }, [token, mutateAsync]);

  useEffect(() => {
    void handleVerification();
  }, [handleVerification]);

  useEffect(() => {
    if (status !== "success") return;

    const timer = setTimeout(() => {
      router.replace("/auth/login");
    }, 2000);

    return () => clearTimeout(timer);
  }, [status, router]);

  const isChecking = status === "checking";
  const isSuccess = status === "success";
  const hasFailed = status === "error" || status === "missing";

  const statusColor = isSuccess
    ? isDark
      ? accentColor
      : theme.palette.success.main
    : hasFailed
      ? theme.palette.error.main
      : accentColor;

  const title = isChecking
    ? "Verifying your recovery link"
    : isSuccess
      ? "Account recovered successfully!"
      : status === "missing"
        ? "Invalid recovery link"
        : "Recovery verification failed";

  const description = isChecking
    ? "Please wait while we verify your account recovery request."
    : isSuccess
      ? "Your account recovery has been completed successfully."
      : status === "missing"
        ? "The recovery token is missing from this link."
        : errorMessage;

  const StatusIcon = isSuccess ? ShieldCheck : CircleAlert;

  return (
    <AuthLayout
      title="Account Recovery"
      description="Complete your account recovery securely."
      brandHeading="Welcome back to Nestfinity."
      brandDescription="Your account and conversations are ready for you. Reconnect with the people who matter."
    >
      <Stack
        spacing={2}
        alignItems="center"
        textAlign="center"
        width="100%"
        maxWidth={380}
        mx="auto"
      >
        {isChecking ? (
          <VerificationLoader />
        ) : (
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
            <StatusIcon size={48} />
          </Box>
        )}

        <Typography variant="h5" fontWeight={700}>
          {title}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ lineHeight: 1.7 }}
        >
          {description}
        </Typography>

        {isChecking && (
          <Typography variant="caption" color="text.secondary">
            This may take a moment...
          </Typography>
        )}

        {isSuccess && (
          <Typography variant="body2" color="text.secondary">
            Redirecting you to login in 2 seconds...
          </Typography>
        )}

        {hasFailed && (
          <>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              Please request a new account recovery link if your
              current link has expired.
            </Typography>

            <Button
              variant="contained"
              startIcon={<ArrowLeft size={18} />}
              onClick={() => router.replace("/auth/login")}
              sx={{
                mt: 1,
                py: 1.2,
                px: 3,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Back to login
            </Button>
          </>
        )}
      </Stack>
    </AuthLayout>
  );
}

export default function VerifyRecoverAccountPage() {
  return (
    <Suspense fallback={<VerificationFallback />}>
      <VerifyRecoverAccountContent />
    </Suspense>
  );
}
