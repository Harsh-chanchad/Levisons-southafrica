import { useAccounts, useSnackbar } from "../../helper/hooks";
import {
  validateEmailField,
} from "../../helper/utils";


const useLoginEmailOtp = ({ fpi }) => {
  const { sendEmailOtpForLogin, verifyEmailOtp } = useAccounts({ fpi });
  const { showSnackbar } = useSnackbar();

  const handleLoginWithEmailOtp = ({ email }) => {
    if (!email || !validateEmailField(email)) {
      showSnackbar("Please enter a valid email address", "error");
      return Promise.reject(new Error("Invalid email"));
    }

    return sendEmailOtpForLogin({ email })
      .then((response) => {
        // Check if the response indicates success
        if (response?.success) {
          // Return response to trigger .then() in login-page.jsx which will show OTP form
          return Promise.resolve(response);
        }
        // If success is false, show error and reject
        showSnackbar("Failed to send OTP. Please try again.", "error");
        return Promise.reject(new Error("Failed to send OTP"));
      })
      .catch((err) => {
        // Show error snackbar
        const errorMessage = err?.message || "Failed to send email OTP. Please try again.";
        showSnackbar(errorMessage, "error");
        return Promise.reject(err);
      })
      .finally(() => {
        // setGetOtpLoading(false);
      });
  };

  const handleVerifyEmailOtp = ({ email, otp }) => {
    if (!email || !otp) {
      showSnackbar("Please provide email and OTP code", "error");
      return Promise.reject(new Error("Missing email or OTP"));
    }

    const payload = {
      otp,
      email,
      registerToken: "",
      action: "login",
      isRedirection: true,
    };

    return verifyEmailOtp(payload)
      .then((response) => {
        // Check if user exists
        const { user_exists: userExists } = response || {};
        if (userExists) {
          showSnackbar("Login successful!", "success");
          return response;
        } else {
          // User doesn't exist - might need to redirect to registration
          showSnackbar("User not found. Please create an account.", "error");
          return Promise.reject(new Error("User not found"));
        }
      })
      .catch((err) => {
        // Handle specific error cases
        if (err?.details?.meta?.is_deleted) {
          showSnackbar("Account has been deleted", "error");
          // Could redirect to account-locked page here if needed
          return Promise.reject(err);
        }
        
        const errorMessage = err?.message || "Failed to verify OTP. Please try again.";
        // showSnackbar(errorMessage, "error");
        return Promise.reject(err);
      });
  };

  // Resend OTP - reuses the same function as sending initial OTP
  const handleResendEmailOtp = ({ email }) => {
    return handleLoginWithEmailOtp({ email });
  };

  return {
    handleLoginWithEmailOtp,
    handleVerifyEmailOtp,
    handleResendEmailOtp,
  };
};

export default useLoginEmailOtp;
