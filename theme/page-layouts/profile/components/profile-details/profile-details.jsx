import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation } from "fdk-core/utils";
import styles from "./profile-details.less";
import { GENDER_OPTIONS } from "../../../../helper/constant";
import Modal from "../../../../components/core/modal/modal";
import FyDropdownLib from "../../../../components/core/fy-dropdown/fy-dropdown-lib";
import MobileNumber from "../../../../page-layouts/auth/mobile-number/mobile-number";
import TermPrivacy from "../../../../page-layouts/login/component/term-privacy/term-privacy";
import { deepEqual, validateName } from "../../../../helper/utils";

function normalizeCountryCode(code) {
  if (code == null) return "";
  return String(code).trim();
}

// Prefilled number was already validated at registration; only validate when user changes it
function isPhoneUnchanged(value, initialMobile, initialCountryCode) {
  const mobile = (value?.mobile || "").trim();
  const code =
    normalizeCountryCode(value?.countryCode || "").replace(/\D/g, "") || "27";
  const initMobile = (initialMobile || "").trim();
  const initCode =
    normalizeCountryCode(initialCountryCode || "").replace(/\D/g, "") || "27";
  return mobile === initMobile && code === initCode;
}

function ProfileDetails({
  userData,
  handleSave,
  handleSendResetPasswordEmail,
}) {
  const { t } = useGlobalTranslation("translation");
  const tr = (key, fallback) => {
    const v = t(key);
    return v && v !== key ? v : fallback;
  };
  const [isLoading, setIsLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const {
    firstName,
    lastName,
    gender,
    email,
    mobile,
    countryCode = "27",
  } = userData;

  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    reset,
    control,
  } = useForm({
    defaultValues: {
      firstName,
      lastName,
      gender: gender || "unisex",
      phone: {
        mobile: mobile || "",
        countryCode: countryCode,
        isValidNumber: !!(mobile || "").trim(),
      },
    },
    reValidateMode: "onChange",
    mode: "onChange",
  });

  useEffect(() => {
    reset({
      firstName,
      lastName,
      gender: gender || "unisex",
      phone: {
        mobile: mobile || "",
        countryCode: countryCode,
        isValidNumber: !!(mobile || "").trim(),
      },
    });
  }, [userData, reset, countryCode]);

  const onSubmit = useCallback(
    async (data) => {
      try {
        setIsLoading(true);
        const submitData = {
          firstName: data.firstName,
          lastName: data.lastName,
          gender: data.gender,
          phone: data.phone || {
            countryCode: "27",
            mobile: "",
          },
        };
        await handleSave(submitData);
        setIsEditModalOpen(false);
      } catch (error) {
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [handleSave],
  );

  const firstNameValue = watch("firstName");
  const lastNameValue = watch("lastName");
  const genderValue = watch("gender");
  const phoneValue = watch("phone");
  const [focusedInput, setFocusedInput] = useState(null);

  const genderOptions = useMemo(
    () =>
      GENDER_OPTIONS.map((opt) => ({
        key: opt.value,
        display: tr(`resource.common.${opt.value}`, opt.display),
      })),
    [t],
  );

  const selectedGender = useMemo(
    () => genderOptions.find((opt) => opt.key === genderValue) || null,
    [genderOptions, genderValue],
  );

  const disableSave = useMemo(
    () =>
      deepEqual(
        {
          firstName: firstNameValue?.trim(),
          lastName: lastNameValue?.trim(),
          gender: genderValue?.trim(),
          mobile: phoneValue?.mobile?.trim() || "",
        },
        {
          firstName: firstName?.trim(),
          lastName: lastName?.trim(),
          gender: gender?.trim() || "unisex",
          mobile: mobile?.trim() || "",
        },
      ) ||
      errors?.firstName ||
      errors?.lastName ||
      errors?.phone,
    [
      firstName,
      lastName,
      gender,
      mobile,
      firstNameValue,
      lastNameValue,
      genderValue,
      phoneValue,
      errors?.firstName,
      errors?.lastName,
      errors?.phone,
    ],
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

  const getGenderDisplay = (genderValue) => {
    const genderOption = GENDER_OPTIONS.find(
      (opt) => opt.value === genderValue,
    );
    return genderOption ? t(genderOption.display) : genderValue || "-";
  };

  return (
    <div className={styles.profileDetailsContainer}>
      <div className={styles.orderHeader}>
        <div className={`${styles.title} ${styles.boldmd}`}>
          {tr("resource.profile.my_profile", "My Profile")}
        </div>
      </div>
      <div className={styles.cardsGrid}>
        <div className={styles.detailsCard}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>
              {tr("resource.profile.my_details", "My Details")}
            </div>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>
                {tr("resource.common.email", "Email")}
              </div>
              <div className={styles.detailValue}>{email || "-"}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>
                {tr("resource.common.first_name", "First Name")}
              </div>
              <div className={styles.detailValue}>{firstName || "-"}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>
                {tr("resource.common.last_name", "Last Name")}
              </div>
              <div className={styles.detailValue}>{lastName || "-"}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>
                {tr("resource.profile.gender", "Gender")}
              </div>
              <div className={styles.detailValue}>
                {getGenderDisplay(gender)}
              </div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>
                {tr("resource.common.mobile", "Mobile")}
              </div>
              <div className={styles.detailValue}>
                {countryCode && mobile
                  ? `+${countryCode} ${mobile}`
                  : mobile || "-"}
              </div>
            </div>
          </div>
          <div className={styles.cardFooter}>
            <button
              type="button"
              className={styles.editButton}
              onClick={() => {
                reset({
                  firstName,
                  lastName,
                  gender: gender || "unisex",
                  phone: {
                    mobile: mobile || "",
                    countryCode: countryCode,
                    isValidNumber: !!(mobile || "").trim(),
                  },
                });
                setIsEditModalOpen(true);
              }}
            >
              {tr("resource.common.edit", "Edit")}
            </button>
          </div>
        </div>
        <div className={styles.detailsCard}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>
              {tr("resource.profile.change_password", "Change password")}
            </div>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.descriptionText}>
              {tr("resource.profile.change_password_description", "We'll send you an email with instructions to securely change your password.")}
            </div>
          </div>
          <div className={styles.cardFooter}>
            <button
              type="button"
              className={styles.editButton}
              disabled={isSendingEmail || !email}
              onClick={async () => {
                if (!email || !handleSendResetPasswordEmail) return;
                try {
                  setIsSendingEmail(true);
                  await handleSendResetPasswordEmail({ email });
                } catch (error) {
                  // Error handled by parent / useAccounts
                } finally {
                  setIsSendingEmail(false);
                }
              }}
            >
              {tr("resource.profile.send_email", "Send Email")}
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isEditModalOpen}
        closeDialog={() => setIsEditModalOpen(false)}
        modalType="center-modal"
        headerClassName={styles.modalHeader}
        containerClassName={styles.modalContainer}
        bodyClassName={styles.modalBody}
        title=""
        ignoreClickOutsideForClass="fydrop"
      >
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.formHeader}>
            <div className={styles.formTitle}>
              {tr("resource.profile.my_details", "My details")}
            </div>
          </div>

          <div className={styles.inputFieldWrapper}>
            <div className={`${styles.registerNameInput} ${styles.focused}`}>
              <label className={styles.inputTitle} htmlFor="email">
                {tr("resource.common.email_address", "Email address")}
              </label>
              <input
                id="email"
                type="email"
                value={email || ""}
                disabled
                className={styles.disabledInput}
              />
            </div>
          </div>

          <div className={styles.inputFieldWrapper}>
            <div
              className={`${styles.registerNameInput} ${errors.firstName ? styles.errorInput : ""} ${focusedInput === "firstName" || firstNameValue ? styles.focused : ""}`}
            >
              <label className={styles.inputTitle} htmlFor="firstName">
                {tr("resource.common.first_name", "First Name")}
                <span className={styles.required}> *</span>
              </label>
              <input
                id="firstName"
                type="text"
                maxLength="30"
                onFocus={() => setFocusedInput("firstName")}
                onBlur={() => setFocusedInput(null)}
                {...register("firstName", {
                  required: {
                    value: true,
                    message: `${tr("resource.common.first_name", "First Name")} ${tr("resource.common.is_required", "is required")}`,
                  },
                  validate: (value) =>
                    validateName(value) ||
                    tr("resource.common.please_enter_valid_first_name", "Please enter a valid first name"),
                  maxLength: {
                    value: 30,
                    message: tr("resource.common.maximum_30_characters_allowed", "Maximum 30 characters allowed"),
                  },
                })}
              />
            </div>
            {errors.firstName && (
              <p className={styles.errorText}>
                {errors.firstName.message || `${tr("resource.common.first_name", "First Name")} ${tr("resource.common.is_required", "is required")}`}
              </p>
            )}
          </div>

          <div className={styles.inputFieldWrapper}>
            <div
              className={`${styles.registerNameInput} ${errors.lastName ? styles.errorInput : ""} ${focusedInput === "lastName" || lastNameValue ? styles.focused : ""}`}
            >
              <label className={styles.inputTitle} htmlFor="lastName">
                {tr("resource.common.last_name", "Last Name")}
                <span className={styles.required}> *</span>
              </label>
              <input
                id="lastName"
                type="text"
                maxLength="30"
                onFocus={() => setFocusedInput("lastName")}
                onBlur={() => setFocusedInput(null)}
                {...register("lastName", {
                  required: {
                    value: true,
                    message: `${tr("resource.common.last_name", "Last Name")} ${tr("resource.common.is_required", "is required")}`,
                  },
                  validate: (value) =>
                    validateName(value) ||
                    tr("resource.common.please_enter_valid_last_name", "Please enter a valid last name"),
                  maxLength: {
                    value: 30,
                    message: tr("resource.common.maximum_30_characters_allowed", "Maximum 30 characters allowed"),
                  },
                })}
              />
            </div>
            {errors.lastName && (
              <p className={styles.errorText}>
                {errors.lastName.message || `${tr("resource.common.last_name", "Last Name")} ${tr("resource.common.is_required", "is required")}`}
              </p>
            )}
          </div>

          <div className={styles.inputFieldWrapper}>
            <Controller
              name="gender"
              control={control}
              rules={{
                required: {
                  value: true,
                  message: `${tr("resource.profile.gender", "Gender")} ${tr("resource.common.is_required", "is required")}`,
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <FyDropdownLib
                  label={tr("resource.profile.gender", "Gender")}
                  placeholder={tr("resource.profile.gender", "Gender")}
                  options={genderOptions}
                  value={selectedGender}
                  required
                  showAsterik
                  error={error}
                  onChange={(option) => {
                    field.onChange(option?.key || option);
                  }}
                  containerClassName={styles.genderDropdown}
                />
              )}
            />
          </div>

          <div className={styles.inputFieldWrapper}>
            <Controller
              name="phone"
              control={control}
              rules={{
                validate: (value) => {
                  const mobileTrimmed = (value?.mobile ?? "").trim();
                  if (!mobileTrimmed) {
                    return `${tr("resource.common.mobile", "Mobile")} Number ${tr("resource.common.is_required", "is required")}`;
                  }
                  if (isPhoneUnchanged(value, mobile, countryCode)) {
                    return true;
                  }
                  return (
                    value.isValidNumber === true ||
                    tr("resource.common.enter_valid_phone_number", "Please enter a valid phone number")
                  );
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <div
                  className={`${styles.registerNameInput} ${styles.phoneField} ${error ? styles.errorInput : ""} ${phoneValue?.mobile ? styles.focused : ""}`}
                >
                  <label className={styles.inputTitle}>
                    {tr("resource.common.mobile", "Mobile")}
                    <span className={styles.required}> *</span>
                  </label>

                  <div className={styles.mobileInputWrapper}>
                    <MobileNumber
                      mobile={field.value?.mobile || ""}
                      countryCode={field.value?.countryCode || countryCode}
                      isRequired="required"
                      error={error}
                      errorClassName={styles.profileDetailsMobileErrorText}
                      onChange={(value) => {
                        field.onChange(value);
                      }}
                    />
                  </div>
                </div>
              )}
            />
            {errors.phone && (
              <p className={styles.errorText}>
                {errors.phone.message || tr("resource.common.enter_valid_phone_number", "Please enter a valid phone number")}
              </p>
            )}
          </div>

          <div
            className={styles.consentWrapper}
            onClick={() => {
              const currentValue = getValues("consent");
              setValue("consent", !currentValue, { shouldValidate: true });
            }}
          >
            <Controller
              name="consent"
              control={control}
              rules={{
                required: tr("resource.common.terms_and_privacy_required", "You must accept the Terms & conditions"),
              }}
              render={({ field, fieldState: { error } }) => (
                <div className={styles.consentWrapper}>
                  <TermPrivacy
                    onChange={field.onChange}
                    checked={field.value}
                    showCheckbox
                  />
                  {error && (
                    <p className={styles.errorText}>{error.message}</p>
                  )}
                </div>
              )}
            />
          </div>

          <div className={styles.actionContainer}>
            <button
              className={styles.registerBtn}
              type="submit"
              disabled={disableSave || isLoading}
            >
              {isLoading
                ? tr("resource.common.loading", "Saving...")
                : tr("resource.facets.save", "Save")}
            </button>
            <button
              className={styles.cancelBtn}
              type="button"
              onClick={() => setIsEditModalOpen(false)}
            >
              {tr("resource.common.cancel", "Cancel")}
            </button>
          </div>
        </form>
      </Modal>

      <div className={styles.privacyPolicyContainer}>
        <span className={styles.privacyPolicy}>
          {tr("resource.profile.privacy_notice_prefix", "Your information will be collected and handled in accordance with our")}{" "}
        </span>
        <FDKLink to="/sections/privacy-policy" className={styles.privacyPolicyLink}>
          {tr("resource.auth.login.privacy_policy", "Privacy Policy")}
        </FDKLink>
      </div>
    </div>
  );
}

export default ProfileDetails;
