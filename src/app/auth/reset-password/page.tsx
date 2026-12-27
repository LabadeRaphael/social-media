"use client";

import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState, useEffect, Suspense } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff } from "lucide-react";
import api from "@/api/axiosInstance";
import MessageAlert from "@/components/message-alert";
import { useRouter, useSearchParams } from "next/navigation";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import { ApiMessage } from "@/types/api-response";
import AuthLayout from "@/components/auth/auth-layout";

// Yup validation schema
const ResetPasswordSchema = Yup.object().shape({
  newPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("New password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .required("Confirm password is required"),
});

function ResetPasswordContent() {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);

  // Redirect when reset token is missing
  useEffect(() => {
    if (!token) {
      router.replace("/auth/forgot-password");
    }
  }, [router, token]);

  // Do not render the reset form without a token
  if (!token) {
    return null;
  }

  return (
    <AuthLayout
      title="Set New Password"
      description="Choose a new password for your Nestfinity account."
      brandHeading="A fresh start."
      brandDescription="You're just one step away from getting back to your conversations. Set a new password and reconnect with your world."
    >
      <Formik
        initialValues={{
          newPassword: "",
          confirmPassword: "",
        }}
        validationSchema={ResetPasswordSchema}
        validateOnChange
        validateOnBlur
        onSubmit={async (values, { setSubmitting }) => {
          try {
            setSubmitting(true);

            const res = await api.post("/auth/reset-password", {
              token,
              newPassword: values.newPassword,
              confirmPassword: values.confirmPassword,
            });

            console.log("Reset Password success:", res.data);

            const message = res?.data?.message;
            const status = res?.data?.status;

            setApiMessage({
              message,
              status,
            });

            // Hide the API message after 3 seconds
            setTimeout(() => {
              setApiMessage(null);
            }, 3000);

            // Redirect to login after successful reset
            if (status) {
              setTimeout(() => {
                router.replace("/auth/login");
              }, 2000);
            }
          } catch (err: any) {
            const message =
              err.response?.data?.message || err.message;

            const status = err.response?.data?.status ?? false;

            setApiMessage({
              message,
              status,
            });

            setTimeout(() => {
              setApiMessage(null);
            }, 3000);

            console.error(
              "Reset Password Failed",
              err.response?.data || err.message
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
          isValid,
          isSubmitting,
        }) => (
          <Form>
            <Stack spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
              {/* API feedback */}
              {apiMessage && (
                <MessageAlert
                  message={apiMessage.message}
                  status={apiMessage.status}
                />
              )}

              {/* New Password */}
              <TextField
                label="New Password"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={values.newPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
                variant="outlined"
                error={
                  touched.newPassword && Boolean(errors.newPassword)
                }
                helperText={
                  touched.newPassword ? errors.newPassword : " "
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowNewPassword((prev) => !prev)
                        }
                        edge="end"
                        size="small"
                      >
                        {showNewPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.newPassword,
                  error: errors.newPassword,
                })}
              />

              {/* Confirm Password */}
              <TextField
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
                variant="outlined"
                error={
                  touched.confirmPassword &&
                  Boolean(errors.confirmPassword)
                }
                helperText={
                  touched.confirmPassword
                    ? errors.confirmPassword
                    : " "
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowConfirmPassword((prev) => !prev)
                        }
                        edge="end"
                        size="small"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.confirmPassword,
                  error: errors.confirmPassword,
                })}
              />

              {/* Submit Button */}
              <Button
                variant="contained"
                size="large"
                color="primary"
                fullWidth
                type="submit"
                disabled={!isValid || isSubmitting}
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
                {isSubmitting ? "Please wait..." : "Reset Password"}
              </Button>
            </Stack>
          </Form>
        )}
      </Formik>

      {/* Login navigation */}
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
        Remember your password?{" "}
        <Box
          component="a"
          href="/auth/login"
          sx={{
            color: theme.palette.primary.main,
            textDecoration: "none",
            fontWeight: "bold",
            "&:hover": {
              textDecoration: "underline",
            },
          }}
        >
          Log In
        </Box>
      </Typography>
    </AuthLayout>
  );
}
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
