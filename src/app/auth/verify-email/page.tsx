"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ShieldCheck,
  CircleAlert,
  RefreshCw,
  ArrowLeft,
  Mail,
} from "lucide-react";

import {
  useVerifyEmail,
  useResendVerification,
} from "@/react-query/user-hook";

import VerificationLoader from "@/components/verification-loader";
import AuthLayout from "@/components/auth/auth-layout";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";

// Email validation
const ResendSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
});

type VerificationStatus =
  | "checking"
  | "success"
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
    : "We couldn't verify your email. Please try again.";
};

function VerifyEmailContent() {


  const theme = useTheme();

  const mode = theme.palette.mode;
  const router = useRouter();

  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const verifyEmailMutation = useVerifyEmail();
  const resendVerificationMutation = useResendVerification();

  const [status, setStatus] =
    useState<VerificationStatus>("checking");

  const [errorMessage, setErrorMessage] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  // Prevent duplicate verification requests in React Strict Mode.
  const processedToken = useRef<string | null>(null);

  const isDark = mode === "dark";
  const accentColor = theme.palette.primary.main;
  useEffect(() => {
    console.log("VERIFY EMAIL COMPONENT MOUNTED");

    return () => {
      console.log("VERIFY EMAIL COMPONENT UNMOUNTED");
    };
  }, []);
  // const handleVerification = (verificationToken: string) => {
  //   setStatus("checking");
  //   setErrorMessage("");

  //   verifyEmailMutation.mutate(verificationToken, {
  //     onSuccess: (data) => {
  //       console.log("PAGE-LEVEL SUCCESS:", data);
  //       setStatus("success");
  //       console.log("SUCCESS STATE SET");
  //     },

  //     onError: (error) => {
  //       console.log("VERIFICATION ERROR CALLBACK:", error);
  //       const message = getErrorMessage(error);

  //       setErrorMessage(message);
  //       setStatus("error");
  //     },

  //     onSettled: (data, error) => {
  //       console.log("ON SETTLED:", { data, error });
  //     },
  //   });
  // };
  const handleVerification = async (verificationToken: string) => {
    setStatus("checking");
    setErrorMessage("");

    try {
      const data = await verifyEmailMutation.mutateAsync(verificationToken);

      console.log("PAGE RECEIVED SUCCESS:", data);

      setStatus("success");
    } catch (error) {
      console.log("PAGE RECEIVED ERROR:", error);

      setErrorMessage(getErrorMessage(error));
      setStatus("error");
    }
  };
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
    verifyEmailMutation.reset();

    handleVerification(token);
  };

  const handleResend = async (
    email: string,
    resetForm: () => void
  ) => {
    setResendMessage("");
    setResendSuccess(false);

    try {
      const response =
        await resendVerificationMutation.mutateAsync(email);

      setResendSuccess(true);

      setResendMessage(
        response?.message ||
        "If an unverified account exists for that email, a verification link will be sent."
      );

      resetForm();
    } catch (error) {
      setResendSuccess(false);
      setResendMessage(getErrorMessage(error));
    }
  };

  const isChecking = status === "checking";
  const isVerified = status === "success";

  const hasFailed =
    status === "error" || status === "missing";

  const getStatusContent = () => {
    if (isChecking) {
      return {
        icon: <VerificationLoader />,
        title: "Verifying your email",
        description:
          "Please wait while we securely verify your email address.",
      };
    }

    if (isVerified) {
      return {
        icon: <ShieldCheck size={48} />,
        title: "Email verified successfully!",
        description:
          "Your email address has been confirmed. Your Nestfinity account is ready for you.",
      };
    }

    if (status === "missing") {
      return {
        icon: <CircleAlert size={48} />,
        title: "Verification link missing",
        description:
          "We couldn't find a verification token in this link. Please check your email or request a new verification link.",
      };
    }

    return {
      icon: <CircleAlert size={48} />,
      title: "Verification unsuccessful",
      description: errorMessage,
    };
  };

  const statusContent = getStatusContent();

  const statusColor = isVerified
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
      brandHeading="Secure connections start here."
      brandDescription="Verifying your email helps protect your Nestfinity account and keeps your conversations connected to you."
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
            backgroundColor: isVerified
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

        {/* Verification loading information */}
        {isChecking && (
          <Typography
            variant="caption"
            color="text.secondary"
          >
            This should only take a moment...
          </Typography>
        )}

        {/* Successful verification */}
        {isVerified && (
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={() =>
              router.replace("/auth/login?reason=email-verified")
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
            {status === "error" && (
              <Button
                fullWidth
                variant="contained"
                onClick={handleRetry}
                disabled={verifyEmailMutation.isPending}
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
              onClick={() => router.push("/auth/login")}
              startIcon={<ArrowLeft size={17} />}
              sx={{
                py: 1.2,
                borderColor: accentColor,
                color: "text.primary",
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              Back to Login
            </Button>

            <Box
              sx={{
                width: "100%",
                pt: 2,
                borderTop: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                sx={{ mb: 0.5 }}
              >
                Need a new verification link?
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Enter your email address below to request
                another verification email.
              </Typography>

              {resendMessage && (
                <Alert
                  severity={
                    resendSuccess ? "success" : "error"
                  }
                  sx={{
                    mb: 2,
                    textAlign: "left",
                    ...(isDark && resendSuccess
                      ? {
                        backgroundColor:
                          "rgba(255,194,68,0.12)",
                        color: accentColor,
                      }
                      : {}),
                  }}
                >
                  {resendMessage}
                </Alert>
              )}

              <Formik
                initialValues={{ email: "" }}
                validationSchema={ResendSchema}
                onSubmit={async (
                  values,
                  { setSubmitting, resetForm }
                ) => {
                  try {
                    await handleResend(
                      values.email.trim(),
                      resetForm
                    );
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  isSubmitting,
                  isValid,
                  dirty,
                }) => (
                  <Form>
                    <Stack spacing={2}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Email address"
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={
                          touched.email &&
                          Boolean(errors.email)
                        }
                        helperText={
                          touched.email ? errors.email : " "
                        }
                        sx={getAuthTextFieldSx({
                          theme,
                          mode,
                          touched: touched.email,
                          error: errors.email,
                        })}
                        InputProps={{
                          startAdornment: (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                mr: 1,
                                color: "text.secondary",
                              }}
                            >
                              <Mail size={18} />
                            </Box>
                          ),
                        }}
                      />

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={
                          !isValid ||
                          !dirty ||
                          isSubmitting ||
                          resendVerificationMutation.isPending
                        }
                        startIcon={<RefreshCw size={17} />}
                        sx={{
                          py: 1.2,
                          borderRadius: 2,
                          fontWeight: "bold",
                          textTransform: "none",
                        }}
                      >
                        {isSubmitting ||
                          resendVerificationMutation.isPending
                          ? "Sending verification email..."
                          : "Resend verification email"}
                      </Button>
                    </Stack>
                  </Form>
                )}
              </Formik>
            </Box>
          </Stack>
        )}

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ pt: 1 }}
        >
          © {new Date().getFullYear()} Nestfinity. All rights
          reserved.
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

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerificationFallback />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
