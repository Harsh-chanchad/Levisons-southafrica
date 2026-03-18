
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
import { GENDER_OPTIONS } from "../../helper/constant";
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
  onBackToRegister = () => { },
  ...props
}) {
  const { t } = useGlobalTranslation("translation");
  const firstnameId = useId();
  const lastnameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();

  const [isPasswordShow, setIsPasswordShow] = useState(false);
  const [isConfirmPasswordShow, setIsConfirmPasswordShow] = useState(false);


  const privacyPolicyUrl = props?.pageConfig?.privacy_policy_url;
  const termsOfServiceUrl = props?.pageConfig?.terms_of_service_url;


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
    formState: { errors, isSubmitted },
    getValues,
    setError,
    clearErrors,
    trigger,
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      gender: "male",
      consent: true,
      email: "",
      phone: {
        ...mobileInfo,
      },
      password: "",
      confirmPassword: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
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

  const isMobileRequired = "required";


  const togglePasswordDisplay = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsPasswordShow((prevState) => !prevState);
  };

  const toggleConfirmPasswordDisplay = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsConfirmPasswordShow((prevState) => !prevState);
  };

  const handleFirstNameChange = () => {
    // No need for focus state - label visibility is based on value only
  };

  const handleLastNameChange = () => {
    // No need for focus state - label visibility is based on value only
  };

  const handleEmailChange = () => {
    // No need for focus state - label visibility is based on value only
  };

  const handlePasswordChange = () => {
    // No need for focus state - label visibility is based on value only
  };

  const handleConfirmPasswordChange = () => {
    // No need for focus state - label visibility is based on value only
  };

  useEffect(() => {
    if (error) {
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  // Re-validate confirmPassword when password or confirmPassword changes
  const passwordValue = watch("password");
  const confirmPasswordValue = watch("confirmPassword");
  useEffect(() => {
    if (confirmPasswordValue) {
      trigger("confirmPassword");
    }
  }, [passwordValue, confirmPasswordValue, trigger]);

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

          {console.log("errors", errors)}
          {
            console.log("error.root", errors.root)
          }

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
                {errors.confirmPassword && (
                  <li className={styles.errorItem}>
                    {errors.confirmPassword.message}
                  </li>
                )}
                {errors.phone && (
                  <li className={styles.errorItem}>
                    {errors.phone.message}
                  </li>
                )}
                {isMobileRequired === "required" && !errors.phone && isSubmitted && !watch("phone")?.mobile && (
                  <li className={styles.errorItem}>
                    {t("resource.common.enter_valid_phone_number")}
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

          {/* Form fields container - error box is above this, not inside */}
          <div className="mt-6 mb-4">
            {/* First Name Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.firstName ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                <label
                  htmlFor={firstnameId}
                  className={`${sharedStyles.floatingLabel} ${watch("firstName") && watch("firstName") !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.registerFloatingLabel} ${watch("firstName") && watch("firstName") !== "" ? styles.active : ""}`}
                  style={{
                    opacity: watch("firstName") && watch("firstName") !== "" ? 1 : 0
                  }}
                >
                  First Name
                </label>
                <input
                  id={firstnameId}
                  type="text"
                  maxLength="30"
                  placeholder={!(watch("firstName") && watch("firstName") !== "") ? "First Name" : ""}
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
                <label
                  htmlFor={lastnameId}
                  className={`${sharedStyles.floatingLabel} ${watch("lastName") && watch("lastName") !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.registerFloatingLabel} ${watch("lastName") && watch("lastName") !== "" ? styles.active : ""}`}
                  style={{
                    opacity: watch("lastName") && watch("lastName") !== "" ? 1 : 0
                  }}
                >
                  Last Name
                </label>
                <input
                  id={lastnameId}
                  type="text"
                  maxLength="30"
                  placeholder={!(watch("lastName") && watch("lastName") !== "") ? "Last Name" : ""}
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


            {/* Email Input */}
            {isEmail && (
              <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.email ? sharedStyles.error : ""}`}>
                <div className={sharedStyles.inputContainer}>
                  <label
                    htmlFor={emailId}
                    className={`${sharedStyles.floatingLabel} ${watch("email") && watch("email") !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.registerFloatingLabel} ${watch("email") && watch("email") !== "" ? styles.active : ""}`}
                    style={{
                      opacity: watch("email") && watch("email") !== "" ? 1 : 0
                    }}
                  >
                    Email
                  </label>
                  <input
                    id={emailId}
                    type="text"
                    placeholder={!(watch("email") && watch("email") !== "") ? "Email" : ""}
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


            {/* Password Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.password ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                <label
                  htmlFor={passwordId}
                  className={`${sharedStyles.floatingLabel} ${watch("password") && watch("password") !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.registerFloatingLabel} ${watch("password") && watch("password") !== "" ? styles.active : ""}`}
                  style={{
                    opacity: watch("password") && watch("password") !== "" ? 1 : 0
                  }}
                >
                  Password
                </label>
                <input
                  id={passwordId}
                  type={isPasswordShow ? "text" : "password"}
                  placeholder={!(watch("password") && watch("password") !== "") ? "Password" : ""}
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
                      return validatePassword(value) || "Password must be at least 8 characters long and contain one capital letter, one number, and one special character";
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

            {/* Confirm Password Input */}
            <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors.confirmPassword ? sharedStyles.error : ""}`}>
              <div className={sharedStyles.inputContainer}>
                <label
                  htmlFor={confirmPasswordId}
                  className={`${sharedStyles.floatingLabel} ${watch("confirmPassword") && watch("confirmPassword") !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.registerFloatingLabel} ${watch("confirmPassword") && watch("confirmPassword") !== "" ? styles.active : ""}`}
                  style={{
                    opacity: watch("confirmPassword") && watch("confirmPassword") !== "" ? 1 : 0
                  }}
                >
                  Confirm Password
                </label>
                <input
                  id={confirmPasswordId}
                  type={isConfirmPasswordShow ? "text" : "password"}
                  placeholder={!(watch("confirmPassword") && watch("confirmPassword") !== "") ? "Confirm Password" : ""}
                  className={`${sharedStyles.inputField} ${errors.confirmPassword ? styles.inputError : ""}`}
                  onChange={() => handleConfirmPasswordChange()}
                  {...register("confirmPassword", {
                    required: {
                      value: true,
                      message: "Confirm password is required",
                    },
                    validate: (value) => {
                      if (!value) {
                        return "Confirm password is required";
                      }
                      return value === getValues("password") || "Passwords do not match";
                    },
                    maxLength: {
                      value: 30,
                      message: "Confirm password must be less than 30 characters",
                    },
                  })}
                />
                {watch("confirmPassword") && (
                  <button
                    className="h-6 w-6 absolute top-1/2 -translate-y-1/2 right-3 cursor-pointer bg-transparent border-none focus:outline-none"
                    type="button"
                    onClick={toggleConfirmPasswordDisplay}
                    aria-label={!isConfirmPasswordShow ? t("resource.auth.login.show_password") : t("resource.auth.login.hide_password")}
                  >
                    <SvgWrapper
                      svgSrc={!isConfirmPasswordShow ? "show-password" : "hide-password"}
                    />
                  </button>
                )}
              </div>
              {/* {errors.confirmPassword && (
                <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                  {errors.confirmPassword.message}
                </p>
              )} */}
            </div>


            {/* Mobile Input */}
            {isMobile && (
              <div className={`${errors.phone ? sharedStyles.error : ""}`}>
                <Controller
                  name="phone"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (isMobileRequired === "required" || value?.mobile) {
                        if (!value || !value.mobile) {
                          return t("resource.common.enter_valid_phone_number");
                        }
                        return (
                          value.isValidNumber || t("resource.common.enter_valid_phone_number")
                        );
                      }
                      return true;
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <MobileNumber
                        mobile={field.value?.mobile || ""}
                        countryCode={field.value?.countryCode || "27"}
                        isRequired={isMobileRequired}
                        error={error}
                        allowDropdown={true}
                        onChange={(value) => {
                          field.onChange(value);
                        }}
                      />
                    </>
                  )}
                />
              </div>
            )}

            {/* Gender Radio */}
            <div className="mb-3 mr-6">
              {/* <div className="font-poppins font-normal text-[13px] md:text-[14.5px] leading-[16px] md:leading-[18px] tracking-[0.09em] md:tracking-[0.09em] text-[#424242] mb-1">
                {t("resource.profile.gender")}{" "}
              </div> */}
              <div className="mt-1 flex justify-start items-center gap-2">
                {GENDER_OPTIONS.map(({ value, display }) => (
                  <div key={value} className="flex items-center justify-start gap-2 p-1.5 cursor-pointer">
                    <input
                      type="radio"
                      id={`gender-${value}`}
                      name="gender"
                      value={value}
                      {...register("gender", { required: true })}
                      className={sharedStyles.customRadio}
                    />
                    <label
                      className="font-poppins font-light text-sm text-[#424242] cursor-pointer"
                      htmlFor={`gender-${value}`}
                    >
                      {t(display)}
                    </label>
                  </div>
                ))}
              </div>
              {errors?.gender && (
                <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                  {t("resource.common.required")}
                </p>
              )}
            </div>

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
            LEVISONS USES YOUR INFORMATION TO CREATE AND ADMINISTER YOUR
            ACCOUNT. BY CLICKING CREATE, YOU AGREE TO ABIDE BY LEVISONS{" "}
            <FDKLink
              action={convertUrlToAction(termsOfServiceUrl)}
              className="font-bold italic"
            >
              TERMS AND CONDITIONS
            </FDKLink>{" "}
            and{" "}
            <FDKLink
              action={convertUrlToAction(privacyPolicyUrl)}
              className="font-bold italic"
            >
              PRIVACY POLICY
            </FDKLink>{" "}
            FOR MORE DETAILS.
          </p>

          {/* LoginRegisterToggle - COMMENTED OUT */}
          {/* <LoginRegisterToggle
            label={loginButtonLabel || t("resource.auth.login.go_to_login")}
            onClick={onLoginButtonClick}
          /> */}
        </form >
      ) : (
        <VerifyBoth {...verifyDetailsProp} isShowMobileOtp={false} onBackClick={onBackToRegister} />
      )
      }
    </div >
  );
}

export default Register;
