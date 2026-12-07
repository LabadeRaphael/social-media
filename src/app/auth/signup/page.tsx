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
import AOS from "aos";
import "aos/dist/aos.css";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, Mail } from "lucide-react";
import MessageAlert from "@/components/message-alert";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import GoogleAuthButton from "@/components/auth/google/google-auth-button";
import { useSignup } from "@/react-query/user-hook";
import AuthLayout from "@/components/auth/auth-layout";
// Yup validation schema
const SignupSchema = Yup.object().shape({
  userName: Yup.string()
    .min(3, "Username too short")
    .max(30, "Username too long")
    .required("Username is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), ""], "Passwords must match")
    .required("Confirm Password is required"),
});
interface ApiMessage {
  message: string;
  status: boolean;
}

export default function SignupPage() {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
  const [visible, setVisible] = useState(false);
  const { mutateAsync: signup } = useSignup();
  useEffect(() => {
    AOS.init({ duration: 800, easing: "ease-in-out", once: true });
  }, []);

  return (
    <AuthLayout
      title="Create Account"
      description="Join Nestfinity and be part of our messaging community."
      brandHeading="Welcome to Nestfinity"
      brandDescription="Sign up and start connecting with your world."
    >
      <Formik
        initialValues={{
          userName: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        validationSchema={SignupSchema}
        validateOnChange
        validateOnBlur
        onSubmit={async (values, { setSubmitting }) => {
          try {
            setVisible(false);

            const res = await signup({
              userName: values.userName,
              email: values.email,
              password: values.password,
            });

            setApiMessage({
              message: res?.message,
              status: res?.status,
            });

            setVisible(true);
          } catch (err: any) {
            const message =
              err.response?.data?.message || err.message;

            const status = err.response?.data?.status;

            setApiMessage({ message, status });
            setVisible(true);

            console.error(
              "Signup error:",
              err.response?.data || err.message
            );
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, isValid, isSubmitting }) => (
          <Form>
            {/* MESSAGE ALERT AND FOUR TEXTFIELDS */}
            <Stack spacing={{ xs: 1, sm: 1.5, md: 2 }}>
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
              {/* Username */}
              <TextField
                label="Username"
                name="userName"
                value={values.userName}
                onChange={handleChange}
                onBlur={handleBlur}
                fullWidth
                size="small"
                variant="outlined"
                error={touched.userName && Boolean(errors.userName)}
                helperText={touched.userName ? errors.userName : " "} // Reserve space
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.userName,
                  error: errors.userName,
                })}
              />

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
                helperText={touched.email ? errors.email : " "} // Reserve space
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.email,
                  error: errors.email,
                })
                }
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
                helperText={touched.password ? errors.password : " "} // Reserve space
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
                error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                helperText={touched.confirmPassword ? errors.confirmPassword : " "} // Reserve space
                sx={getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: touched.confirmPassword,
                  error: errors.confirmPassword,
                })}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {/* KEEP YOUR EXISTING SIGNUP BUTTON */}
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
                  fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem" },
                  "&:hover": {
                    background: theme.palette.primary.dark,
                    boxShadow: { xs: "0 2px 8px rgba(0,0,0,0.15)", sm: "0 4px 12px rgba(0,0,0,0.2)" },
                  },
                }}
              >
                {isSubmitting ? "Please wait..." : "Sign Up"}
              </Button>
            </Stack>
          </Form>
        )}
      </Formik>

      {/* KEEP YOUR EXISTING GOOGLE AUTH BUTTON */}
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
      {/*LOGIN AND RECOVERY LINKS */}
      <Typography
        variant="body2"
        color="text.secondary"
        fontWeight="bold"
        sx={{ mt: { xs: 1.5, sm: 2 }, textAlign: "center", fontSize: { xs: "0.75rem", sm: "0.8rem", md: "0.85rem" } }}
      >
        Already have an account?{" "}
        <Box component="a" href="/auth/login" sx={{ color: theme.palette.primary.main, textDecoration: "none", fontWeight: "bold", "&:hover": { textDecoration: "underline" } }}>
          Log In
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
    </AuthLayout>
  );


}
