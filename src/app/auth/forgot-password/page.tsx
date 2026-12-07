"use client";

import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import MessageAlert from "@/components/message-alert";
import api from "@/api/axiosInstance";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import { Mail } from "lucide-react";
import { ApiMessage } from "@/types/api-response";
import AuthLayout from "@/components/auth/auth-layout";

// Yup validation schema
const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email")
    .required("Email is required"),
});

export default function ForgotPasswordPage() {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
  const [visible, setVisible] = useState(false);

  return (
    <AuthLayout
      title="Forgot Password?"
      description="Enter your email address and we'll send you instructions to reset your password."
      brandHeading="Let's get you back in."
      brandDescription="Your conversations matter. Recover access to your Nestfinity account and pick up where you left off."
    >
      <Formik
        initialValues={{ email: "" }}
        validationSchema={ForgotPasswordSchema}
        validateOnChange
        validateOnBlur
        onSubmit={async (values, { setSubmitting }) => {
          try {
            setSubmitting(true);
            setVisible(false);

            const res = await api.post("/auth/forgot-password", {
              email: values.email,
            });

            console.log("Forgot Password Submitted:", res.data);

            const message = res?.data?.message;
            const status = res?.data?.status;

            setApiMessage({
              message,
              status,
            });

            setVisible(true);
          } catch (err: any) {
            const message =
              err.response?.data?.message || err.message;

            const status = err.response?.data?.status ?? false;

            setApiMessage({
              message,
              status,
            });

            setVisible(true);

            console.error(
              "Forgot Password Submission error:",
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

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                color="primary"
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
                {isSubmitting ? "Please wait..." : "Send Reset Link"}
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
