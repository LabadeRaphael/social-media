"use client";

import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Stack,
  InputAdornment,
  IconButton,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, Mail } from "lucide-react";
import MessageAlert from "@/components/message-alert";
import Image from "next/image";
import { ApiMessage } from "@/types/api-response";
import { useRouter, useSearchParams } from "next/navigation";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import GoogleAuthButton from "@/components/auth/google-auth-button";
import GoogleAuthError from "@/components/auth/google-auth-error";
import GoogleAcccountDeletionSuccess from "@/components/auth/google-act-deletion-success";
import { useLogin } from "@/react-query/user-hook";
// Yup validation schema
const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

export default function LoginPage() {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const router = useRouter()
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const [showPassword, setShowPassword] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [count, setCount] = useState(0)
  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    AOS.init({ duration: 800, easing: "ease-in-out", once: true });
  }, []);
  const { mutateAsync: login, isPending } = useLogin();
  useEffect(() => {
    if (reason === "email-changed") {
      setApiMessage({
        message: "Your email address has been changed successfully. Please log in using your new email address.",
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
    <Container
      maxWidth="lg"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, sm: 4, md: 4 },
      }}
      data-aos="fade-in"
      data-aos-delay={100}
    >
      <Paper
        elevation={3}
        sx={{
          borderRadius: { xs: 1, sm: 2 },
          overflow: "hidden",
          width: { xs: "100%", sm: "90%", md: "80%", lg: 900 },
          maxWidth: "100%",
          background: mode === "light" ? theme.palette.secondary.contrastText : theme.palette.primary.contrastText,
          boxShadow: { xs: "0 2px 8px rgba(0,0,0,0.1)", sm: "0 4px 16px rgba(0,0,0,0.1)" },
        }}
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <Grid container>
          {/* Left Side - Branding */}
          <Grid
            item
            xs={12}
            md={5}
            lg={6}
            sx={{
              backgroundColor:
                mode === "light"
                  ? theme.palette.primary.contrastText
                  : theme.palette.secondary.contrastText,
              color: mode === "light" ? theme.palette.background.paper : theme.palette.background.default,
              display: { xs: "flex", sm: "flex" },
              alignItems: "center",
              justifyContent: "center",
              p: { xs: 2, sm: 3, md: 4, lg: 5 },
              textAlign: "center",
              minHeight: { xs: 150, sm: 200, md: "100%" },
            }}
            data-aos="zoom-in"
            data-aos-delay="300"
          >
            <Box>
              <Image
                src='/logo.png'
                alt="Nestfinity logo"
                height={70}
                width={70}
                style={{ borderRadius: '50%' }}
              />
              <Typography
                variant="h3"
                fontWeight="bold"
                sx={{ fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem", lg: "2.2rem" }, mb: 1 }}
              >
                Welcome Back
              </Typography>
              <Typography
                variant="body1"
                sx={{ fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem", lg: "1.1rem" } }}
              >
                Log in to continue your journey with Nestfinity.
              </Typography>
            </Box>
          </Grid>

          {/* Right Side - Form */}
          <Grid
            item
            xs={12}
            md={7}
            lg={6}
            sx={{ p: { xs: 2, sm: 3, md: 4, lg: 5 }, display: "flex", flexDirection: "column", justifyContent: "center" }}
            data-aos="fade-left"
            data-aos-delay="400"
          >
            <Typography
              variant="h4"
              fontWeight="bold"
              sx={{ fontSize: { xs: "1.3rem", sm: "1.5rem", md: "1.7rem", lg: "1.9rem" }, mb: { xs: 1.5, sm: 2 } }}
              data-aos="fade-up"
              data-aos-delay="500"
            >
              Log In
            </Typography>

            <Formik
              initialValues={{ email: "", password: "" }}
              validationSchema={LoginSchema}
              validateOnChange={true}
              validateOnBlur={true}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  setSubmitting(true)
                  setVisible(false)
                  const res = await login({
                    email: values.email,
                    password: values.password,
                  });

                  console.log("Login success:", res);
                  const message = res?.message
                  const status = res?.status
                  setApiMessage({ message: message, status: status });
                  setVisible(true);
                  // app intilizer handles this

                  // // // 🔹 Hide message after 3 seconds
                  // setTimeout(() => setApiMessage(null), 3000);

                  // // 🔹 Redirect after 2 seconds
                  // setTimeout(() => {
                  //   router.replace("/dashboard/chats")
                  // }, 2000);
                } catch (err: any) {
                  const message = err.response?.data?.message || err.message
                  const status = err.response?.data?.status
                  setApiMessage({ message: message, status: status });
                  setVisible(true);
                  // 🔹 Hide message after 3 seconds
                  // setTimeout(() => setApiMessage(null), 3000);
                  // setDisabled(true)
                  console.error("Login error:", err.response?.data || err.message);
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
              {({ values, errors, touched, handleChange, handleBlur, isValid, isSubmitting }) => (
                <Form>
                  <Stack spacing={{ xs: 1, sm: 1.5, md: 2 }}>
                    <GoogleAuthError />
                    <GoogleAcccountDeletionSuccess />
                    {visible && apiMessage && (
                      <MessageAlert
                        message={apiMessage.message}
                        status={apiMessage.status}
                        onClose={() => {
                          setVisible(false)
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
                      sx={
                        getAuthTextFieldSx({
                          theme,
                          mode,
                          touched: touched.email,
                          error: errors.email,
                        })
                      }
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
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                        fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem" },
                        "&:hover": {
                          background: theme.palette.primary.dark,
                          boxShadow: { xs: "0 2px 8px rgba(0,0,0,0.15)", sm: "0 4px 12px rgba(0,0,0,0.2)" },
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
              }
              }
            />
            <Typography
              variant="body2"
              color="text.secondary"
              fontWeight="bold"
              sx={{ mt: { xs: 1.5, sm: 2 }, textAlign: "center", fontSize: { xs: "0.75rem", sm: "0.8rem", md: "0.85rem" } }}
            >
              Don’t have an account?{" "}
              <Box
                component="a"
                href="/auth/signup"
                sx={{
                  color: theme.palette.primary.main,
                  textDecoration: "none",
                  fontWeight: "bold",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Sign Up
              </Box>
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              fontWeight="bold"
              sx={{
                mt: { xs: 1.5, sm: 2 },
                textAlign: "center",
                fontSize: { xs: "0.75rem", sm: "0.8rem", md: "0.85rem" },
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
                    "&:hover": { textDecoration: "underline" },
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
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Recover account?
                </Box>
              </Stack>
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
}
