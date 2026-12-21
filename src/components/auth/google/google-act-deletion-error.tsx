"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";

const googleDeleteErrorMessages: Record<string, string> = {

  google_account_not_linked:
    'The selected Google account is not linked to your Nestfinity account. Please try again with the Google account you originally connected.',

  google_link_verification_failed:
    "Your Google linking verification has expired. Please reconnect your Google account to continue.",

  google_session_invalid:
    "Your session has expired. Please sign in again.",

  google_session_mismatch:
    'Your account verification session does not match. Please restart the verification process.',

  google_delete_verification_failed:
    "The Google account could not be verified against your Nestfinity account.",

  google_access_denied:
    'Google authentication was cancelled. You can try again whenever you are ready.',

  google_account_deleted:
    "This account has already been deleted. Please recover your account.",

  google_email_unverified:
    'Your Google email address has not been verified. Please verify it with Google first.',

  google_auth_failed:
    "Something went wrong during Google verification. Please try again.",

  google_auth_network_error:
    "Unable to connect to Google. Check your internet connection and try again.",

};

const GoogleDeleteError = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const error = searchParams.get("error");

  useEffect(() => {
    if (!error) return;

    const message = googleDeleteErrorMessages[error];

    if (message) {
      toast.error(message);
    }

    // Remove the error parameter after displaying the toast.
    const params = new URLSearchParams(searchParams.toString());
    params.delete("error");

    const query = params.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [error, pathname, router, searchParams]);

  return null;
};

export default GoogleDeleteError;

