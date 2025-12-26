import React, { useId, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { validateEmailField } from "../../../helper/utils";
import styles from "./forgot-password-container.less";
import sharedStyles from "../../auth/shared-form-styles.less";
import { useGlobalTranslation } from "fdk-core/utils";

function ForgetPassword({
    isFormSubmitSuccess = false,
    error = null,
    onForgotPasswordSubmit = () => { },
    onBackToLoginClick = () => { },
    onResendEmailClick = () => { },
}) {
    const { t } = useGlobalTranslation("translation");
    const emailInputId = useId();
    const [isEmailFocused, setIsEmailFocused] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        getValues,
        setError,
        clearErrors,
        watch,
    } = useForm({ mode: "onChange" });

    useEffect(() => {
        if (error) {
            setError("email", error);
        } else {
            clearErrors("email");
        }
    }, [error]);

    const handleEmailChange = () => {
        if (watch("email") && watch("email").length > 0) {
            setIsEmailFocused(true);
        } else {
            setIsEmailFocused(false);
        }
    };

    return (
        <div className={styles.forgetPasswordWrapper}>
            <form
                className="bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]"
                onSubmit={handleSubmit(onForgotPasswordSubmit)}
            >
                <h2 className={sharedStyles.formTitle}>
                    Reset your password
                </h2>
                {!isFormSubmitSuccess ? (
                    <>
                        <p className={sharedStyles.formDescription}>
                            We will send you an email to reset your password.
                        </p>
                        <div className="mt-6 mb-8">
                            <div className={`${sharedStyles.inputWrapper} ${errors.email ? sharedStyles.error : ""}`}>
                                <div className={sharedStyles.inputContainer}>
                                    {(isEmailFocused || (watch("email") && watch("email") !== "")) && (
                                        <label
                                            htmlFor={emailInputId}
                                            className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                                        >
                                            Email
                                        </label>
                                    )}
                                    <input
                                        id={emailInputId}
                                        type="text"
                                        placeholder={!(isEmailFocused || (watch("email") && watch("email") !== "")) ? "Email" : ""}
                                        className={`${sharedStyles.inputField} ${errors.email ? sharedStyles.inputError : ""}`}
                                        onChange={() => handleEmailChange()}
                                        {...register("email", {
                                            validate: (value) =>
                                                validateEmailField(value) ||
                                                t("resource.common.please_enter_valid_email_address"),
                                        })}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>
                        </div>
                        {/* Extension slot: above_reset_button */}
                        <button className={sharedStyles.submitButton} type="submit">
                            SUBMIT
                        </button>
                        <div className="flex items-center justify-center mt-6">
                            <button
                                className={sharedStyles.cancelButton}
                                type="button"
                                onClick={onBackToLoginClick}
                            >
                                CANCEL
                            </button>
                        </div>
                        {/* Extension slot: below_reset_button */}
                    </>
                ) : (
                    <div className={styles.submitWrapper}>
                        <p className={styles.submitSuccessMsg}>
                            {t("resource.common.reset_link_sent_to")} {watch("email")} {t("resource.common.email_address")}.
                        </p>
                        <button
                            className={styles.resendBtn}
                            onClick={() => onResendEmailClick(getValues())}
                        >
                            {t("resource.auth.resend_email")}
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
}

export default ForgetPassword;
