import React, { useId, useEffect } from "react";
import { useForm } from "react-hook-form";
import { validateEmailField, translateDynamicLabel } from "../../../helper/utils";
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

    const {
        register,
        handleSubmit,
        formState: { errors, isValid, isSubmitted },
        getValues,
        setError,
        clearErrors,
        watch,
        reset,
    } = useForm({
        mode: "onBlur",
        reValidateMode: "onChange",
    });

    useEffect(() => {
        if (error) {
            setError("root", error);
        } else {
            clearErrors("root");
        }
    }, [error]);

    const handleFormSubmit = (data) => {
        onForgotPasswordSubmit(data);
        reset();
    };

    return (
        <div className={styles.forgetPasswordWrapper}>
            <form
                className="bg-[#ffffff] lg:p-[50px] md:p-[30px] p-[14px]"
                onSubmit={handleSubmit(handleFormSubmit)}
            >
                <h2 className={`${sharedStyles.formTitle} text-[13px] md:text-[14.5px] leading-[22.72px] md:leading-[19.2px] tracking-[1.2px] md:tracking-[1.17px] font-poppins font-semibold text-[#595959]`}>
                    Reset your password
                </h2>

                {/* Display all validation errors */}
                {(Object.keys(errors).length > 0 || errors.root) && (
                    <div className={styles.errorBox}>
                        <ul className={styles.errorList}>
                            {errors.email && (
                                <li className={styles.errorItem}>
                                    {errors.email.message}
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

                {/* {!isFormSubmitSuccess && ( */}
                <>

                    {
                        isFormSubmitSuccess && (
                            <div className={`${sharedStyles.formSuccess}`}>
                                <p className={sharedStyles.formSuccessMsg}>
                                    We will send you an email to reset your password.
                                </p>
                            </div>
                        )
                    }

                    <div className="mt-[20px] mb-[20px]">
                        <div className={`${sharedStyles.inputWrapper} ${errors.email ? sharedStyles.error : ""}`}>
                            <div className={sharedStyles.inputContainer}>
                                <label
                                    htmlFor={emailInputId}
                                    className={`${sharedStyles.floatingLabel} ${watch("email") && watch("email").trim() !== "" ? sharedStyles.floatingLabelActive : ""} ${styles.forgotPasswordFloatingLabel} ${watch("email") && watch("email").trim() !== "" ? styles.active : ""}`}
                                    style={{
                                        opacity: watch("email") && watch("email").trim() !== "" ? 1 : 0
                                    }}
                                >
                                    Email
                                </label>
                                <input
                                    id={emailInputId}
                                    type="text"
                                    placeholder={!(watch("email") && watch("email").trim() !== "") ? "Email" : ""}
                                    className={`${sharedStyles.inputField} ${errors.email ? sharedStyles.inputError : ""}`}
                                    {...register("email", {
                                        validate: (value) =>
                                            validateEmailField(value) ||
                                            t("resource.common.please_enter_valid_email_address"),
                                    })}
                                />
                            </div>
                        </div>
                    </div>
                    {/* Extension slot: above_reset_button */}
                    <button className={sharedStyles.submitButton} type="submit">
                        SUBMIT
                    </button>
                    <div className="flex items-center justify-center mt-[30px]">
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
                {/* ) */}
                {/* } */}
            </form>
        </div>
    );
}

export default ForgetPassword;
