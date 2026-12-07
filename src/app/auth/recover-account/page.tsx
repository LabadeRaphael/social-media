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
import { ApiMessage } from "@/types/api-response";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import { useRecoverAccount } from "@/react-query/user-hook";
import { Mail } from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";

const RecoverySchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email")
    .required("Email is required"),
});

export default function RecoverAccountPage() {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
  const [visible, setVisible] = useState(false);

  const {
    mutateAsync: recoverAccountMutation,
    isPending,
  } = useRecoverAccount();

  return (
    <AuthLayout
      title="Recover Your Account"
      description="Enter the email address associated with your deleted Nestfinity account to begin the recovery process."
      brandHeading="Your conversations aren't lost."
      brandDescription="Come back to Nestfinity, restore your account, and reconnect with the people and conversations that matter."
    >
      <Formik
        initialValues={{ email: "" }}
        validationSchema={RecoverySchema}
        onSubmit={async (values) => {
          try {
            setVisible(false);

            const res = await recoverAccountMutation(values.email);

            setApiMessage({
              message: res.message,
              status: res.status,
            });

            setVisible(true);
          } catch (err: any) {
            setApiMessage({
              message:
                err.response?.data?.message || "Something went wrong",
              status: false,
            });

            setVisible(true);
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
            <Stack spacing={2}>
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

              <TextField
                label="Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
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

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={!isValid || isPending}
                sx={{
                  borderRadius: 2,
                  fontWeight: "bold",
                  textTransform: "none",
                }}
              >
                {isSubmitting || isPending
                  ? "Please wait..."
                  : "Recover Account"}
              </Button>
            </Stack>
          </Form>
        )}
      </Formik>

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
        Remembered your account?{" "}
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
          Login
        </Box>
      </Typography>
    </AuthLayout>
  );
}