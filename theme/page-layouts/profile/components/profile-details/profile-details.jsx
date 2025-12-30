import React, { useCallback, useEffect, useMemo, useState, useId } from "react";
import { useForm } from "react-hook-form";
import sharedStyles from "../../../auth/shared-form-styles.less";
import { GENDER_OPTIONS } from "../../../../helper/constant";
import { deepEqual } from "../../../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";


function ProfileDetails({ userData, handleSave }) {
    const { t } = useGlobalTranslation("translation");
    const [isLoading, setIsLoading] = useState(false);
    const [isFirstNameFocused, setIsFirstNameFocused] = useState(false);
    const [isLastNameFocused, setIsLastNameFocused] = useState(false);
    const firstNameInputId = useId();
    const lastNameInputId = useId();
    const { firstName, lastName, gender } = userData;

    const {
        register,
        formState: { errors },
        handleSubmit,
        watch,
        reset,
    } = useForm({
        defaultValues: {
            firstName,
            lastName,
            gender,
        },
        reValidateMode: "onChange",
        mode: "onChange",
    });

    useEffect(() => {
        reset({
            firstName,
            lastName,
            gender,
        });
        setIsFirstNameFocused(!!firstName);
        setIsLastNameFocused(!!lastName);
    }, [userData, firstName, lastName, reset]);

    const onSubmit = useCallback(
        async (data) => {
            try {
                setIsLoading(true);
                await handleSave(data);
            } catch (error) {
                throw error;
            } finally {
                setIsLoading(false);
            }
        },
        [handleSave]
    );

    const firstNameValue = watch("firstName");
    const lastNameValue = watch("lastName");
    const genderValue = watch("gender");

    const disableSave = useMemo(
        () =>
            deepEqual(
                {
                    firstName: firstNameValue?.trim(),
                    lastName: lastNameValue?.trim(),
                    gender: genderValue?.trim(),
                },
                userData
            ) ||
            errors?.firstName ||
            errors?.lastName ||
            errors?.gender,
        [
            userData,
            firstNameValue,
            lastNameValue,
            genderValue,
            errors?.firstName,
            errors?.lastName,
            errors?.gender,
        ]
    );

    const handleKeyDown = (event) => {
        /** Allow specific keys */
        const allowedKeys = [
            "Backspace",
            "ArrowLeft",
            "ArrowRight",
            "Delete",
            "Tab",
            "Shift",
            " ",
        ];

        const isAlphaNumeric = /^[a-zA-Z0-9]$/.test(event.key); // Allow numeric keys

        if (!isAlphaNumeric && !allowedKeys.includes(event.key)) {
            event.preventDefault(); // Block invalid input
        }
    };

    const handleFirstNameChange = () => {
        if (watch("firstName")?.length > 0) {
            setIsFirstNameFocused(true);
        } else {
            setIsFirstNameFocused(false);
        }
    };

    const handleLastNameChange = () => {
        if (watch("lastName")?.length > 0) {
            setIsLastNameFocused(true);
        } else {
            setIsLastNameFocused(false);
        }
    };

    return (
        <div className="flex-1">
            <div className="relative py-6 md:py-4 md:px-4">
                <form className="flex flex-col gap-3" onSubmit={handleSubmit(onSubmit)}>
                    {/* First Name Input */}
                    <div className={`mb-3.5 ${sharedStyles.inputWrapper} ${errors?.firstName ? sharedStyles.error : ""}`}>
                        <div className={sharedStyles.inputContainer}>
                            {(isFirstNameFocused || (watch("firstName") && watch("firstName") !== "")) && (
                                <label
                                    htmlFor={firstNameInputId}
                                    className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                                >
                                    {t("resource.common.first_name")}
                                </label>
                            )}
                            <input
                                id={firstNameInputId}
                                type="text"
                                placeholder={!(isFirstNameFocused || (watch("firstName") && watch("firstName") !== "")) ? t("resource.common.first_name") : ""}
                                className={`${sharedStyles.inputField} ${errors?.firstName ? sharedStyles.inputError : ""}`}
                                maxLength={64}
                                onFocus={() => setIsFirstNameFocused(true)}
                                onBlur={() => {
                                    if (!watch("firstName") || watch("firstName") === "") {
                                        setIsFirstNameFocused(false);
                                    }
                                }}
                                onChange={() => handleFirstNameChange()}
                                onKeyDown={handleKeyDown}
                                {...register("firstName", {
                                    required: true,
                                    maxLength: {
                                        value: 64,
                                        message: t("resource.common.maximum_64_characters_allowed"),
                                    },
                                    pattern: {
                                        value: /^[A-Za-z\s'-]+$/,
                                        message: t("resource.common.please_enter_valid_first_name"),
                                    },
                                })}
                            />
                        </div>
                        {errors?.firstName && (
                            <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                                {errors?.firstName?.type === "maxLength"
                                    ? t("resource.common.maximum_64_characters_allowed")
                                    : errors?.firstName?.type === "pattern"
                                        ? t("resource.common.please_enter_valid_first_name")
                                        : t("resource.common.required")}
                            </p>
                        )}
                    </div>

                    {/* Last Name Input */}
                    <div className={`mb-3.5 ${sharedStyles.inputWrapper} ${errors?.lastName ? sharedStyles.error : ""}`}>
                        <div className={sharedStyles.inputContainer}>
                            {(isLastNameFocused || (watch("lastName") && watch("lastName") !== "")) && (
                                <label
                                    htmlFor={lastNameInputId}
                                    className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
                                >
                                    {t("resource.common.last_name")}
                                </label>
                            )}
                            <input
                                id={lastNameInputId}
                                type="text"
                                placeholder={!(isLastNameFocused || (watch("lastName") && watch("lastName") !== "")) ? t("resource.common.last_name") : ""}
                                className={`${sharedStyles.inputField} ${errors?.lastName ? sharedStyles.inputError : ""}`}
                                maxLength={64}
                                onFocus={() => setIsLastNameFocused(true)}
                                onBlur={() => {
                                    if (!watch("lastName") || watch("lastName") === "") {
                                        setIsLastNameFocused(false);
                                    }
                                }}
                                onChange={() => handleLastNameChange()}
                                onKeyDown={handleKeyDown}
                                {...register("lastName", {
                                    required: true,
                                    maxLength: {
                                        value: 64,
                                        message: t("resource.common.maximum_64_characters_allowed"),
                                    },
                                    pattern: {
                                        value: /^[A-Za-z\s'-]+$/,
                                        message: t("resource.common.please_enter_valid_last_name"),
                                    },
                                })}
                            />
                        </div>
                        {errors?.lastName && (
                            <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                                {errors?.lastName?.type === "maxLength"
                                    ? t("resource.common.maximum_64_characters_allowed")
                                    : errors?.lastName?.type === "pattern"
                                        ? t("resource.common.please_enter_valid_last_name")
                                        : t("resource.common.required")}
                            </p>
                        )}
                    </div>

                    {/* Gender Radio Buttons */}
                    <div className="mb-3 mr-6">
                        <div className="font-poppins font-normal text-[13px] md:text-[14.5px] leading-[16px] md:leading-[18px] tracking-[0.09em] md:tracking-[0.09em] text-[#424242] mb-1">
                            {t("resource.profile.gender")}{" "}
                        </div>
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

                    {/* Save Button */}

                    <button
                        className={`w-full font-poppins font-medium text-[13px] md:text-[14.5px] leading-[19.5px] md:leading-[20.5px]
                             tracking-[1.08px] md:tracking-[1.17px] text-center align-middle uppercase text-[#424242] bg-white py-[10px] md:py-3 rounded focus:outline-none disabled:bg-[#595959]
                              disabled:text-white disabled:border-[#595959] hover:bg-[#4242420d] disabled:cursor-not-allowed ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                        style={{ border: "1px solid #424242" }}
                        type="submit"
                        disabled={disableSave || isLoading}
                    >
                        {isLoading ? t("resource.common.loading") || "Loading..." : t("resource.facets.save")}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default ProfileDetails;
