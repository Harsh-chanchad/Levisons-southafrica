import { useState, useMemo, useEffect, useRef } from "react";
import { useAccounts } from "../../helper/hooks";
import { useGlobalTranslation, useNavigate } from "fdk-core/utils";
import { translateDynamicLabel } from "../../helper/utils";
import { useSnackbar } from "../../helper/hooks";

const useVerifyDetails = ({ fpi, verifyBothData }) => {
  const { t } = useGlobalTranslation("translation");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [mobileFormError, setMobileFormError] = useState(null);
  const [isValidMobileOtp, setIsValidMobileOtp] = useState(false);
  const [mobileOtpResendTime, setMobileOtpResendTime] = useState(30);
  const mobileTimerRef = useRef(null);

  const [emailFormError, setEmailFormError] = useState(null);
  const [isValidEmailOtp, setIsValidEmailOtp] = useState(false);
  const [emailOtpResendTime, setEmailOtpResendTime] = useState(90);
  const emailTimerRef = useRef(null);

  const {
    verifyMobileOtp,
    resendVerifyMobileOtp,
    verifyEmailOtp,
    resendVerifyEmailOtp,
    openHomePage,
  } = useAccounts({
    fpi,
  });

  const isShowVerifyMobile = useMemo(
    () => !!verifyBothData?.verify_mobile_otp,
    [verifyBothData],
  );

  const isShowMobileOtp = useMemo(() => {
    return isShowVerifyMobile;
  }, [isShowVerifyMobile]);

  const isShowVerifyEmail = useMemo(
    () => !!verifyBothData?.verify_email_otp,
    [verifyBothData],
  );

  console.log("isShowVerifyEmail", isShowVerifyEmail);

  const isShowEmailOtp = useMemo(() => {
    return isShowVerifyEmail;
  }, [isShowVerifyEmail]);

  const mobileTimer = (time) => {
    if (mobileTimerRef.current) {
      clearInterval(mobileTimerRef.current);
    }
    setMobileOtpResendTime(time);
    mobileTimerRef.current = setInterval(() => {
      setMobileOtpResendTime((prevRemaining) => {
        if (prevRemaining <= 0) {
          clearInterval(mobileTimerRef.current);
          return 0;
        }
        return prevRemaining - 1;
      });
    }, 1000);
  };

  const emailTimer = (time) => {
    if (emailTimerRef.current) {
      clearInterval(emailTimerRef.current);
    }

    setEmailOtpResendTime(time);

    emailTimerRef.current = setInterval(() => {
      setEmailOtpResendTime((prevRemaining) => {
        if (prevRemaining <= 1) {
          clearInterval(emailTimerRef.current);
          return 0;
        }
        return prevRemaining - 1;
      });
    }, 1000);
  };

  const handleVerifyMobile = (data) => {
    if (!data.otp) {
      return;
    }
    const payload = {
      requestId: verifyBothData?.request_id,
      registerToken: verifyBothData?.register_token,
      otp: data.otp,
      isEmailVerified: false,
      isRedirection: true,
    };
    verifyMobileOtp(payload)
      .then(() => {
        setIsValidMobileOtp(true);
      })
      .catch((err) => {
        setIsValidMobileOtp(false);
        setMobileFormError({
          message: err?.message || t("resource.common.error_message"),
        });
      });
  };

  const handleResendMobileOtp = () => {
    const payload = {
      mobile: verifyBothData.mobile,
      countryCode: verifyBothData.country_code,
      token: verifyBothData.resend_token,
    };
    resendVerifyMobileOtp(payload)
      .then((res) => {
        setMobileOtpResendTime(res?.resend_timer || 30);
        mobileTimer(res?.resend_timer || 30);
        setMobileFormError(null);
      })
      .catch((err) => {
        setIsValidMobileOtp(false);
        setMobileFormError({
          message: err?.message || t("resource.common.error_message"),
        });
      });
  };

  const handleVerifyEmail = (data) => {
    if (!data.otp) {
      return;
    }
    const payload = {
      otp: data?.otp,
      email: verifyBothData?.email,
      registerToken: verifyBothData?.register_token,
      action: "register",
      isRedirection: true,
    };
    verifyEmailOtp(payload)
      .then(() => {
        setIsValidEmailOtp(true);
        showSnackbar("email verified successfully", "success");
      })
      .catch((err) => {
        setIsValidEmailOtp(false);
        setEmailFormError({
          message:
            translateDynamicLabel(err?.message, t) ||
            t("resource.common.error_message"),
        });
      });
  };
  const handleResendEmailOtp = () => {
    const payload = {
      email: verifyBothData.email,
      registerToken: verifyBothData.register_token,
      token: verifyBothData.resend_email_token,
    };
    resendVerifyEmailOtp(payload)
      .then((res) => {
        setEmailOtpResendTime(90);
        emailTimer(90);
        setEmailFormError(null);
      })
      .catch((err) => {
        setIsValidEmailOtp(false);
        setEmailFormError({
          message: err?.message || t("resource.common.error_message"),
        });
      });
  };

  useEffect(() => {
    if (verifyBothData) {
      mobileTimer(verifyBothData?.resend_timer || 30);
      emailTimer(90);
    } else {
      setMobileFormError(null);
      setEmailFormError(null);
      setIsValidMobileOtp(false);
      setIsValidEmailOtp(false);
    }
    return () => {
      clearInterval(mobileTimerRef.current);
      clearInterval(emailTimerRef.current);
    };
  }, [verifyBothData]);

  return {
    isShowMobileOtp,
    isShowEmailOtp,
    submittedMobile: verifyBothData?.mobile || "",
    mobileOtpResendTime,
    mobileFormError,
    submittedEmail: verifyBothData?.email || "",
    emailOtpResendTime,
    emailFormError,
    isValidMobileOtp,
    isValidEmailOtp,
    onVerifyMobileSubmit: handleVerifyMobile,
    onResendMobileOtpClick: handleResendMobileOtp,
    onVerifyEmailSubmit: handleVerifyEmail,
    onResendEmailOtpClick: handleResendEmailOtp,
  };
};

export default useVerifyDetails;
