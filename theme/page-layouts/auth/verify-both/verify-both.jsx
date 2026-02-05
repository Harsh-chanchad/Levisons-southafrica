import React, { useEffect, useId, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import styles from "./verify-both.less";
import sharedStyles from "../shared-form-styles.less";
import { useGlobalTranslation } from "fdk-core/utils";
import ForcedLtr from "../../../components/forced-ltr/forced-ltr";
import Loader from "../../../components/loader/loader";
import { translateDynamicLabel } from "../../../helper/utils";
import { useSnackbar } from "../../../helper/hooks";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";

function VerifyBoth({
  isShowMobileOtp = true,
  isShowEmailOtp = true,
  submittedMobile = "",
  mobileOtpResendTime = 0,
  mobileFormError = null,
  submittedEmail = "",
  emailOtpResendTime = 0,
  emailFormError = null,
  isValidMobileOtp = false,
  isValidEmailOtp = false,
  onVerifyMobileSubmit = () => { },
  onResendMobileOtpClick = () => { },
  onVerifyEmailSubmit = () => { },
  onResendEmailOtpClick = () => { },
  isVerifying = false,
  onBackClick = () => { },
}) {
  return (
    <div className={styles.verifyBoth}>
      {isVerifying ? (
        <div className={styles.loaderContainer}>
          <Loader customClassName={styles.loaderWrapper} />
        </div>
      ) : (
        <>
          {isShowMobileOtp && (
            <VerifyMobile
              error={mobileFormError}
              isSubmitted={isValidMobileOtp}
              {...{
                submittedMobile,
                mobileOtpResendTime,
                onVerifyMobileSubmit,
                onResendMobileOtpClick,
              }}
            />
          )}
          {isShowEmailOtp && (
            <VerifyEmail
              error={emailFormError}
              isSubmitted={isValidEmailOtp}
              onBackClick={onBackClick}
              {...{
                submittedEmail,
                emailOtpResendTime,
                onVerifyEmailSubmit,
                onResendEmailOtpClick,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default VerifyBoth;

function VerifyMobile({
  submittedMobile = "",
  mobileOtpResendTime = 0,
  error = null,
  isSubmitted = false,
  onVerifyMobileSubmit = () => { },
  onResendMobileOtpClick = () => { },
}) {
  const { t } = useGlobalTranslation("translation");
  const [isOtpFocused, setIsOtpFocused] = useState(false);
  const {
    handleSubmit,
    register,
    watch,
    formState: { errors, isValid },
    setError,
    clearErrors,
    resetField,
  } = useForm({
    defaultValues: {
      otp: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });
  const mobileOtpId = useId();

  const isResendBtnDisabled = mobileOtpResendTime > 0;

  useEffect(() => {
    if (error) {
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  const handleOtpChange = () => {
    if (watch("otp")?.length > 0) {
      setIsOtpFocused(true);
    } else {
      setIsOtpFocused(false);
    }
  };

  const resendOtp = () => {
    resetField("otp");
    setIsOtpFocused(false);
    onResendMobileOtpClick();
  };

  return (
    <form
      className="bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]"
      onSubmit={handleSubmit(onVerifyMobileSubmit)}
    >
      {/* VERIFY MOBILE Title */}
      <h1 className="font-poppins font-medium text-[13px] md:text-[14.5px] leading-[16.25px] md:leading-[18.13px] tracking-[1.3px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] mb-4 md:mb-6">
        {t("resource.auth.verify_mobile")}
      </h1>

      {/* Display all validation errors */}
      {(Object.keys(errors).length > 0 || errors.root) && (
        <div className={styles.errorBox}>
          <ul className={styles.errorList}>
            {errors.otp && (
              <li className={styles.errorItem}>
                {errors.otp.message}
              </li>
            )}
            {errors.root && (
              <li className={styles.errorItem}>
                {translateDynamicLabel(errors.root.message, t)}
              </li>
            )}
          </ul>
        </div>
      )}

      <div className="mt-6 mb-4">
        {/* OTP Sent Message */}
        <p className="font-poppins font-normal text-[13px] md:text-[14.5px] leading-[19.5px] md:leading-[21.75px] text-center text-[#424242] mb-6">
          {`${t("resource.common.otp_sent_to")} `}
          <ForcedLtr text={submittedMobile} />
        </p>

        {/* OTP Input */}
        <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors?.root || errors?.otp ? sharedStyles.error : ""}`}>
          <div className={sharedStyles.inputContainer}>
            {(isOtpFocused || (watch("otp") && watch("otp") !== "")) && (
              <label
                htmlFor={mobileOtpId}
                className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
              >
                {t("resource.common.enter_otp")}
              </label>
            )}
            <input
              id={mobileOtpId}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              maxLength={4}
              dir="ltr"
              placeholder={!(isOtpFocused || (watch("otp") && watch("otp") !== "")) ? t("resource.common.enter_otp") : ""}
              className={`${sharedStyles.inputField} ${errors?.root || errors?.otp ? sharedStyles.inputError : ""}`}
              onFocus={() => setIsOtpFocused(true)}
              onBlur={() => {
                if (!watch("otp") || watch("otp") === "") {
                  setIsOtpFocused(false);
                }
              }}
              onChange={() => handleOtpChange()}
              onInput={(e) => {
                e.target.value = e.target.value
                  .replace(/[^0-9]/g, "")
                  .slice(0, 4);
              }}
              {...register("otp", {
                validate: (value) => /^[0-9]{4}$/.test(value) || t("resource.common.enter_valid_otp"),
              })}
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[13px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none hover:bg-[#4242420d] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-300"
        style={{ border: "1px solid #424242" }}
        type="submit"
        disabled={isSubmitted}
      >
        <div className={styles.submitButtonContent}>
          {isSubmitted ? (
            <div className={styles.submittingContent}>
              {/* <div className={styles.buttonLoader}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 50 50"
                  style={{ animation: 'spin 1s linear infinite' }}
                >
                  <circle
                    cx="25"
                    cy="25"
                    r="20"
                    fill="none"
                    stroke="#424242"
                    strokeWidth="4"
                    strokeDasharray="80, 200"
                    strokeLinecap="round"
                  />
                </svg>
              </div> */}
              <span className={styles.submittingText}>
                Submitting...
              </span>
            </div>
          ) : (
            t("resource.facets.submit_action")
          )}
        </div>
      </button>

      {/* Resend OTP */}
      <div className="flex items-center justify-center mt-6">
        <button
          className={`${sharedStyles.loginActionButton} bg-transparent border-none font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] cursor-pointer focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed`}
          type="button"
          onClick={resendOtp}
          disabled={isResendBtnDisabled || isSubmitted}
        >
          {`${t("resource.common.resend_otp")}${isResendBtnDisabled ? ` (${mobileOtpResendTime}S)` : ""}`}
        </button>
      </div>
    </form>
  );
}

function VerifyEmail({
  submittedEmail = "",
  emailOtpResendTime = 0,
  error = null,
  isSubmitted = false,
  onVerifyEmailSubmit = () => { },
  onResendEmailOtpClick = () => { },
  onBackClick = () => { },
}) {
  const { t } = useGlobalTranslation("translation");
  const [emailCode, setEmailCode] = useState(["", "", "", ""]);
  const [emailCodeError, setEmailCodeError] = useState(null);
  const emailCodeInputRefs = useRef([]);

  const isResendBtnDisabled = emailOtpResendTime > 0;

  useEffect(() => {
    if (error) {
      setEmailCodeError(translateDynamicLabel(error?.message || error, t));
    } else {
      setEmailCodeError(null);
    }
  }, [error, t]);

  useEffect(() => {
    if (emailCodeInputRefs.current[0]) {
      emailCodeInputRefs.current[0]?.focus();
    }
  }, []);

  const handleEmailCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits
    
    const newCode = [...emailCode];
    newCode[index] = value.slice(0, 1); // Only allow single digit
    setEmailCode(newCode);
    setEmailCodeError(null);

    // Auto-focus next input
    if (value && index < 3) {
      emailCodeInputRefs.current[index + 1]?.focus();
    }
  };

  const handleEmailCodeKeyDown = (index, e) => {
    if (e.key === "Backspace" && !emailCode[index] && index > 0) {
      emailCodeInputRefs.current[index - 1]?.focus();
    }
  };

  const handleEmailCodePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4);
    if (/^\d+$/.test(pastedData)) {
      const newCode = [...emailCode];
      for (let i = 0; i < 4; i++) {
        newCode[i] = pastedData[i] || "";
      }
      setEmailCode(newCode);
      setEmailCodeError(null);
      const nextEmptyIndex = newCode.findIndex((digit) => !digit);
      if (nextEmptyIndex !== -1) {
        emailCodeInputRefs.current[nextEmptyIndex]?.focus();
      } else {
        emailCodeInputRefs.current[3]?.focus();
      }
    }
  };

  const handleEmailCodeSubmit = (e) => {
    e.preventDefault();
    const code = emailCode.join("");
    if (code.length !== 4) {
      setEmailCodeError(t("resource.common.enter_valid_otp") || "Please enter the complete code");
      return;
    }
    
    setEmailCodeError(null);
    onVerifyEmailSubmit({ otp: code });
  };

  const handleResendEmailCode = () => {
    if (emailOtpResendTime > 0) return;
    
    setEmailCode(["", "", "", ""]);
    setEmailCodeError(null);
    onResendEmailOtpClick();
    emailCodeInputRefs.current[0]?.focus();
  };

  const handleBackClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    onBackClick();
  };

  return (
    <div className={styles.emailCodeFormWrapper}>
      <div className={styles.titleWithBack}>
        <button
          type="button"
          onClick={handleBackClick}
          className={styles.backButton}
        >
          <SvgWrapper svgSrc="soft-left-arrow" />
          <span>Back</span>
        </button>
        <h1 className={`${styles.initialLoginTitle} ${styles.emailCodeTitleMargin}`}>
          {t("resource.auth.verify_email")}
        </h1>
      </div>
      <p className={styles.emailCodeMessage}>
        {`${t("resource.common.otp_sent_to")} ${submittedEmail}`}
      </p>
      
      <form onSubmit={handleEmailCodeSubmit}>
        <div className={styles.emailCodeInputs}>
          {emailCode.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (emailCodeInputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              className={`${styles.emailCodeInput} ${emailCodeError ? styles.emailCodeInputError : ""}`}
              value={digit}
              onChange={(e) => handleEmailCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleEmailCodeKeyDown(index, e)}
              onPaste={handleEmailCodePaste}
            />
          ))}
        </div>

        {emailCodeError && (
          <div className={styles.emailCodeError}>{emailCodeError}</div>
        )}

        <div className={styles.emailCodeResend}>
          <span>{"Didn't receive code? "}</span>
          <button
            type="button"
            className={styles.resendLink}
            onClick={handleResendEmailCode}
            disabled={emailOtpResendTime > 0 || isSubmitted}
          >
            {t("resource.common.resend_otp") || "Resend"}
          </button>
          {emailOtpResendTime > 0 && (
            <span> {t("resource.common.in") || "in"} {emailOtpResendTime}s</span>
          )}
        </div>

        <button 
          type="submit" 
          className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none hover:bg-[#4242420d] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-300"
          style={{ border: "1px solid #424242" }}
          disabled={isSubmitted}
        >
          {isSubmitted ? ("SUBMITTING...") : (t("resource.facets.submit_action") || "SUBMIT")}
        </button>
      </form>
    </div>
  );
}
