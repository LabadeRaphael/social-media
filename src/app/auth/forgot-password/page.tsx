"use client";

import {
    Box,
    Button,
    Container,
    TextField,
    Typography,
    Paper,
    Stack,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import MessageAlert from "@/components/message-alert";
import api from "@/api/axiosInstance";
import Image from "next/image";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import { Mail } from "lucide-react";

// Yup validation schema
const ForgotPasswordSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),
});
interface ApiMessage {
    message: string;
    status: boolean;
}
export default function ForgotPasswordPage() {
    const theme = useTheme();
    const mode = theme.palette.mode;

    const [apiMessage, setApiMessage] = useState<ApiMessage | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        AOS.init({ duration: 800, easing: "ease-in-out", once: true });
    },[]);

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
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            p: { xs: 2, sm: 3, md: 4 },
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
                                variant="h4"
                                fontWeight="bold"
                                sx={{ mt: 1 }}
                            // sx={{ fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem", lg: "2.2rem" }, mb: 1 }}
                            >
                                Forgot Password?
                            </Typography>
                            <Typography
                                variant="body2"
                                // sx={{ fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem", lg: "1.1rem" } }}
                                data-aos="flip-left"
                                data-aos-easing="ease-out-cubic"
                                data-aos-duration="2000">
                                Enter your email and we’ll send you reset instructions.
                            </Typography>
                        </Box>
                    </Grid>

                    {/* Right Side - Form */}
                    <Grid
                        item
                        xs={12}
                        md={7}
                        lg={6}
                        sx={{
                            p: { xs: 2, sm: 3, md: 4, lg: 5 },
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                        }}
                        data-aos="fade-left"
                        data-aos-delay="400"
                    >
                        <Typography
                            variant="h5"
                            fontWeight="bold"
                            sx={{
                                fontSize: { xs: "1.3rem", sm: "1.5rem", md: "1.7rem", lg: "1.9rem" },
                                mb: { xs: 1.5, sm: 2 },
                            }}
                            data-aos="fade-up"
                            data-aos-delay="500"
                        >
                            Enter your email
                        </Typography>

                        <Formik
                            initialValues={{ email: "" }}
                            validationSchema={ForgotPasswordSchema}
                            validateOnChange={true}
                            validateOnBlur={true}
                            onSubmit={async (values, { setSubmitting }) => {
                                try {
                                    setSubmitting(true)
                                    setVisible(false)
                                    const res = await api.post("/auth/forgot-password", {
                                        email: values.email,
                                    });
                                    // resetForm();
                                    console.log("Forgot Password Submitted:", res.data);
                                    const message = res?.data?.message
                                    const status = res?.data?.status
                                    setApiMessage({ message: message, status: status });

                                    // 🔹 Hide message after 3 seconds
                                    // setTimeout(() => setApiMessage(null), 3000);
                                    setVisible(true);

                                    // 🔹 Redirect after 2 seconds
                                    //   router.push("/auth/login")

                                    // setTimeout(() => {
                                    //     window.location.href = "/auth/reset-password";
                                    // }, 2000);
                                } catch (err: any) {
                                    const message = err.response?.data.message
                                    const status = err.response?.data.status
                                    setApiMessage({ message: message, status: status });
                                    setVisible(true);
                                    // 🔹 Hide message after 3 seconds
                                    // setTimeout(() => setApiMessage(null), 3000);
                                    console.error("Forgot Password Submission error:", err.response?.data || err.message);
                                } finally {
                                    setSubmitting(false);
                                }
                                // console.log("Forgot Password Submitted:", values);
                            }}
                        >
                            {({ values, errors, touched, handleChange, handleBlur, isValid, isSubmitting }) => (
                                <Form>
                                    <Stack spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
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

                                        {/* Submit Button */}
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            fullWidth
                                            // size="large"
                                            color="primary"
                                            disabled={!isValid || isSubmitting}
                                            sx={{
                                                borderRadius: { xs: 1, sm: 2 },
                                                py: { xs: 1, sm: 1.2 },
                                                fontWeight: "bold",
                                                textTransform: "none",
                                                fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem" },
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
                            Remember your password?{" "}
                            <Box
                                component="a"
                                href="/auth/login"
                                sx={{
                                    color: theme.palette.primary.main,
                                    textDecoration: "none",
                                    fontWeight: "bold",
                                    "&:hover": { textDecoration: "underline" },
                                }}
                            >
                                Log In
                            </Box>
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>
        </Container>
    );
}
