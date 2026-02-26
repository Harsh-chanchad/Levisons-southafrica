import React, { useState, useRef, useEffect, useId } from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./login-page.less";
import sharedStyles from "../auth/shared-form-styles.less";
import LoginPassword from "../../page-layouts/login/component/login-password/login-password";
import LoginOtp from "../../page-layouts/login/component/login-otp/login-otp";
import LoginModeButton from "../../page-layouts/login/component/login-mode-button/login-mode-button";
import LoginRegisterToggle from "../../page-layouts/auth/login-register-toggle/login-register-toggle";
import TermPrivacy from "../../page-layouts/login/component/term-privacy/term-privacy";
import { useGlobalTranslation } from "fdk-core/utils";
import GoogleLoginButton from "../../page-layouts/login/component/soacial-login-button/google-login-button";
import FacebookLogin from "../../page-layouts/login/component/soacial-login-button/facebook-login-button";
import AppleLoginButton from "../../page-layouts/login/component/soacial-login-button/apple-login-button";
import { validateEmailField, translateDynamicLabel } from "../../helper/utils";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
function Login({
  logo = {},
  title,
  subTitle,
  isPassword = false,
  isOtp = true,
  showLoginToggleButton = true,
  registerButtonLabel,
  onLoginToggleClick = () => {},
  onRegisterButtonClick = () => {},
  onLoginFormSubmit = () => {},
  onPreLoginContinue = () => {},
  onSignInWithEmailCode = () => {},
  onVerifyEmailOtp = () => {},
  onResendEmailOtp = () => {},
  checkUserLoading = false,
  mobileInfo,
  submittedMobile,
  setSubmittedMobile,
  otpResendTime,
  otpError,
  isFormSubmitSuccess,
  setIsFormSubmitSuccess,
  onOtpSubmit,
  onResendOtpClick,

  loginButtonText,
  isForgotPassword,
  passwordError,
  onForgotPasswordClick,
  isPasswordLoading = false,
  getOtpLoading,
  googleClientId,
  onGoogleCredential,
  handleGoogleError,
  social,
  facebookAppId,
  appleId,
  appleRedirectURI,
  loginWithFacebookMutation,
  application_id,
  onAppleCredential,
}) {
  const { t } = useGlobalTranslation("translation");
  const emailId = useId();
  const [showInitialForm, setShowInitialForm] = useState(true);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(null);
  const [passwordFormErrors, setPasswordFormErrors] = useState({});
  const [showEmailCodeForm, setShowEmailCodeForm] = useState(false);
  const [emailCode, setEmailCode] = useState(["", "", "", ""]);
  const [emailCodeResendTime, setEmailCodeResendTime] = useState(0);
  const [emailCodeError, setEmailCodeError] = useState(null);
  const emailCodeInputRefs = useRef([]);
  const emailCodeTimerRef = useRef(null);
  const emailCodeTimerCountRef = useRef(0);

  const handleContinue = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const trimmedEmail = email.trim();

    // Validate email
    if (!trimmedEmail) {
      setEmailError("Email address is required.");
      return;
    }

    if (!validateEmailField(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    // Clear error if validation passes
    setEmailError(null);

    // Call onPreLoginContinue with callback to handle user exists
    onPreLoginContinue({
      email: trimmedEmail,
      onUserExists: (userEmail) => {
        // User exists - hide initial form and show password form
        setShowInitialForm(false);
        setEmail(userEmail); // Ensure email is set
        setEmailError(null); // Clear any errors
      },
    });
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (emailError) {
      setEmailError(null);
    }
  };

  const handleEditEmail = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setShowInitialForm(true);
  };

  const handleBackToInitialForm = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setShowInitialForm(true);
    setEmailError(null);
  };

  const handleBackToPasswordForm = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setShowEmailCodeForm(false);
    setEmailCode(["", "", "", ""]);
    setEmailCodeError(null);
    setEmailCodeResendTime(0);
    if (emailCodeTimerRef.current) {
      clearInterval(emailCodeTimerRef.current);
      emailCodeTimerRef.current = null;
    }
    emailCodeTimerCountRef.current = 0;
  };

  const handleSignInWithEmailCode = (e) => {
    e.stopPropagation();
    e.preventDefault();

    // Call the function from useLogin to send email OTP
    onSignInWithEmailCode(email)
      .then(() => {
        console.log("OTP sent successfully"); // Debug log
        // OTP sent successfully - show the email code form
        setShowInitialForm(false); // Hide initial form
        setShowEmailCodeForm(true); // Show OTP form
        // Start timer after a small delay to ensure state is updated
        setTimeout(() => {
          startEmailCodeTimer(90);
        }, 100);
      })
      .catch((error) => {
        // Error is already handled in the function, just log it
        console.error("Failed to send email OTP:", error);
      });
  };

  const startEmailCodeTimer = (seconds) => {
    // Clear any existing timer
    if (emailCodeTimerRef.current) {
      clearInterval(emailCodeTimerRef.current);
      emailCodeTimerRef.current = null;
    }

    // Set initial time immediately
    emailCodeTimerCountRef.current = seconds;
    setEmailCodeResendTime(seconds);

    // Start the timer
    emailCodeTimerRef.current = setInterval(() => {
      emailCodeTimerCountRef.current -= 1;
      const newTime = emailCodeTimerCountRef.current;
      setEmailCodeResendTime(newTime);

      if (newTime <= 0) {
        // Clear timer when it reaches 0
        if (emailCodeTimerRef.current) {
          clearInterval(emailCodeTimerRef.current);
          emailCodeTimerRef.current = null;
        }
        emailCodeTimerCountRef.current = 0;
        setEmailCodeResendTime(0);
      }
    }, 1000);
  };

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
      setEmailCodeError(null); // Clear error on paste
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
      setEmailCodeError("Please enter the complete code");
      return;
    }

    // Verify email OTP
    setEmailCodeError(null);
    onVerifyEmailOtp({ email, otp: code })
      .then((response) => {
        // OTP verified successfully - handle login success
        console.log("OTP verified successfully:", response);
        // The verifyEmailOtp function handles redirection automatically
      })
      .catch((error) => {
        // Error is already handled in the function, just set error state
        setEmailCodeError(error?.message || "Invalid OTP. Please try again.");
        console.error("Failed to verify email OTP:", error);
      });
  };

  const handleResendEmailCode = () => {
    if (emailCodeResendTime > 0) return;

    // Clear the OTP input fields
    setEmailCode(["", "", "", ""]);
    setEmailCodeError(null);

    // Resend the OTP
    onResendEmailOtp({ email })
      .then(() => {
        // OTP resent successfully - restart the timer
        startEmailCodeTimer(90);
        emailCodeInputRefs.current[0]?.focus();
      })
      .catch((error) => {
        // Error is already handled in the function, just log it
        console.error("Failed to resend email OTP:", error);
      });
  };

  const handleSignInWithOtherOptions = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setShowEmailCodeForm(false);
    setEmailCode(["", "", "", ""]);
    setEmailCodeError(null);
  };

  useEffect(() => {
    if (showEmailCodeForm) {
      emailCodeInputRefs.current[0]?.focus();
    }
    // Cleanup timer only on unmount or when form is hidden
    return () => {
      if (emailCodeTimerRef.current) {
        clearInterval(emailCodeTimerRef.current);
        emailCodeTimerRef.current = null;
      }
    };
  }, [showEmailCodeForm]);

  const maskEmail = (email) => {
    if (!email) return "";
    const atIndex = email.indexOf("@");
    if (atIndex === -1) return email;
    const localPart = email.substring(0, atIndex);
    const domain = email.substring(atIndex);
    if (localPart.length <= 4) {
      return `${localPart.substring(0, 2)}**${domain}`;
    }
    return `${localPart.substring(0, 2)}${"*".repeat(Math.max(0, localPart.length - 4))}${localPart.substring(localPart.length - 2)}${domain}`;
  };

  const handleCreateAccountClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onRegisterButtonClick(e);
  };

  return (
    <div className={styles.loginWrapper}>
      <div>
        {!isFormSubmitSuccess && (
          <>
            {logo?.desktop?.url && (
              <FDKLink to={logo?.desktop?.link}>
                <img
                  className={styles.loginLogoDesktop}
                  src={logo?.desktop?.url}
                  alt={logo?.desktop?.alt}
                />
              </FDKLink>
            )}
            {logo?.mobile?.url && (
              <FDKLink to={logo?.mobile?.link}>
                <img
                  className={styles.loginLogoMobile}
                  src={logo?.mobile?.url}
                  alt={logo?.mobile?.alt}
                />
              </FDKLink>
            )}
          </>
        )}
        {showEmailCodeForm && !isFormSubmitSuccess ? (
          <div className={styles.emailCodeFormWrapper}>
            <div className={styles.titleWithBack}>
              <button
                type="button"
                onClick={handleBackToPasswordForm}
                className={styles.backButton}
              >
                <SvgWrapper svgSrc="soft-left-arrow" />
                <span>Back</span>
              </button>
              <h1
                className={`${styles.initialLoginTitle} ${styles.emailCodeTitleMargin}`}
              >
                Sign In with Email Code
              </h1>
            </div>
            <p className={styles.emailCodeMessage}>
              We sent you a one-time use code to {email}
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
                    onChange={(e) =>
                      handleEmailCodeChange(index, e.target.value)
                    }
                    onKeyDown={(e) => handleEmailCodeKeyDown(index, e)}
                    onPaste={handleEmailCodePaste}
                  />
                ))}
              </div>

              {emailCodeError && (
                <div className={styles.emailCodeError}>{emailCodeError}</div>
              )}

              <div className={styles.emailCodeResend}>
                <span>Didn't receive code? </span>
                <button
                  type="button"
                  className={styles.resendLink}
                  onClick={handleResendEmailCode}
                  disabled={emailCodeResendTime > 0}
                >
                  Resend
                </button>
                {emailCodeResendTime > 0 && (
                  <span> in {emailCodeResendTime}s</span>
                )}
              </div>

              <button
                type="button"
                className={styles.otherOptionsLink}
                onClick={handleSignInWithOtherOptions}
              >
                Sign in with other options
              </button>

              <button
                type="submit"
                className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none hover:bg-[#4242420d]"
                style={{ border: "1px solid #424242" }}
              >
                SIGN IN
              </button>
            </form>
          </div>
        ) : showInitialForm && !isFormSubmitSuccess ? (
          <form
            className={styles.initialLoginForm}
            onSubmit={handleContinue}
            noValidate
          >
            <h1 className={styles.initialLoginTitle}>
              {t("resource.auth.login.login_caps") || "LOGIN"}
            </h1>
            <div
              className={`${sharedStyles.inputWrapper} ${emailError ? sharedStyles.error : ""}`}
            >
              <div className={sharedStyles.inputContainer}>
                <label
                  htmlFor={emailId}
                  className={`${sharedStyles.floatingLabel} ${email && email.trim() !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.loginFloatingLabel} ${email && email.trim() !== "" ? styles.active : ""}`}
                  style={{
                    opacity: email && email.trim() !== "" ? 1 : 0,
                  }}
                >
                  {t("resource.common.email_address") || "Email Address"}
                </label>
                <input
                  id={emailId}
                  type="email"
                  className={`${sharedStyles.inputField} ${emailError ? styles.inputError : ""}`}
                  placeholder={
                    !(email && email.trim() !== "")
                      ? t("resource.common.email_address") || "Email Address"
                      : ""
                  }
                  value={email}
                  onChange={handleEmailChange}
                />
              </div>
              {emailError && (
                <div className={styles.emailError}>{emailError}</div>
              )}
            </div>
            <button
              type="submit"
              className={styles.continueButton}
              disabled={checkUserLoading}
            >
              {checkUserLoading
                ? "LOADING..."
                : t("resource.common.continue") || "CONTINUE"}
            </button>
            <div className={styles.footerSeparator}></div>
            <div className={styles.footerLinks}>
              <button
                type="button"
                className={styles.footerLink}
                onClick={handleCreateAccountClick}
              >
                {"CREATE ACCOUNT"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {isPassword && (
              <>
                <div className={styles.passwordFormWrapper}>
                  {/* Title with Back Button */}
                  <div className={styles.titleWithBack}>
                    <button
                      type="button"
                      onClick={handleBackToInitialForm}
                      className={styles.backButton}
                    >
                      <SvgWrapper svgSrc="soft-left-arrow" />
                      <span>Back</span>
                    </button>
                    <h1 className={styles.initialLoginTitle}>
                      {"Sign In To Your Account"}
                    </h1>
                  </div>
                  {/* Error display for password login - all form errors */}
                  {(Object.keys(passwordFormErrors).length > 0 ||
                    passwordFormErrors.root) && (
                    <div className={styles.errorBox}>
                      <ul className={styles.errorList}>
                        {passwordFormErrors.username && (
                          <li className={styles.errorItem}>
                            {passwordFormErrors.username.message}
                          </li>
                        )}
                        {passwordFormErrors.phone && (
                          <li className={styles.errorItem}>
                            {passwordFormErrors.phone.message}
                          </li>
                        )}
                        {passwordFormErrors.password && (
                          <li className={styles.errorItem}>
                            {passwordFormErrors.password.message}
                          </li>
                        )}
                        {passwordFormErrors.root && (
                          <li className={styles.errorItem}>
                            {translateDynamicLabel(
                              passwordFormErrors.root.message,
                              t,
                            )}
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                  {/* Email field with Edit button */}
                  <div className={styles.emailFieldWithEdit}>
                    <div className={styles.emailFieldContainer}>
                      {email && email.trim() !== "" && (
                        <label
                          htmlFor="prefilled-email"
                          className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                        >
                          {t("resource.common.email_address") ||
                            "Email Address"}
                        </label>
                      )}
                      <input
                        id="prefilled-email"
                        type="email"
                        className={styles.emailFieldReadonly}
                        value={email}
                        readOnly
                      />
                      <button
                        type="button"
                        className={styles.editEmailButton}
                        onClick={handleEditEmail}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                  <LoginPassword
                    error={passwordError}
                    initialEmail={email}
                    isLoading={isPasswordLoading}
                    onErrorsChange={setPasswordFormErrors}
                    {...{
                      loginButtonText,
                      isForgotPassword,
                      onForgotPasswordClick,
                      onLoginFormSubmit,
                    }}
                  />
                  {/* OR Separator */}
                  <div className={styles.orSeparator}>
                    <div className={styles.orLine}></div>
                    <span className={styles.orText}>OR</span>
                    <div className={styles.orLine}></div>
                  </div>
                  {/* Sign in with email code */}
                  <button
                    type="button"
                    className={styles.emailCodeButton}
                    onClick={handleSignInWithEmailCode}
                  >
                    <SvgWrapper svgSrc="email-extra-large" />
                    <div className={styles.emailCodeContent}>
                      <span className={styles.emailCodeTitle}>
                        Sign in with email code
                      </span>
                      <span className={styles.emailCodeEmail}>
                        {maskEmail(email)}
                      </span>
                    </div>
                    <SvgWrapper
                      svgSrc="soft-left-arrow"
                      style={{ transform: "rotate(180deg)" }}
                    />
                  </button>
                </div>
              </>
            )}
            {isOtp && (
              <LoginOtp
                {...{
                  mobileInfo,
                  submittedMobile,
                  setSubmittedMobile,
                  otpResendTime,
                  otpError,
                  isFormSubmitSuccess,
                  setIsFormSubmitSuccess,
                  onOtpSubmit,
                  onResendOtpClick,
                  onLoginFormSubmit,
                  getOtpLoading,
                }}
              />
            )}
          </>
        )}
        {/* {!isFormSubmitSuccess && (
          <>
            <TermPrivacy />
            <div className={styles.loginBtnGroup}>
              {showLoginToggleButton && (
                <LoginModeButton {...{ onLoginToggleClick, isOtp }} />
              )}
              {social?.google && (
                <GoogleLoginButton
                  googleClientId={googleClientId}
                  onGoogleCredential={onGoogleCredential}
                  onError={handleGoogleError}
                />
              )}
              {social?.facebook && (
                <FacebookLogin
                  facebookAppId={facebookAppId}
                  loginWithFacebookMutation={loginWithFacebookMutation}
                  application_id={application_id}
                />
              )}

              {isRegisterEnabled && (
                <LoginRegisterToggle
                  label={
                    registerButtonLabel || t("resource.common.go_to_register")
                  }
                  onClick={onRegisterButtonClick}
                />
              )}
            </div>
          </>
        )} */}
      </div>
    </div>
  );
}

export default Login;
