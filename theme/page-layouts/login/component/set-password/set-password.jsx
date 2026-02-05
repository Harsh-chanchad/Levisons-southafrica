import React, { useEffect, useState, useId, useMemo } from "react";
import { useForm } from "react-hook-form";
import { validatePasswordField } from "../../../../helper/utils";
import styles from "./set-password.less";
import sharedStyles from "../../../auth/shared-form-styles.less";
import { useGlobalTranslation } from "fdk-core/utils";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";

function SetPassword({ error = null, onSetPasswordSubmit = () => {} }) {
  const { t } = useGlobalTranslation("translation");
  const newPasswordId = useId();
  const confirmPasswordId = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    setError,
    clearErrors,
    watch,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isNewPasswordFocused, setIsNewPasswordFocused] = useState(false);
  const [isConfirmPasswordFocused, setIsConfirmPasswordFocused] = useState(false);

  const newPasswordValue = watch("newPassword");
  const confirmPasswordValue = watch("confirmNewPassword");

  const passwordValidations = useMemo(() => {
    if (!newPasswordValue) {
      return { minLength: false, hasAllChars: false };
    }

    const hasLetter = /[A-Za-z]/.test(newPasswordValue);
    const hasNumber = /\d/.test(newPasswordValue);
    const hasSpecialChar =
      /[`~!@#$%\^&\*\(\)\-_=\+\[\{\}\]\\|;:',"<.>\/\?€£¥₹§±]/.test(
        newPasswordValue
      );

    return {
      minLength: newPasswordValue.length >= 8,
      hasAllChars: hasLetter && hasNumber && hasSpecialChar,
    };
  }, [newPasswordValue]);

  useEffect(() => {
    if (error) {
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  useEffect(() => {
    if (error) {
      clearErrors("root");
    }
  }, [watch("confirmNewPassword"), watch("newPassword")]);

  return (
    <div className={styles.setPasswordContainer}>
      <form
        className={`${styles.setPasswordForm} bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]`}
        onSubmit={handleSubmit(onSetPasswordSubmit)}
      >
        <h1 className={styles.setContentTitle}>
          {t("resource.auth.create_new_password")}
        </h1>
        {/* Display all validation errors */}
        {(Object.keys(errors).length > 0 || errors.root) && (
          <div className={styles.errorBox}>
            <ul className={styles.errorList}>
              {errors.newPassword && (
                <li className={styles.errorItem}>
                  {errors.newPassword.message}
                </li>
              )}
              {errors.confirmNewPassword && (
                <li className={styles.errorItem}>
                  {errors.confirmNewPassword.message}
                </li>
              )}
              {errors.root && (
                <li className={styles.errorItem}>
                  {errors.root.message}
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-6 mb-4">
          {/* New Password Input */}
          <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors?.newPassword || errors?.root ? sharedStyles.error : ""}`}>
            <div className={sharedStyles.inputContainer}>
              {(isNewPasswordFocused || (newPasswordValue && newPasswordValue !== "")) && (
                <label
                  htmlFor={newPasswordId}
                  className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                >
                  {t("resource.auth.new_password")}
                </label>
              )}
              <input
                id={newPasswordId}
                type={showPassword ? "text" : "password"}
                placeholder={!(isNewPasswordFocused || (newPasswordValue && newPasswordValue !== "")) ? t("resource.auth.new_password") : ""}
                className={`${sharedStyles.inputField} ${errors?.newPassword || errors?.root ? styles.inputError : ""}`}
                onFocus={() => setIsNewPasswordFocused(true)}
                onBlur={() => {
                  if (!newPasswordValue || newPasswordValue === "") {
                    setIsNewPasswordFocused(false);
                  }
                }}
                {...register("newPassword", {
                  validate: (value) =>
                    validatePasswordField(value) ||
                    t("resource.auth.password_requirements"),
                })}
              />
              {newPasswordValue && (
                <button
                  className="h-6 w-6 absolute top-1/2 -translate-y-1/2 right-3 cursor-pointer bg-transparent border-none focus:outline-none"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    !showPassword
                      ? t("resource.auth.show_password")
                      : t("resource.auth.hide_password")
                  }
                >
                  <SvgWrapper
                    svgSrc={!showPassword ? "show-password" : "hide-password"}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Password Validation List */}
          <ul className={styles.passwordValidationList}>
            <li>
              <SvgWrapper
                svgSrc={
                  passwordValidations.minLength
                    ? "circle-checkmark-filled"
                    : "circle-checkmark-outlined"
                }
                className={styles.checkmark}
              />
              Must be 8 or more characters
            </li>
            <li>
              <SvgWrapper
                svgSrc={
                  passwordValidations.hasAllChars
                    ? "circle-checkmark-filled"
                    : "circle-checkmark-outlined"
                }
                className={styles.checkmark}
              />
              Must include at least one number, one special character and letter
            </li>
          </ul>

          {/* Confirm Password Input */}
          <div className={`mb-5 ${sharedStyles.inputWrapper} ${errors?.confirmNewPassword || errors?.root ? sharedStyles.error : ""}`}>
            <div className={sharedStyles.inputContainer}>
              {(isConfirmPasswordFocused || (confirmPasswordValue && confirmPasswordValue !== "")) && (
                <label
                  htmlFor={confirmPasswordId}
                  className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                >
                  {t("resource.auth.confirm_new_password")}
                </label>
              )}
              <input
                id={confirmPasswordId}
                type={showConfirmPassword ? "text" : "password"}
                placeholder={!(isConfirmPasswordFocused || (confirmPasswordValue && confirmPasswordValue !== "")) ? t("resource.auth.confirm_new_password") : ""}
                className={`${sharedStyles.inputField} ${errors?.confirmNewPassword || errors?.root ? styles.inputError : ""}`}
                onFocus={() => setIsConfirmPasswordFocused(true)}
                onBlur={() => {
                  if (!confirmPasswordValue || confirmPasswordValue === "") {
                    setIsConfirmPasswordFocused(false);
                  }
                }}
                {...register("confirmNewPassword", {
                  required: {
                    value: true,
                    message: t("resource.auth.please_enter_a_valid_password"),
                  },
                  validate: (value) =>
                    value === getValues("newPassword") ||
                    t("resource.auth.password_didnt_match_try_again"),
                })}
              />
              {confirmPasswordValue && (
                <button
                  className="h-6 w-6 absolute top-1/2 -translate-y-1/2 right-3 cursor-pointer bg-transparent border-none focus:outline-none"
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    !showConfirmPassword
                      ? t("resource.auth.show_confirm_password")
                      : t("resource.auth.hide_confirm_password")
                  }
                >
                  <SvgWrapper
                    svgSrc={!showConfirmPassword ? "show-password" : "hide-password"}
                  />
                </button>
              )}
            </div>
          </div>
        </div>

        <button 
          className="w-full font-poppins font-medium text-[12px] md:text-[13px] leading-[18px] md:leading-[19.5px] tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none hover:bg-[#4242420d] disabled:bg-[#dde7e8] disabled:text-[#b8b29d] disabled:border-[#dde7e8] transition-all duration-300"
          style={{ border: "1px solid #424242" }}
          type="submit"
        >
          {t("resource.auth.set_password") || "SET PASSWORD"}
        </button>
      </form>
    </div>
  );
}

export default SetPassword;
