import React, { useState, useId, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { checkIfNumber, translateDynamicLabel, validatePasswordField } from "../../../../helper/utils";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import MobileNumber from "../../../../page-layouts/auth/mobile-number/mobile-number";
import { useGlobalTranslation } from "fdk-core/utils";
import styles from "./login-password.less";
import sharedStyles from "../../../auth/shared-form-styles.less";

function loginPassword({
  loginButtonText,
  error = null,
  isForgotPassword = true,
  onForgotPasswordClick = () => { },
  onLoginFormSubmit = () => { },
  onCreateAccountClick = () => { },
}) {
  const { t } = useGlobalTranslation("translation");
  const usernameInputId = useId();
  const passwordInputId = useId();
  const [isPasswordShow, setIsPasswordShow] = useState(false);
  const [showInputNumber, setShowInputNumber] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const togglePasswordDisplay = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsPasswordShow((prevState) => !prevState);
  };

  const handleForgotPasswordClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onForgotPasswordClick(e);
  };

  const {
    handleSubmit,
    register,
    setValue,
    control,
    watch,
    setError,
    clearErrors,
    reset,
    formState: { errors, isValid },
  } = useForm({
    defaultValues: {
      username: "",
      phone: {
        countryCode: "91",
        mobile: "",
        isValidNumber: false,
      },
      password: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    if (error) {
      clearErrors();
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  useEffect(() => {
    if (checkIfNumber(watch("username"))) {
      setValue("phone.mobile", watch("username"));
      setShowInputNumber(true);
    }
  }, [watch("username")]);

  useEffect(() => {
    if (errors?.root) {
      clearErrors("root");
    }
  }, [watch("password"), watch("username"), watch("phone")]);

  const handleFormSubmit = ({ username, phone, password }) => {
    const data = {
      username: showInputNumber
        ? `${phone.countryCode}${phone.mobile}`
        : username,
      password,
    };
    onLoginFormSubmit(data);
  };

  const handleCreateAccountClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onCreateAccountClick(e);
  };
  const handlePasswordChange = () => {
    // when password is changed, set the password focused state to true, and when password have length == 0, set the password focused state to false
    if (watch("password").length > 0) {
      setIsPasswordFocused(true);
    }
    return setIsPasswordFocused(false);
  };
  const handleEmailChange = () => {
    // when email is changed, set the email focused state to true, and when email have length == 0, set the email focused state to false
    if (watch("username").length > 0) {
      setIsEmailFocused(true);
    }
    return setIsEmailFocused(false);
  };


  return (
    <form
      className="bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      {/* LOGIN Title */}
      <h1 className="font-poppins font-medium text-[14.5px] md:text-[13px] leading-[18.13px] md:leading-[16.25px] tracking-[1.3px] md:tracking-[1.17px]  text-center align-middle uppercase text-[#424242] mb-4 md:mb-6 ">
        {t("resource.auth.login.login_caps")}
      </h1>

      {/* Display all validation errors */}
      {(Object.keys(errors).length > 0 || errors.root) && (
        <div className={styles.errorBox}>
          <ul className={styles.errorList}>
            {errors.username && (
              <li className={styles.errorItem}>
                {errors.username.message}
              </li>
            )}
            {errors.phone && (
              <li className={styles.errorItem}>
                {errors.phone.message}
              </li>
            )}
            {errors.password && (
              <li className={styles.errorItem}>
                {errors.password.message}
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

      <div className="mt-6 mb-8">
        {/* Email/Phone Input */}
        <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors?.username || errors?.phone || errors?.root ? sharedStyles.error : ""}`}>
          {!showInputNumber ? (
            <div className={sharedStyles.inputContainer}>
              {(isEmailFocused || (watch("username") && watch("username") !== "")) && (
                <label
                  htmlFor={usernameInputId}
                  className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                >
                  Email
                </label>
              )}
              <input
                id={usernameInputId}
                type="text"
                placeholder={!(isEmailFocused || (watch("username") && watch("username") !== "")) ? "Email" : ""}
                className={`${sharedStyles.inputField} ${errors?.username || errors?.phone || errors?.root ? sharedStyles.inputError : ""}`}
                onChange={() => handleEmailChange()}
                {...register("username", {
                  validate: (value) => {
                    if (showInputNumber) {
                      return true;
                    }
                    return !!value || t("resource.common.enter_valid_username");
                  },
                })}
              />
            </div>
          ) : (
            <Controller
              name="phone"
              control={control}
              rules={{
                validate: (value) => {
                  if (!showInputNumber) {
                    return true;
                  }
                  return (
                    value.isValidNumber || t("resource.common.enter_valid_phone_number")
                  );
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <MobileNumber
                  isShowLabel={false}
                  isFocused={true}
                  mobile={field.value.mobile}
                  countryCode={field.value.countryCode}
                  error={error}
                  onChange={(value) => {
                    field.onChange(value);
                  }}
                />
              )}
            />
          )}
        </div>

        {/* Password Input */}
        <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors?.password || errors?.root ? sharedStyles.error : ""}`}>
          <div className={sharedStyles.inputContainer}>
            {(isPasswordFocused || (watch("password") && watch("password") !== "")) && (
              <label
                htmlFor={passwordInputId}
                className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
              >
                {t("resource.auth.login.password")}
              </label>
            )}
            <input
              id={passwordInputId}
              type={isPasswordShow ? "text" : "password"}
              placeholder={!(isPasswordFocused || (watch("password") && watch("password") !== "")) ? t("resource.auth.login.password") : ""}
              className={`${sharedStyles.inputField} ${errors?.password || errors?.root ? sharedStyles.inputError : ""}`}
              onChange={() => handlePasswordChange()}
              {...register("password", {
                validate: (value) =>
                  validatePasswordField(value) ||
                  t("resource.common.password_message"),
              })}
            />

            {watch("password") && (
              <button
                className="h-6 w-6 absolute top-1/2 -translate-y-1/2 right-3 cursor-pointer bg-transparent border-none focus:outline-none"
                type="button"
                onClick={togglePasswordDisplay}
                aria-label={!isPasswordShow ? t("resource.auth.login.show_password") : t("resource.auth.login.hide_password")}
              >
                <SvgWrapper
                  svgSrc={!isPasswordShow ? "show-password" : "hide-password"}
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sign In Button */}
      <button
        className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px]  tracking-[1.08px] md:tracking-[1.17px]  text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3
        rounded focus:outline-none disabled:bg-[#dde7e8] disabled:text-[#b8b29d] disabled:border-[#dde7e8] hover:bg-[#4242420d]"
        style={{ border: "1px solid #424242" }}
        type="submit"
      >
        {loginButtonText}
      </button>

      {/* Create Account and Forgot Password Links */}
      <div className="flex items-center justify-center gap-[13px] mt-6">
        <button
          className={`${sharedStyles.loginActionButton} bg-transparent border-none font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px]  tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] cursor-pointer focus:outline-none`}
          type="button"
          onClick={handleCreateAccountClick}
        >
          CREATE ACCOUNT
        </button>
        <span className="font-poppins font-normal text-[14.5px] leading-[21.75px] text-center align-middle bg-[#595959] w-1.5 h-1.5  rounded-full"></span>
        {isForgotPassword && (
          <button
            className={`${sharedStyles.loginActionButton} bg-transparent border-none font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px]  tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] cursor-pointer focus:outline-none`}
            type="button"
            onClick={handleForgotPasswordClick}
          >
            FORGOT PASSWORD
          </button>
        )}
      </div>
    </form>
  );
}

export default loginPassword;
