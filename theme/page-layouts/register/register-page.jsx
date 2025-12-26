
import React, { useId, useState, useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  validateName,
  validateEmailField,
  validatePasswordField,
  translateDynamicLabel,
} from "../../helper/utils";
import styles from "./register-page.less";
import sharedStyles from "../auth/shared-form-styles.less";
import MobileNumber from "../../page-layouts/auth/mobile-number/mobile-number";
import VerifyBoth from "../../page-layouts/auth/verify-both/verify-both";
import LoginRegisterToggle from "../../page-layouts/auth/login-register-toggle/login-register-toggle";
import { useGlobalTranslation } from "fdk-core/utils";
import ShowPasswordIcon from "../../assets/images/show-password.svg";
import HidePasswordIcon from "../../assets/images/hide-password.svg";
import TermPrivacy from "../../page-layouts/login/component/term-privacy/term-privacy";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import { FDKLink } from "fdk-core/components";
import { convertUrlToAction, convertActionToUrl } from "@gofynd/fdk-client-javascript/sdk/common/Utility";
function Register({
  isFormSubmitSuccess = false,
  isMobile = true,
  mobileLevel = "hard",
  mobileInfo,
  isEmail = true,
  emailLevel = "hard",
  error = null,
  loginButtonLabel,
  onLoginButtonClick = () => { },
  onRegisterFormSubmit = () => { },
  verifyDetailsProp = {},
  ...props
}) {
  const { t } = useGlobalTranslation("translation");
  const firstnameId = useId();
  const lastnameId = useId();
  const emailId = useId();
  const passwordId = useId();
  // const confirmPasswordId = useId();

  const [isPasswordShow, setIsPasswordShow] = useState(false);
  // const [isConfirmPasswordShow, setIsConfirmPasswordShow] = useState(false);
  const [isFirstNameFocused, setIsFirstNameFocused] = useState(false);
  const [isLastNameFocused, setIsLastNameFocused] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);


  const privacyPolicyUrl = props?.pageConfig?.privacy_policy_url;
  const termsOfServiceUrl = props?.pageConfig?.terms_of_service_url;

  console.log("privacyPolicyUrl", privacyPolicyUrl);
  console.log("termsOfServiceUrl", termsOfServiceUrl);

  const validateEmail = (value) => {
    if ((isEmail && emailLevel === "hard") || value) {
      return validateEmailField(value);
    }
    return true;
  };
  const validatePassword = (value) => validatePasswordField(value);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
    getValues,
    setError,
    clearErrors,
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      // gender: "male",
      consent: true,
      email: "",
      phone: {
        ...mobileInfo,
      },
      password: "",
      // confirmPassword: "",
    },
    reValidateMode: "onSubmit",
  });

  const isEmailRequired = useMemo(() => {
    if (emailLevel === "soft") {
      return (
        <>
          {t("resource.common.email")} <span className={styles.optional}>({t("resource.common.optional")})</span>
        </>
      );
    }
    if (emailLevel === "hard") {
      return (
        <>
          {t("resource.common.email")} <span className={styles.required}>*</span>
        </>
      );
    }
    return "";
  }, [emailLevel]);

  const isMobileRequired = useMemo(() => {
    if (mobileLevel === "soft") {
      return "optional";
    }
    if (mobileLevel === "hard") {
      return "required";
    }
    return "";
  }, [mobileLevel]);

  const togglePasswordDisplay = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsPasswordShow((prevState) => !prevState);
  };

  // const toggleConfirmPasswordDisplay = (e) => {
  //   e.stopPropagation();
  //   e.preventDefault();
  //   setIsConfirmPasswordShow((prevState) => !prevState);
  // };

  const handleFirstNameChange = () => {
    if (watch("firstName").length > 0) {
      setIsFirstNameFocused(true);
    } else {
      setIsFirstNameFocused(false);
    }
  };

  const handleLastNameChange = () => {
    if (watch("lastName").length > 0) {
      setIsLastNameFocused(true);
    } else {
      setIsLastNameFocused(false);
    }
  };

  const handleEmailChange = () => {
    if (watch("email").length > 0) {
      setIsEmailFocused(true);
    } else {
      setIsEmailFocused(false);
    }
  };

  const handlePasswordChange = () => {
    if (watch("password").length > 0) {
      setIsPasswordFocused(true);
    } else {
      setIsPasswordFocused(false);
    }
  };

  useEffect(() => {
    if (error) {
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  return (
    <div className={styles.containerWrapper}>
      {!isFormSubmitSuccess ? (
        <form
          className="bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]"
          onSubmit={handleSubmit(onRegisterFormSubmit)}
        >




          {/* CREATE ACCOUNT Title */}
          <h1 className="font-poppins font-medium text-[13px] md:text-[14.5px] leading-[16.25px] md:leading-[18.13px] tracking-[1.3px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] mb-4 md:mb-6">
            CREATE ACCOUNT
          </h1>


          {/* Display all validation errors */}
          {(Object.keys(errors).length > 0 || errors.root) && (
            <div className={styles.errorBox}>
              <ul className={styles.errorList}>
                {errors.firstName && (
                  <li className={styles.errorItem}>
                    {errors.firstName.message}
                  </li>
                )}
                {errors.lastName && (
                  <li className={styles.errorItem}>
                    {errors.lastName.message}
                  </li>
                )}
                {errors.email && (
                  <li className={styles.errorItem}>
                    {errors.email.message}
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

          <div className="mt-6 mb-4">
            {/* First Name Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.firstName ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                {(isFirstNameFocused || (watch("firstName") && watch("firstName") !== "")) && (
                  <label
                    htmlFor={firstnameId}
                    className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                  >
                    First Name
                  </label>
                )}
                <input
                  id={firstnameId}
                  type="text"
                  maxLength="30"
                  placeholder={!(isFirstNameFocused || (watch("firstName") && watch("firstName") !== "")) ? "First Name" : ""}
                  className={`${sharedStyles.inputField} ${errors.firstName ? styles.inputError : ""}`}
                  onChange={() => handleFirstNameChange()}
                  {...register("firstName", {
                    required: {
                      value: true,
                      message: "First name is required",
                    },
                    validate: (value) => {
                      if (!value || value.trim() === "") {
                        return "First name is required";
                      }
                      return validateName(value) || "Please enter a valid first name";
                    },
                    maxLength: {
                      value: 30,
                      message: "First name must be less than 30 characters",
                    },
                  })}
                />
              </div>
              {/* {errors.firstName && (
                <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                  {errors.firstName.message}
                </p>
              )} */}
            </div>

            {/* Last Name Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.lastName ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                {(isLastNameFocused || (watch("lastName") && watch("lastName") !== "")) && (
                  <label
                    htmlFor={lastnameId}
                    className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                  >
                    Last Name
                  </label>
                )}
                <input
                  id={lastnameId}
                  type="text"
                  maxLength="30"
                  placeholder={!(isLastNameFocused || (watch("lastName") && watch("lastName") !== "")) ? "Last Name" : ""}
                  className={`${sharedStyles.inputField} ${errors.lastName ? styles.inputError : ""}`}
                  onChange={() => handleLastNameChange()}
                  {...register("lastName", {
                    required: {
                      value: true,
                      message: "Last name is required",
                    },
                    validate: (value) => {
                      if (!value || value.trim() === "") {
                        return "Last name is required";
                      }
                      return validateName(value) || "Please enter a valid last name";
                    },
                    maxLength: {
                      value: 30,
                      message: "Last name must be less than 30 characters",
                    },
                  })}
                />
              </div>
              {/* {errors.lastName && (
                <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                  {errors.lastName.message}
                </p>
              )} */}
            </div>

            {/* Gender Radio - COMMENTED OUT */}
            {/* <div className={styles.genderRadioContainer}>
              <label className={styles.radioContainer}>
                {t("resource.common.male")}
                <input type="radio" value="male" {...register("gender")} />
                <span className={styles.checkmark} />
              </label>
              <label className={styles.radioContainer}>
                {t("resource.common.female")}
                <input type="radio" value="female" {...register("gender")} />
                <span className={styles.checkmark} />
              </label>
              <label className={styles.radioContainer}>
                {t("resource.common.other")}
                <input type="radio" value="unisex" {...register("gender")} />
                <span className={styles.checkmark} />
              </label>
            </div> */}
            {/* Email Input */}
            {isEmail && (
              <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.email ? sharedStyles.error : ""}`}>
                <div className={sharedStyles.inputContainer}>
                  {(isEmailFocused || (watch("email") && watch("email") !== "")) && (
                    <label
                      htmlFor={emailId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                    >
                      Email
                    </label>
                  )}
                  <input
                    id={emailId}
                    type="text"
                    placeholder={!(isEmailFocused || (watch("email") && watch("email") !== "")) ? "Email" : ""}
                    className={`${sharedStyles.inputField} ${errors.email ? styles.inputError : ""}`}
                    onChange={() => handleEmailChange()}
                    {...register("email", {
                      required: {
                        value: isEmail && emailLevel === "hard",
                        message: "Email is required",
                      },
                      validate: (value) => {
                        if (isEmail && emailLevel === "hard" && (!value || value.trim() === "")) {
                          return "Email is required";
                        }
                        if (value && value.trim() !== "" && !validateEmail(value)) {
                          return "Please enter a valid email address";
                        }
                        return true;
                      },
                    })}
                  />
                </div>
                {/* {errors.email && (
                  <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                    {errors.email.message}
                  </p>
                )} */}
              </div>
            )}

            {/* Mobile Input - COMMENTED OUT */}
            {/* {
              isMobile && (
                <div className={styles.registerMobileInput}>
                  <Controller
                    name="phone"
                    control={control}
                    rules={{
                      validate: (value) => {
                        if (isMobileRequired === "required" || value?.mobile) {
                          return (
                            value.isValidNumber || t("resource.common.enter_valid_phone_number")
                          );
                        }
                        return true;
                      },
                    }}
                    render={({ field, fieldState: { error } }) => (
                      <MobileNumber
                        mobile={field.value.mobile}
                        countryCode={field.value.countryCode}
                        isRequired={isMobileRequired}
                        error={error}
                        onChange={(value) => {
                          field.onChange(value);
                        }}
                      />
                    )}
                  />
                </div>
              )
            } */}
            {/* Password Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.password || errors.root ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                {(isPasswordFocused || (watch("password") && watch("password") !== "")) && (
                  <label
                    htmlFor={passwordId}
                    className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                  >
                    Password
                  </label>
                )}
                <input
                  id={passwordId}
                  type={isPasswordShow ? "text" : "password"}
                  placeholder={!(isPasswordFocused || (watch("password") && watch("password") !== "")) ? "Password" : ""}
                  className={`${sharedStyles.inputField} ${errors.password ? styles.inputError : ""}`}
                  onChange={() => handlePasswordChange()}
                  {...register("password", {
                    required: {
                      value: true,
                      message: "Password is required",
                    },
                    validate: (value) => {
                      if (!value) {
                        return "Password is required";
                      }
                      return validatePassword(value) || "Please enter a valid password";
                    },
                    maxLength: {
                      value: 30,
                      message: "Password must be less than 30 characters",
                    },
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
              {/* {errors.password && (
                <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                  {errors.password.message}
                </p>
              )} */}
            </div>

            {/* Confirm Password Input - COMMENTED OUT */}
            {/* <div
              className={`${styles.registerConfirmPasswordInput} ${errors.confirmPassword ? styles.errorInput : ""
                }`}
            >
              <label className={styles.inputTitle} htmlFor={confirmPasswordId}>
                {t("resource.auth.confirm_password")}<span className={styles.required}> *</span>
              </label >
              <div className={styles.passwordInputWrapper}>
                <input
                  id={confirmPasswordId}
                  type={isConfirmPasswordShow ? "text" : "password"}
                  {...register("confirmPassword", {
                    required: {
                      value: true,
                      message: t("resource.auth.please_enter_a_valid_password"),
                    },
                    validate: (value) =>
                      value === getValues("password") ||
                      t("resource.auth.password_does_not_match"),
                  })}
                />
                {watch("confirmPassword") && (
                  <button
                    className={styles.passwordToggle}
                    aria-label={
                      !isConfirmPasswordShow
                        ? t("resource.auth.show_confirm_password")
                        : t("resource.auth.hide_confirm_password")
                    }
                    onClick={toggleConfirmPasswordDisplay}
                  >
                    {!isConfirmPasswordShow ? (
                      <ShowPasswordIcon />
                    ) : (
                      <HidePasswordIcon />
                    )}
                  </button>
                )}
              </div>
              {
                errors.confirmPassword && (
                  <p className={styles.errorText}>
                    {errors.confirmPassword.message}
                  </p>
                )
              }
            </div > */}
          </div>



          {/* Extension slot: above_register_button */}

          {/* Consent/Terms - COMMENTED OUT */}
          {/* <div className={styles.consentWrapper}>
            <Controller
              name="consent"
              control={control}
              rules={{
                required: t('resource.auth.terms_and_condition'),
              }}
              render={({ field, fieldState: { error } }) => (
                <div className={styles.consentWrapper}>
                  <TermPrivacy
                    onChange={field.onChange}
                    checked={field.value}
                  />
                  {error && <p className={styles.errorText}>{error.message}</p>}
                </div>
              )}
            />
          </div> */}

          {/* CREATE Button */}
          <button
            className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[13px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none disabled:bg-[#dde7e8] disabled:text-[#b8b29d] disabled:border-[#dde7e8] hover:bg-[#4242420d]"
            style={{ border: "1px solid #424242" }}
            type="submit"
          >
            CREATE
          </button>

          {/* LOG IN Link */}
          <div className="flex items-center justify-center mt-[30px]">
            <button
              className={`${sharedStyles.loginActionButton} bg-transparent border-none font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] cursor-pointer focus:outline-none`}
              type="button"
              onClick={onLoginButtonClick}
            >
              LOG IN
            </button>
          </div>

          {/* Separator */}
          <div className="w-full h-[1px] bg-[#42424226] my-6"></div>

          {/* hCaptcha Disclaimer */}
          <p className="text-[13px] line-height-[19.5px] letter-spacing-normal font-normal italic text-[#7b7b7b] text-center">
            This site is protected by hCaptcha and the hCaptcha{" "}
            <FDKLink
              action={convertUrlToAction(privacyPolicyUrl)}
              className="font-bold italic"
            >
              Privacy Policy
            </FDKLink>{" "}
            and{" "}
            <FDKLink
              action={convertUrlToAction(termsOfServiceUrl)}
              className="font-bold italic"
            >
              Terms of Service
            </FDKLink>{" "}
            apply.
          </p>

          {/* LoginRegisterToggle - COMMENTED OUT */}
          {/* <LoginRegisterToggle
            label={loginButtonLabel || t("resource.auth.login.go_to_login")}
            onClick={onLoginButtonClick}
          /> */}
        </form >
      ) : (
        <VerifyBoth {...verifyDetailsProp} />
      )
      }
    </div >
  );
}

export default Register;
