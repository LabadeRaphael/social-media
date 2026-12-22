"use client";
import {
  Eye,
  EyeOff,
  UserRound,
  ShieldCheck,
  LogOut,
  Trash2,
  LockKeyhole,
  Mail,
  Camera,
  Palette,
  Link2,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";

import * as Yup from "yup";
import { useCurrentUser } from "@/react-query/query-hooks";
import { useLogout, useUpdateUser } from "@/react-query/user-hook";
import toast from "react-hot-toast";
import { useFormik } from "formik";
import { deleteAccount, requestEmailChange, requestGoogleAccountLink } from "@/api/user";
import DynamicModal from "./dynamic-modal";
import { Avatar, Box, Button, Divider, IconButton, InputAdornment, Paper, Stack, TextField, Typography, useTheme } from "@mui/material";
import { getAuthTextFieldSx } from "@/utils/textFieldStyles";
import GoogleDeleteError from "./auth/google/google-act-deletion-error";
import AppearanceSettings from "./Theme/apperance-settings";
import LogoutConfirmation from "./logout-confirmation";
interface SettingProp {
  setActiveView: (view: 'chat' | 'settings') => void;
}

const getChangeEmailSchema = (hasPassword: boolean) =>
  Yup.object({
    newEmail: Yup.string()
      .email("Invalid email")
      .required("Email is required"),

    password: hasPassword
      ? Yup.string()
        .required("Current password is required")
        .min(6, "Password must be at least 6 characters")
      : Yup.string().notRequired(),
  });

const ChangePasswordSchema = Yup.object({
  password: Yup.string().test(
    "password-length",
    "Password must be at least 6 characters",
    (value) => !value || value.length >= 6
  ),

  confirmPassword: Yup.string().test(
    "password-match",
    "Passwords do not match",
    function (value) {
      const { password } = this.parent;

      if (!password && !value) return true;

      return Boolean(password) && value === password;
    }
  ),
});

const getSaveAuthPasswordSchema = (hasPassword: boolean) =>
  Yup.object({
    saveAuthPassword: hasPassword
      ? Yup.string()
        .required("Current password is required")
        .min(6, "Password must be at least 6 characters")
      : Yup.string().notRequired(),
  });

const ReAuthPasswordSchema = Yup.object({
  reAuthPassword: Yup.string()
    .required("Current password is required")
    .min(6, "Password must be at least 6 characters"),
});

const GoogleLinkSchema = Yup.object({
  password: Yup.string()
    .required("Current password is required")
    .min(6, "Password must be at least 6 characters"),
});

export default function SettingsPage({ setActiveView }: SettingProp) {

  const theme = useTheme();
  const mode = theme.palette.mode;
  // const { data: currentUser } = useCurrentUser();
  const { data: currentUser, refetch: refetchCurrentUser } = useCurrentUser();
  const [userName, setUserName] = useState(currentUser?.userName || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [reAuthPassword, setReAuthPassword] = useState("");
  const [saveAuthPassword, setSaveAuthPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showReAuthPassword, setShowReAuthPassword] = useState(false);
  const [showSaveAuthPassword, setShowSaveAuthPassword] = useState(false);
  const [showEmailAuthPassword, setShowEmailAuthPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdate, setIsupdate] = useState(false);
  const [openGoogleLinkModal, setOpenGoogleLinkModal] = useState(false);
  const [showGoogleLinkPassword, setShowGoogleLinkPassword] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [saveChangesModal, setSaveChangesModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleReauthLoading, setGoogleReauthLoading] = useState(false);
  const [openEmailModal, setOpenEmailModal] = useState(false)
  const [googlePasswordVerified, setGooglePasswordVerified] = useState(false);
  const hasProfileChanges =
    userName !== currentUser?.userName ||
    Boolean(avatarFile) ||
    Boolean(password);
  // synchronize useName and email if currrentUser() fail on mount
  useEffect(() => {
    if (!currentUser) return;

    setUserName(currentUser.userName ?? "");
    setEmail(currentUser.email ?? "");
  }, [currentUser, setUserName, setEmail]);
  const [errors, setErrors] = useState<{
    password?: string; confirmPassword?: string,
    reAuthPassword?: string, saveAuthPassword?: string,
  }>({});



  useEffect(() => {
    // const params = new URLSearchParams(window.location.search);
    const url = new URL(window.location.href);
    // const verifiedIntent = params.get("google_verified");
    const verifiedIntent = url.searchParams.get("google_verified");

    if (verifiedIntent === "change-email") {
      setOpenEmailModal(true);
    }

    if (verifiedIntent === "set-password") {
      setGooglePasswordVerified(true);

      toast.success(
        "Google verification successful. You can now set your password."
      );
    }

    if (verifiedIntent) {
      url.searchParams.delete("google_verified");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const formik = useFormik({
    initialValues: {
      newEmail: "",
      password: "",
      // confirmPassword: "",
    },
    validationSchema: getChangeEmailSchema(
      currentUser?.hasPassword === true
    ),
    validateOnMount: true,
    onSubmit: async (values) => {
      try {
        const res = await requestEmailChange({
          newEmail: values.newEmail,
          emailAuthPassword: currentUser?.hasPassword
            ? values.password
            : undefined,
        });

        toast.success(res?.message);
        setOpenEmailModal(false);
        formik.resetForm();
      } catch (error: any) {
        toast.error(error.message || "Something went wrong");
        setOpenEmailModal(false)
      }
    },
  });

  const passwordFormik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: ChangePasswordSchema,
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: true,

    onSubmit: () => { },
  });

  const savePasswordFormik = useFormik({
    initialValues: {
      saveAuthPassword: "",
    },

    validationSchema: getSaveAuthPasswordSchema(
      currentUser?.hasPassword === true
    ),

    validateOnMount: true,
    validateOnChange: true,
    validateOnBlur: true,

    onSubmit: async () => {
      const success = await handleUpdate();

      if (!success) return;

      setSaveChangesModal(false);
      setSaveAuthPassword("");
      savePasswordFormik.resetForm();
    },
  });

  const delPasswordFormik = useFormik({
    initialValues: {
      reAuthPassword: "",
    },
    validationSchema: ReAuthPasswordSchema,
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: true,

    onSubmit: async () => {
      await handleDelete();
      setShowDeleteModal(false);
      delPasswordFormik.resetForm();

    },
  });

  const googleLinkFormik = useFormik({
    initialValues: {
      password: "",
    },
    validationSchema: GoogleLinkSchema,
    validateOnChange: true,
    validateOnBlur: true,

    onSubmit: async (values) => {
      try {
        await requestGoogleAccountLink(values.password);

        toast.success("Password verified. Continue with Google.");

        setOpenGoogleLinkModal(false);
        googleLinkFormik.resetForm();

        await handleGoogleReauthentication("link-google");
      } catch (error: any) {
        toast.error(
          error?.message || "Unable to verify your password."
        );
      }
    },
  });

  const handleConnectGoogle = () => {
    if (currentUser?.isGoogleLinked) return;

    if (currentUser?.hasPassword) {
      setOpenGoogleLinkModal(true);
      return;
    }

    handleGoogleReauthentication("link-google");
  };

  const handleOpenEmailModal = () => {
    if (currentUser?.hasPassword) {
      setOpenEmailModal(true);
      return;
    }
    handleGoogleReauthentication("change-email");

  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log("file", file);

    if (file) setAvatarFile(file);
  };

  const validatePasswords = () => {
    const newErrors: typeof errors = {};
    if (password && password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDeletePassword = () => {
    const newErrors: typeof errors = {};

    if (!reAuthPassword) {
      newErrors.reAuthPassword = "Password is required";
    } else if (reAuthPassword.length < 6) {
      newErrors.reAuthPassword = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleShowDeleteModal = () => {

    setShowDeleteModal(!showDeleteModal)
  }

  const showSaveChangesModal = () => {
    if (!validatePasswords()) return;
    setSaveChangesModal(!saveChangesModal)
  }
  const handleGoogleReauthentication = async (
    intent: "delete-account" | "change-email" | "set-password" | "link-google",
  ) => {
    try {

      if (googleReauthLoading) return;

      setGoogleReauthLoading(true);

      await refetchCurrentUser({ throwOnError: true });

      window.location.href =
        `${process.env.NEXT_PUBLIC_BASE_URL}/auth/google/reauthenticate?intent=${intent}`;
    } catch {
      // Do not continue to Google reauthentication.
      // The Axios interceptor handles failed session restoration.
      setGoogleReauthLoading(false);
    }
  };
  const { mutateAsync: updateUserMutation } = useUpdateUser();
  const handleUpdate = async (): Promise<boolean> => {
    if (isUpdate || !hasProfileChanges) return false;

    // Password-based accounts must confirm with their current password.
    if (currentUser?.hasPassword && !savePasswordFormik.values.saveAuthPassword) {
      await savePasswordFormik.validateForm();
      savePasswordFormik.setFieldTouched("saveAuthPassword", true);
      return false;
    }

    // Google-only accounts must verify their Google identity
    // before setting their first password.
    if (!currentUser?.hasPassword && password && !googlePasswordVerified) {
      handleGoogleReauthentication("set-password");
      return false;
    }

    setIsupdate(true);

    try {
      const payload = {
        userName: userName.trim(),
        avatar: avatarFile,
        password: password || undefined,
        re_auth_psw: currentUser?.hasPassword
          ? savePasswordFormik.values.saveAuthPassword
          : undefined,
      };

      const res = await updateUserMutation(payload);
      await refetchCurrentUser();

      const message = res?.message
      toast.success(message);
      setGooglePasswordVerified(false);
      setPassword("");
      setConfirmPassword("");
      passwordFormik.resetForm();
      savePasswordFormik.resetForm();

      return true;
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
      return false;
    } finally {
      setIsupdate(false);
    }
  };
  const { logout } = useLogout();
  const handleDelete = async () => {
    if (!validateDeletePassword()) return;
    setLoading(true);
    try {
      await deleteAccount(reAuthPassword);
      setShowDeleteModal(false);
      // handleLogout(); // log out user after deletion
      await logout();
    } catch (error: any) {
      toast.error(error?.message)
    } finally {
      setLoading(false);
    }
  }

  const previewUrl = avatarFile
    ? URL.createObjectURL(avatarFile)
    : currentUser?.avatarUrl || "";

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1100,
        mx: "auto",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 4 },
        display: "flex",
        flexDirection: "column",
        gap: 3,
        color: "text.primary",
      }}
    >
      {/* google deletion error message */}
      <GoogleDeleteError />
      {/* Page heading */}
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              letterSpacing: "-0.03em",
              fontSize: { xs: "1.35rem", sm: "1.5rem" },
            }}
          >
            Settings
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.75, maxWidth: 520, lineHeight: 1.7 }}
          >
            Manage your profile, keep your account secure, and control
            your account access.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          onClick={() => setActiveView("chat")}
          sx={{
            borderRadius: 2.5,
            px: 2,
            py: 1,
            textTransform: "none",
            fontWeight: 600,
            borderColor: "divider",
            color: "text.primary",
            "&:hover": {
              borderColor: "primary.main",
              bgcolor: "action.hover",
            },
          }}
        >
          Back to chats
        </Button>
      </Box>

      {/* PROFILE SECTION */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 3.5 },
          borderRadius: 4,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              width: 42,
              height: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 2.5,
              color: "primary.main",
              bgcolor:
                mode === "dark"
                  ? "rgba(255,194,68,0.12)"
                  : "rgba(255,194,68,0.16)",
            }}
          >
            <UserRound size={21} />
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={750}>
              Profile
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Update the information people see about you.
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3, borderColor: "divider" }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "190px minmax(0, 1fr)" },
            gap: { xs: 3, md: 4 },
            alignItems: "start",
          }}
        >
          {/* Avatar */}
          <Stack
            alignItems="center"
            spacing={1.5}
            sx={{
              p: { xs: 2, md: 2.5 },
              borderRadius: 3,
              bgcolor: "action.hover",
            }}
          >
            <Avatar
              src={previewUrl}
              alt="User avatar"
              sx={{
                width: 104,
                height: 104,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontSize: "2rem",
                fontWeight: 700,
                border: "3px solid",
                borderColor: "background.paper",
                boxShadow: 2,
              }}
            >
              {!previewUrl && currentUser?.userName?.[0]?.toUpperCase()}
            </Avatar>

            <Button
              variant="outlined"
              component="label"
              startIcon={<Camera size={16} />}
              sx={{
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                width: { xs: "100%", sm: "auto" },
                minWidth: { sm: 160 },
                px: { xs: 2, sm: 2.5, md: 1.5 },
                py: 1,
                borderColor: "divider",
                color: "text.primary",
                whiteSpace: "nowrap",
                transition: "border-color 0.2s ease, background-color 0.2s ease",
                "&:hover": {
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                },
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              Change avatar
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </Button>

            <Typography
              variant="caption"
              color="text.secondary"
              textAlign="center"
            >
              Choose a photo that represents you.
            </Typography>
          </Stack>

          {/* Profile fields */}
          <Stack spacing={2.5}>
            <TextField
              label="Username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              fullWidth
              size="small"
              variant="outlined"
              helperText="This is how people identify you on Nestfinity."
              sx={{
                "& .MuiOutlinedInput-root": { borderRadius: 2.5 },
              }}
            />

            <Box>
              <TextField
                label="Email address"
                value={email}
                disabled
                fullWidth
                size="small"
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": { borderRadius: 2.5 },
                }}
              />

              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                gap={1}
                sx={{ mt: 1 }}
              >
                <Typography variant="caption" color="text.secondary">
                  Your email is used for account verification and recovery.
                </Typography>

                <Button
                  size="small"
                  startIcon={<Mail size={15} />}
                  onClick={handleOpenEmailModal}
                  disabled={googleReauthLoading}
                  sx={{
                    flexShrink: 0,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  {googleReauthLoading ? "Please wait..." : "Change email"}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Box>

        {/* Change email modal*/}
        <DynamicModal
          open={openEmailModal}
          title="Change email address"
          description="Enter your new email address. A verification link will be sent to confirm the change."
          confirmColor="primary"
          confirmText={formik.isSubmitting ? "Please wait..." : "Send link"}
          onClose={() => setOpenEmailModal(false)}
          onConfirm={formik.handleSubmit}
          disabled={!formik.isValid || formik.isSubmitting}
          type="Change Email"

        >
          <Stack spacing={2}>
            <TextField
              label="New email address"
              name="newEmail"
              value={formik.values.newEmail}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.newEmail && Boolean(formik.errors.newEmail)
              }
              helperText={
                formik.touched.newEmail && formik.errors.newEmail
              }
              fullWidth
              size="small"
              sx={
                getAuthTextFieldSx({
                  theme,
                  mode,
                  touched: formik.touched.newEmail,
                  error: formik.errors.newEmail,
                })
              }
            />
            {currentUser?.hasPassword && (
              // for password email and password base only.
              <TextField
                label="Current password"
                name="password"
                type={showEmailAuthPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                // helperText={
                //   formik.touched.password && formik.errors.password
                // }
                helperText={
                  formik.touched.password
                    ? formik.errors.password || " "
                    : " "
                }
                fullWidth
                size="small"
                sx={
                  getAuthTextFieldSx({
                    theme,
                    mode,
                    touched: formik.touched.password,
                    error: formik.errors.password,
                  })
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showEmailAuthPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        onClick={() =>
                          setShowEmailAuthPassword((prev) => !prev)
                        }
                        edge="end"
                      >
                        {showEmailAuthPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            )}
          </Stack>
        </DynamicModal>
      </Paper>

      {/* APPEARANCE SECTION */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 3.5 },
          borderRadius: 4,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              width: 42,
              height: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 2.5,
              color: "primary.main",
              bgcolor: "rgba(255,194,68,0.12)",
            }}
          >
            <Palette size={21} />
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={750}>
              Appearance
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Personalize your Nestfinity experience.
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <AppearanceSettings />
      </Paper>

      {/* SECURITY SECTION */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 3.5 },
          borderRadius: 4,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              width: 42,
              height: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 2.5,
              color: "primary.main",
              bgcolor:
                mode === "dark"
                  ? "rgba(255,194,68,0.12)"
                  : "rgba(255,194,68,0.16)",
            }}
          >
            <ShieldCheck size={21} />
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={750}>
              Security
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentUser?.hasPassword
                ? "Manage your password and keep your account secure."
                : "Add a password or connect another sign-in method to your account."}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3, borderColor: "divider" }} />
        {/* Connected Accounts */}
        <Box>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            gap={2}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2.5,
                  bgcolor: "action.hover",
                }}
              >
                <Link2 size={20} />
              </Box>

              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Google account
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {currentUser?.isGoogleLinked
                    ? "Your Google account is connected to Nestfinity."
                    : "Connect Google for another secure way to sign in."}
                </Typography>
              </Box>
            </Stack>

            {currentUser?.isGoogleLinked ? (
              <Button
                variant="outlined"
                color="success"
                startIcon={<CheckCircle2 size={17} />}
                disabled
                sx={{
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 650,
                  "&.Mui-disabled": {
                    color: "success.main",
                    borderColor: "success.main",
                    opacity: 1,
                  },
                  "&.Mui-disabled .MuiButton-startIcon": {
                    color: "success.main",
                  },
                }}
              >
                Connected
              </Button>
            ) : (
              <Button
                variant="outlined"
                onClick={handleConnectGoogle}
                disabled={googleReauthLoading}
                startIcon={<Link2 size={17} />}
                sx={{
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 650,
                  borderColor: "divider",
                  color: "text.primary",
                  "&:hover": {
                    borderColor: "primary.main",
                    bgcolor: "action.hover",
                  },
                }}
              >
                {googleReauthLoading ? "Please wait..." : "Connect Google"}
              </Button>
            )}
          </Stack>
        </Box>

        <Divider sx={{ my: 3, borderColor: "divider" }} />

        <Stack spacing={2.5}>
          {/* <Box>
            <Typography variant="subtitle2" fontWeight={700} mb={0.5}>
              Update password
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Leave both password fields empty if you only want to update
              your profile information.
            </Typography>
          </Box> */}

          <Typography variant="subtitle2" fontWeight={700} mb={0.5}>
            {currentUser?.hasPassword ? "Change password" : "Set password"}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {currentUser?.hasPassword
              ? "Enter a new password only if you want to change your existing password. Leave both fields empty to update your other profile information."
              : "Set a password to sign in with your email and password. Leave both fields empty if you only want to update your profile information."}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              label="New password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={passwordFormik.values.password}
              onChange={(e) => {
                const value = e.target.value;

                passwordFormik.setFieldValue("password", value);
                setPassword(value);
              }}
              onBlur={passwordFormik.handleBlur}
              error={Boolean(
                passwordFormik.touched.password &&
                passwordFormik.errors.password
              )}
              helperText={
                passwordFormik.touched.password
                  ? passwordFormik.errors.password || " "
                  : " "
              }
              fullWidth
              size="small"
              sx={getAuthTextFieldSx({
                theme,
                mode,
                // touched: passwordFormik.touched.password,
                error: passwordFormik.errors.password,
              })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={passwordFormik.values.confirmPassword}
              onChange={(e) => {
                passwordFormik.handleChange(e);
                setConfirmPassword(e.target.value);
              }}
              onBlur={passwordFormik.handleBlur}
              error={
                Boolean(
                  passwordFormik.touched.confirmPassword &&
                  passwordFormik.errors.confirmPassword
                )
              }
              helperText={
                passwordFormik.touched.confirmPassword
                  ? passwordFormik.errors.confirmPassword || " "
                  : " "
              }
              fullWidth
              size="small"
              sx={getAuthTextFieldSx({
                theme,
                mode,
                // touched: passwordFormik.touched.confirmPassword,
                error: passwordFormik.errors.confirmPassword,
              })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      edge="end"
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
            />

          </Box>

          <Divider sx={{ borderColor: "divider" }} />

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body2" fontWeight={650}>
                Save your changes
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Your profile updates and optional password change are saved together.
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={showSaveChangesModal}
              disabled={isUpdate || !hasProfileChanges || !!passwordFormik.errors.confirmPassword}
              sx={{
                borderRadius: 2.5,
                px: { xs: 2.5, sm: 2.5, md: 2 },
                py: { xs: 1.15, sm: 1.15, md: 1 },
                fontSize: { xs: "0.875rem", md: "0.8125rem", lg: "0.875rem" },
                fontWeight: 700,
                textTransform: "none",
                whiteSpace: "nowrap",
                minWidth: { xs: "auto", md: 0 },
                boxShadow: "none",
                "&:hover": { boxShadow: 1 },
              }}
            >
              {isUpdate ? "Please wait..." : "Save changes"}
            </Button>
          </Box>
        </Stack>

        {/* Existing profile/password update confirmation */}
        <DynamicModal
          open={saveChangesModal}
          title="Save account changes?"
          // description={
          //   currentUser?.hasPassword
          //     ? "Enter your current password to confirm these account changes."
          //     : "Confirm your account changes."
          // }
          description={
            currentUser?.hasPassword
              ? "Enter your current password to confirm these account changes."
              : googlePasswordVerified && password
                ? "Your Google account has been verified. Confirm to set your Nestfinity password."
                : "Confirm your account changes."
          }
          confirmText={isUpdate || savePasswordFormik.isSubmitting ? "Please wait..." : "Confirm changes"}
          confirmColor="primary"
          onConfirm={savePasswordFormik.handleSubmit}
          disabled={!savePasswordFormik.isValid || savePasswordFormik.isSubmitting || isUpdate}
          onClose={() => {
            setSaveChangesModal(false);
            setPassword("");
            setConfirmPassword("");
            setSaveAuthPassword("");
            passwordFormik.resetForm();
            savePasswordFormik.resetForm();
          }}
        >
          {currentUser?.hasPassword && (
            <TextField
              label="Current password"
              name="saveAuthPassword"
              type={showSaveAuthPassword ? "text" : "password"}
              value={savePasswordFormik.values.saveAuthPassword}
              onChange={(e) => {
                savePasswordFormik.handleChange(e);
                setSaveAuthPassword(e.target.value);
              }}
              onBlur={savePasswordFormik.handleBlur}
              error={Boolean(
                savePasswordFormik.touched.saveAuthPassword &&
                savePasswordFormik.errors.saveAuthPassword
              )}
              helperText={
                savePasswordFormik.touched.saveAuthPassword
                  ? savePasswordFormik.errors.saveAuthPassword || " "
                  : " "
              }
              fullWidth
              size="small"
              autoFocus
              sx={getAuthTextFieldSx({
                theme,
                mode,
                touched: savePasswordFormik.touched.saveAuthPassword,
                error: savePasswordFormik.errors.saveAuthPassword,
              })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showSaveAuthPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowSaveAuthPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showSaveAuthPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}
        </DynamicModal>

        <DynamicModal
          open={openGoogleLinkModal}
          title="Connect your Google account"
          description="Enter your current password to verify your identity before connecting Google."
          confirmText={
            googleLinkFormik.isSubmitting
              ? "Verifying..."
              : "Continue"
          }
          confirmColor="primary"
          onConfirm={googleLinkFormik.handleSubmit}
          disabled={
            !googleLinkFormik.isValid ||
            googleLinkFormik.isSubmitting
          }
          onClose={() => {
            setOpenGoogleLinkModal(false);
            googleLinkFormik.resetForm();
          }}
        >
          <TextField
            label="Current password"
            name="password"
            type={showGoogleLinkPassword ? "text" : "password"}
            value={googleLinkFormik.values.password}
            onChange={googleLinkFormik.handleChange}
            onBlur={googleLinkFormik.handleBlur}
            error={
              googleLinkFormik.touched.password &&
              Boolean(googleLinkFormik.errors.password)
            }
            helperText={
              googleLinkFormik.touched.password
                ? googleLinkFormik.errors.password || " "
                : " "
            }
            fullWidth
            size="small"
            autoFocus
            sx={getAuthTextFieldSx({
              theme,
              mode,
              touched: googleLinkFormik.touched.password,
              error: googleLinkFormik.errors.password,
            })}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={
                      showGoogleLinkPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowGoogleLinkPassword((prev) => !prev)
                    }
                    edge="end"
                  >
                    {showGoogleLinkPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </DynamicModal>
      </Paper >

      {/* ACCOUNT MANAGEMENT SECTION */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 3.5 },
          borderRadius: 4,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
        }
        }
      >
        <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              width: 42,
              height: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 2.5,
              color: "text.secondary",
              bgcolor: "action.hover",
            }}
          >
            <LockKeyhole size={21} />
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={750}>
              Account management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your current session or remove your account.
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3, borderColor: "divider" }} />

        {/* Logout */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
            py: 0.5,
          }}
        >
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              Log out
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign out of Nestfinity on this device.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<LogOut size={17} />}
            onClick={() => setShowLogoutModal(true)}
            sx={{
              borderRadius: 2.5,
              px: 2.5,
              py: 1,
              textTransform: "none",
              fontWeight: 650,
              borderColor: "divider",
              color: "text.primary",
              "&:hover": {
                borderColor: "primary.main",
                bgcolor: "action.hover",
              },
            }}
          >
            Log out
          </Button>
        </Box>

        <Divider sx={{ my: 3, borderColor: "divider" }} />

        {/* Danger zone */}
        <Box
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 3,
            border: "1px solid",
            borderColor:
              mode === "dark"
                ? "rgba(255,110,110,0.35)"
                : "rgba(211,47,47,0.25)",
            bgcolor:
              mode === "dark"
                ? "rgba(211,47,47,0.06)"
                : "rgba(211,47,47,0.025)",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
            gap={2}
          >
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight={750}
                color={mode === "light" ? "error.main" : "error.light"}
              >
                Delete account
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, maxWidth: 480, lineHeight: 1.7 }}
              >
                This deactivates your account. Make sure you understand the
                recovery period before proceeding.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="error"
              startIcon={<Trash2 size={17} />}
              disabled={googleReauthLoading}
              onClick={() => {
                if (currentUser?.hasPassword) {
                  handleShowDeleteModal();
                } else {
                  handleGoogleReauthentication("delete-account");
                }
              }}
              sx={{
                flexShrink: 0,
                borderRadius: 2.5,
                px: 2.5,
                py: 1,
                fontWeight: 650,
                textTransform: "none",
                backgroundColor: mode === "dark" && "error.light"

              }}
            >
              {googleReauthLoading ? "Please wait..." : "Delete account"}
            </Button>
          </Stack>
        </Box>

        <LogoutConfirmation
          open={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
        />

        {/* Delete confirmation */}
        <DynamicModal
          open={showDeleteModal}
          title="Delete your account?"
          description="Your account will be deactivated. Enter your password to confirm this action."
          confirmText={loading || delPasswordFormik.isSubmitting
            ? "Please wait..." : "Delete account"}
          confirmColor="error"
          onConfirm={delPasswordFormik.handleSubmit}
          disabled={!delPasswordFormik.isValid || delPasswordFormik.isSubmitting || loading}
          onClose={() => {
            setShowDeleteModal(false);
            setReAuthPassword("");
          }}
        >
          <TextField
            label="Current password"
            name="reAuthPassword"
            type={showReAuthPassword ? "text" : "password"}
            value={delPasswordFormik.values.reAuthPassword}
            onChange={(e) => {
              delPasswordFormik.handleChange(e);
              setReAuthPassword(e.target.value);
            }}
            onBlur={delPasswordFormik.handleBlur}
            error={
              Boolean(
                delPasswordFormik.touched.reAuthPassword &&
                delPasswordFormik.errors.reAuthPassword
              )
            }
            helperText={
              delPasswordFormik.touched.reAuthPassword
                ? delPasswordFormik.errors.reAuthPassword || " "
                : " "
            }
            fullWidth
            size="small"
            autoFocus
            sx={
              getAuthTextFieldSx({
                theme,
                mode,
                touched: delPasswordFormik.touched.reAuthPassword,
                error: delPasswordFormik.errors.reAuthPassword,
              })
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={
                      showReAuthPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowReAuthPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showReAuthPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !delPasswordFormik.isSubmitting) {
                e.preventDefault();
                delPasswordFormik.handleSubmit();
              }
            }}
          />
        </DynamicModal>
      </Paper >
    </Box >
  );

}