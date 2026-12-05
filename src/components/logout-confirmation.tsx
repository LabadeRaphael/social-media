
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DynamicModal from "@/components/dynamic-modal";
import { toast } from "react-hot-toast"; // Use your existing toast import
import { useLogout } from "@/react-query/user-hook";

interface LogoutConfirmationProps {
  open: boolean;
  onClose: () => void;
}

export default function LogoutConfirmation({
  open,
  onClose,
}: LogoutConfirmationProps) {
  const router = useRouter();
  const [isLogout, setIsLogout] = useState(false);
    const { logout } = useLogout();
  const handleLogout = async () => {
    try {
      setIsLogout(true);

      const response = await logout();

      toast.success(response?.message || "Logged out successfully");

      onClose();

      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || "Failed to log out");
    } finally {
      setIsLogout(false);
    }
  };

  return (
    <DynamicModal
      open={open}
      title="Log out of Nestfinity?"
      description="You will be signed out of your account on this device."
      confirmText={isLogout ? "Logging out..." : "Yes, log out"}
      confirmColor="error"
      disabled={isLogout}
      onClose={onClose}
      onConfirm={handleLogout}
    />
  );
}
