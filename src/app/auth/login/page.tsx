"use client";

import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, Mail } from "lucide-react";
import MessageAlert from "@/components/message-alert";
import { ApiMessage } from "@/types/api-response";
import { useRouter, useSearchParams } from "next/navigation";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import GoogleAuthButton from "@/components/auth/google/google-auth-button";
import GoogleAuthError from "@/components/auth/google/google-auth-error";
import GoogleAcccountDeletionSuccess from "@/components/auth/google/google-act-deletion-success";
import { useLogin } from "@/react-query/user-hook";
import AuthLayout from "@/components/auth/auth-layout";

// Yup validation schema
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email")
    .required("Email is required"),

  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export default function LoginPage() {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const [showPassword, setShowPassword] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [count, setCount] = useState(0);

  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
  const [visible, setVisible] = useState(false);

  const { mutateAsync: login } = useLogin();

  // Handle successful email verification and email change
  useEffect(() => {
    if (reason === "email-changed") {
      setApiMessage({
        message:
          "Your email address has been changed successfully. Please log in using your new email address.",
        status: true,
      });

      setVisible(true);
    }

    if (reason === "email-verified") {
      setApiMessage({
        message:
          "Your email address has been verified successfully. You can now log in to your Nestfinity account.",
        status: true,
      });

      setVisible(true);
    }
  }, [reason]);

  return (
    <AuthLayout
      title="Log In"
      description="Enter your account details to continue your conversations."
      brandHeading="Welcome Back"
      brandDescription="Log in to continue your journey with Nestfinity."
    >
      <Formik
        initialValues={{
          email: "",
          password: "",
        }}
        validationSchema={LoginSchema}
        validateOnChange
        validateOnBlur
        onSubmit={async (values, { setSubmitting }) => {
          try {
            setSubmitting(true);
            setVisible(false);

            const res = await login({
              email: values.email,
              password: values.password,
            });

            console.log("Login success:", res);

            const message = res?.message;
            const status = res?.status;

            setApiMessage({
              message: message,
              status: status,
            });

            setVisible(true);

            // AppInitializer handles successful login redirection.
          } catch (err: any) {
            const message =
              err.response?.data?.message || err.message;

            const status = err.response?.data?.status;

            setApiMessage({
              message: message,
              status: status,
            });

            setVisible(true);

            console.error(
              "Login error:",
              err.response?.data || err.message
            );

            // Handle temporary login lockout
            if (err.response?.data?.timeLeft) {
              setDisabled(true);
              setCount(err.response.data.timeLeft);

              const interval = setInterval(() => {
                setCount((prev) => {
                  if (prev <= 1000) {
                    clearInterval(interval);
                    setDisabled(false);
                    return 0;
                  }

                  return prev - 1000;
                });
              }, 1000);
            }

            // Redirect temporarily disabled accounts to recovery
            if (message?.includes("temporarily disabled")) {
              setTimeout(() => {
                router.push("/auth/recover-account");
              }, 2000);

              return;
            }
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
          isValid,
          isSubmitting,
        }) => (
          <Form>
            <Stack spacing={{ xs: 1, sm: 1.5, md: 2 }}>
              {/* Google authentication messages */}
              <GoogleAuthError />
              <GoogleAcccountDeletionSuccess />

              {/* API feedback */}
              {visible && apiMessage && (
                <MessageAlert
                  message={apiMessage.message}
                  status={apiMessage.status}
                  onClose={() => {
                    setVisible(false);
                    setApiMessage(null);
                  }}
                />
              )}

              {/* Email */}
              <TextField
                label="Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
                variant="outlined"
                error={touched.email && Boolean(errors.email)}
                helperText={touched.email ? errors.email : " "}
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
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.email,
                  error: errors.email,
                })}
              />

              {/* Password */}
              <TextField
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
                variant="outlined"
                error={touched.password && Boolean(errors.password)}
                helperText={touched.password ? errors.password : " "}
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.password,
                  error: errors.password,
                })}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {/* Submit Button */}
              <Button
                variant="contained"
                size="large"
                color="primary"
                fullWidth
                type="submit"
                disabled={!isValid || isSubmitting || disabled}
                sx={{
                  borderRadius: { xs: 1, sm: 2 },
                  py: { xs: 1, sm: 1.2 },
                  fontWeight: "bold",
                  textTransform: "none",
                  fontSize: {
                    xs: "0.85rem",
                    sm: "0.9rem",
                    md: "1rem",
                  },
                  "&:hover": {
                    background: theme.palette.primary.dark,
                    boxShadow: {
                      xs: "0 2px 8px rgba(0,0,0,0.15)",
                      sm: "0 4px 12px rgba(0,0,0,0.2)",
                    },
                  },
                }}
              >
                {isSubmitting
                  ? "Please wait..."
                  : disabled
                    ? `Try again in ${Math.ceil(count / 1000)}s`
                    : "Log In"}
              </Button>
            </Stack>
          </Form>
        )}
      </Formik>

      {/* Google Authentication */}
      <GoogleAuthButton
        onError={(message) => {
          setApiMessage({
            message,
            status: false,
          });

          setVisible(true);
        }}
      />

      {/* Signup link */}
      <Typography
        variant="body2"
        color="text.secondary"
        fontWeight="bold"
        sx={{
          mt: { xs: 1.5, sm: 2 },
          textAlign: "center",
          fontSize: {
            xs: "0.75rem",
            sm: "0.8rem",
            md: "0.85rem",
          },
        }}
      >
        Don’t have an account?{" "}
        <Box
          component="a"
          href="/auth/signup"
          sx={{
            color: theme.palette.primary.main,
            textDecoration: "none",
            fontWeight: "bold",
            "&:hover": {
              textDecoration: "underline",
            },
          }}
        >
          Sign Up
        </Box>
      </Typography>

      {/* Password recovery links */}
      <Typography
        variant="body2"
        color="text.secondary"
        fontWeight="bold"
        sx={{
          mt: { xs: 1.5, sm: 2 },
          textAlign: "center",
          fontSize: {
            xs: "0.75rem",
            sm: "0.8rem",
            md: "0.85rem",
          },
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 1, sm: 2 }}
          alignItems="center"
          justifyContent="center"
        >
          <Box
            component="a"
            href="/auth/forgot-password"
            sx={{
              color: theme.palette.primary.main,
              textDecoration: "none",
              fontWeight: "bold",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            Forgotten password?
          </Box>

          <Box
            component="a"
            href="/auth/recover-account"
            sx={{
              color: theme.palette.primary.main,
              textDecoration: "none",
              fontWeight: "bold",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            Recover account?
          </Box>
        </Stack>
      </Typography>
    </AuthLayout>
  );
}

