/**
 * ProfileAddressForm Component
 *
 * This component represents a form for adding or updating an address in the profile section.
 * It matches the UI styling of the profile details modal for consistency.
 *
 * Props:
 * @param {array} formSchema - The schema defining the fields and their validation for the form.
 * @param {object} addressItem - The existing address object, used when updating an address.
 * @param {boolean} isNewAddress - Indicates if the form is for a new address or an existing one.
 * @param {function} onAddAddress - Callback function to handle adding a new address.
 * @param {function} onUpdateAddress - Callback function to handle updating an existing address.
 * @param {object} user - User object containing profile information for auto-filling fields.
 * @param {boolean} internationalShipping - Flag to enable international shipping features.
 * @param {function} setI18nDetails - Callback to update i18n details when country changes.
 * @param {function} handleCountrySearch - Callback for country search functionality.
 * @param {function} getFilteredCountries - Function to get filtered countries list.
 * @param {string} selectedCountry - Currently selected country.
 * @param {object} countryDetails - Details of the selected country.
 * @param {function} onCancel - Callback function when cancel button is clicked.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import styles from "./profile-address-form.less";
import FyDropdownLib from "../../core/fy-dropdown/fy-dropdown-lib";
import MobileNumber from "../../../page-layouts/auth/mobile-number/mobile-number";
import { useGlobalTranslation, useFPI } from "fdk-core/utils";
import HomeIcon from "../../../assets/images/home-type.svg";
import OfficeIcon from "../../../assets/images/office-type.svg";
import FriendsFamilyIcon from "../../../assets/images/friends-family.svg";
import OtherIcon from "../../../assets/images/other-type.svg";
import { useAddressAutofill, useSnackbar } from "../../../helper/hooks";
import { LOCALITY } from "../../../queries/logisticsQuery";
import { capitalize } from "../../../helper/utils";

const addressTypes = [
  {
    label: "resource.common.breadcrumb.home",
    value: "Home",
    icon: <HomeIcon className={styles.typeIcon} />,
  },
  {
    label: "resource.common.work",
    value: "Work",
    icon: <OfficeIcon className={styles.typeIcon} />,
  },
  {
    label: "resource.common.friends_&_family",
    value: "Friends & Family",
    icon: <FriendsFamilyIcon className={styles.typeIcon} />,
  },
  {
    label: "resource.common.other",
    value: "Other",
    icon: <OtherIcon className={styles.typeIcon} />,
  },
];

const ProfileAddressForm = ({
  formSchema = [],
  addressItem,
  isNewAddress = true,
  onAddAddress = () => {},
  onUpdateAddress = () => {},
  user = null,
  internationalShipping = false,
  setI18nDetails,
  handleCountrySearch,
  getFilteredCountries,
  selectedCountry,
  countryDetails,
  isGuestUser = false,
  onCancel = () => {},
}) => {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { showSnackbar } = useSnackbar();
  const [focusedInput, setFocusedInput] = useState(null);
  const [showOtherText, setShowOtherText] = useState(false);

  const isOtherAddressType = !["Home", "Work", "Friends & Family"].includes(
    addressItem?.address_type,
  );

  const { autofillData: userAutofillData } = useAddressAutofill(
    user,
    isGuestUser,
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      ...addressItem,
      address_type: addressItem?.address_type
        ? isOtherAddressType
          ? "Other"
          : addressItem?.address_type
        : "Home",
      otherAddressType:
        addressItem && isOtherAddressType ? addressItem?.address_type : "",
      country: selectedCountry || t("resource.localization.india"),
      firstName:
        addressItem?.firstName ||
        (addressItem?.name ? addressItem.name.split(/\s+/)[0] : "") ||
        userAutofillData.firstName ||
        "",
      lastName:
        addressItem?.lastName ||
        (addressItem?.name
          ? addressItem.name.split(/\s+/).slice(1).join(" ")
          : "") ||
        userAutofillData.lastName ||
        "",
      email: addressItem?.email || userAutofillData.email || "",
      // Only spread userAutofillData if addressItem doesn't exist (new address mode)
      // When editing, addressItem values should take priority
      ...(addressItem ? {} : userAutofillData),
      // Set phone - prioritize addressItem phone when editing, otherwise use userAutofillData
      phone: addressItem?.phone
        ? {
            // Handle both string (from API) and object (from memoizedSelectedAdd) formats
            mobile:
              typeof addressItem.phone === "string"
                ? addressItem.phone
                : addressItem.phone?.mobile || addressItem.phone,
            countryCode:
              addressItem.phone?.countryCode ||
              (
                addressItem?.country_phone_code || addressItem?.country_code
              )?.replace("+", "") ||
              "27",
            isValidNumber: addressItem.phone?.isValidNumber ?? true,
          }
        : userAutofillData.phone || {
            mobile: "",
            countryCode: "27",
            isValidNumber: false,
          },
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const address_type = watch("address_type");
  const sector = watch("sector");
  const state = watch("state");

  const getLocality = useCallback(
    (posttype, postcode) => {
      return fpi
        .executeGQL(LOCALITY, {
          locality: posttype,
          localityValue: `${postcode}`,
          country:
            addressItem?.country_iso_code ??
            countryDetails?.meta?.country_code ??
            countryDetails?.iso2,
        })
        .then((res) => {
          const data = { showError: false, errorMsg: "" };
          const localityObj = res?.data?.locality || false;
          if (localityObj) {
            if (posttype === "pincode") {
              localityObj?.localities.forEach((locality) => {
                switch (locality.type) {
                  case "city":
                    data.city = capitalize(locality.display_name);
                    break;
                  case "state":
                    data.state = capitalize(locality.display_name);
                    break;
                  case "country":
                    data.country = capitalize(locality.display_name);
                    break;
                  default:
                    break;
                }
              });
            }

            return data;
          }
          showSnackbar(
            res?.errors?.[0]?.message ||
              t("resource.common.address.pincode_verification_failure"),
            "error",
          );
          data.showError = true;
          data.errorMsg =
            res?.errors?.[0]?.message ||
            t("resource.common.address.pincode_verification_failure");
          return data;
        });
    },
    [addressItem?.country_iso_code, countryDetails, fpi, showSnackbar, t],
  );

  useEffect(() => {
    if (addressItem) {
      setIsInitialLoad(true);
      // Split name into firstName and lastName if name exists
      let firstName = "";
      let lastName = "";
      if (addressItem.name) {
        const nameParts = addressItem.name.trim().split(/\s+/);
        firstName = nameParts[0] || "";
        lastName = nameParts.slice(1).join(" ") || "";
      }

      reset(
        {
          ...addressItem,
          firstName: addressItem.firstName || firstName,
          lastName: addressItem.lastName || lastName,
          address_type: addressItem?.address_type
            ? isOtherAddressType
              ? "Other"
              : addressItem?.address_type
            : "Home",
          otherAddressType:
            addressItem && isOtherAddressType ? addressItem?.address_type : "",
          phone: addressItem?.phone
            ? {
                mobile:
                  typeof addressItem.phone === "string"
                    ? addressItem.phone
                    : addressItem.phone?.mobile || addressItem.phone,
                countryCode:
                  addressItem.phone?.countryCode ||
                  (
                    addressItem?.country_phone_code || addressItem?.country_code
                  )?.replace("+", "") ||
                  "27",
                isValidNumber: addressItem.phone?.isValidNumber ?? true,
              }
            : {
                mobile: "",
                countryCode: "27",
                isValidNumber: false,
              },
        },
        { keepErrors: false, keepDirty: false },
      );
    } else {
      setIsInitialLoad(true);
      setValue("is_default_address", true);
      setValue("address_type", "Home");
      if (userAutofillData.name) {
        const nameParts = userAutofillData.name.trim().split(/\s+/);
        if (nameParts[0]) {
          setValue("firstName", nameParts[0], { shouldValidate: false });
        }
        if (nameParts.slice(1).join(" ")) {
          setValue("lastName", nameParts.slice(1).join(" "), {
            shouldValidate: false,
          });
        }
      }
      if (userAutofillData.phone && userAutofillData.phone.mobile) {
        setValue(
          "phone",
          {
            mobile: userAutofillData.phone.mobile,
            countryCode: userAutofillData.phone.countryCode || "27",
            isValidNumber: true,
          },
          { shouldValidate: false },
        );
      }
      if (userAutofillData.email) {
        setValue("email", userAutofillData.email, { shouldValidate: false });
      }
    }
  }, [addressItem, reset, userAutofillData, isOtherAddressType, setValue]);

  useEffect(() => {
    setShowOtherText(address_type === "Other");
  }, [address_type]);

  useEffect(() => {
    if (sector && sector.length > 0) {
      getLocality("sector", sector);
    }
  }, [sector, getLocality]);

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const lastStateLookupRef = useRef(null);

  useEffect(() => {
    if (addressItem) {
      setIsInitialLoad(true);
      lastStateLookupRef.current = null;
    } else {
      setIsInitialLoad(false);
    }
  }, [addressItem]);

  useEffect(() => {
    if (isInitialLoad) {
      const timer = setTimeout(() => {
        setIsInitialLoad(false);
      }, 100);
      return () => clearTimeout(timer);
    }
    if (state) {
      if (state !== lastStateLookupRef.current) {
        lastStateLookupRef.current = state;
        getLocality("state", state);
      }
    }
  }, [state, getLocality, isInitialLoad]);

  const removeNullValues = (obj) => {
    return Object.fromEntries(
      Object.entries(obj).filter(([key, value]) => {
        if (key === "area_code") {
          return value !== "";
        }
        return value !== null;
      }),
    );
  };

  const onSubmit = (data) => {
    let payload = { ...data };
    if (payload.address_type === "Other") {
      payload.address_type = payload?.otherAddressType || "Other";
    }
    delete payload?.otherAddressType;

    // Combine firstName and lastName into name field for API
    if (payload.firstName || payload.lastName) {
      payload.name =
        `${payload.firstName || ""} ${payload.lastName || ""}`.trim();
      delete payload.firstName;
      delete payload.lastName;
    }

    if (isNewAddress) {
      onAddAddress(removeNullValues(payload));
    } else {
      onUpdateAddress(removeNullValues(payload));
    }
  };

  const handleCountryChange = (event) => {
    setI18nDetails(event);
    setValue("country", event);
    setTimeout(() => {
      formSchema?.forEach((group) =>
        group?.fields?.forEach(({ key }) => {
          if (key !== "name" && key !== "phone" && key !== "email") {
            setValue(key, "");
          }
        }),
      );
    }, 0);
  };

  const getFieldValue = (fieldKey) => {
    return getValues(fieldKey) || "";
  };

  const getFieldError = (fieldKey) => {
    return errors[fieldKey];
  };

  const isFieldFocused = (fieldKey) => {
    return focusedInput === fieldKey || getFieldValue(fieldKey);
  };

  const processFormSchema = (schema) => {
    if (!schema || !Array.isArray(schema)) return [];

    // Flatten all fields and remove "name" field
    const allFields = [];
    schema.forEach((group) => {
      if (group.fields && Array.isArray(group.fields)) {
        group.fields.forEach((field) => {
          if (field.key !== "name") {
            allFields.push(field);
          }
        });
      }
    });

    // Define the desired order and grouping
    const fieldOrder = [
      { key: "email", single: true },
      { keys: ["firstName", "lastName"], sideBySide: true },
      { key: "address", single: true },
      { key: "area", single: true },
      { key: "city", single: true },
      { keys: ["state", "area_code"], sideBySide: true },
      { key: "phone", single: true },
    ];

    // Reorganize fields according to the order
    const organizedFields = [];
    fieldOrder.forEach((orderItem) => {
      if (orderItem.single) {
        const field = allFields.find((f) => f.key === orderItem.key);
        if (field) {
          organizedFields.push({ fields: [field], sideBySide: false });
        }
      } else if (orderItem.sideBySide) {
        const fields = orderItem.keys
          .map((key) => allFields.find((f) => f.key === key))
          .filter(Boolean);
        if (fields.length > 0) {
          organizedFields.push({ fields, sideBySide: true });
        }
      }
    });

    // Add any remaining fields that weren't in the order
    const processedKeys = new Set();
    organizedFields.forEach((group) => {
      group.fields.forEach((field) => processedKeys.add(field.key));
    });
    allFields.forEach((field) => {
      if (!processedKeys.has(field.key)) {
        organizedFields.push({ fields: [field], sideBySide: false });
      }
    });

    return organizedFields;
  };

  const organizedFields = processFormSchema(formSchema);

  const renderFormField = (field, isSideBySide = false) => {
    const fieldError = getFieldError(field.key);
    const isFocused = isFieldFocused(field.key);

    if (field.type === "hidden") {
      return null;
    }

    if (field.type === "mobile") {
      return (
        <div
          key={field.key}
          className={`${styles.inputFieldWrapper} ${isSideBySide ? styles.sideBySideField : ""}`}
        >
          <Controller
            name={field.key}
            control={control}
            rules={field.validation || {}}
            render={({ field: controllerField, fieldState: { error } }) => (
              <div className={styles.mobileInputWrapper}>
                <MobileNumber
                  mobile={controllerField.value?.mobile || ""}
                  countryCode={
                    controllerField.value?.countryCode ||
                    countryDetails?.phone_code?.replace("+", "") ||
                    "27"
                  }
                  isRequired={field.required ? "required" : "optional"}
                  error={error}
                  countryIso={countryDetails?.iso2}
                  isShowLabel={true}
                  onChange={(value) => {
                    controllerField.onChange(value);
                  }}
                />
              </div>
            )}
          />
        </div>
      );
    }

    if (field.type === "list") {
      return (
        <div
          key={field.key}
          className={`${styles.inputFieldWrapper} ${isSideBySide ? styles.sideBySideField : ""}`}
        >
          <Controller
            name={field.key}
            control={control}
            rules={field.validation || {}}
            render={({ field: controllerField, fieldState: { error } }) => {
              const options = (field.enum || []).map((opt) => {
                if (typeof opt === "object" && opt.key) {
                  return {
                    key: opt.key,
                    display: opt.display || t(opt.key) || opt.key,
                  };
                }
                return {
                  key: opt,
                  display: t(opt) || opt,
                };
              });
              const selectedOption = options.find(
                (opt) => opt.key === controllerField.value,
              );
              console.log("field.key", field.key);
              return (
                <FyDropdownLib
                  label=""
                  placeholder={t(field.display)}
                  options={options}
                  value={selectedOption}
                  required={field.required}
                  showAsterik={field.required}
                  error={error}
                  onChange={(option) => {
                    controllerField.onChange(option?.key || option);
                  }}
                  containerClassName={styles.dropdownContainer}
                  buttonClassName={styles.dropdownButton}
                />
              );
            }}
          />
        </div>
      );
    }

    return (
      <div
        key={field.key}
        className={`${styles.inputFieldWrapper} ${isSideBySide ? styles.sideBySideField : ""}`}
      >
        <div
          className={`${styles.registerNameInput} ${fieldError ? styles.errorInput : ""} ${isFocused ? styles.focused : ""}`}
        >
          <label className={styles.inputTitle} htmlFor={field.key}>
            {t(field.display)}
            {field.required && <span className={styles.required}> *</span>}
          </label>
          <input
            id={field.key}
            type={field.type || "text"}
            maxLength={field.maxLength}
            onFocus={() => setFocusedInput(field.key)}
            onBlur={() => setFocusedInput(null)}
            {...register(field.key, field.validation || {})}
          />
        </div>
        {fieldError && (
          <p className={styles.errorText}>
            {fieldError.message || t("resource.common.required")}
          </p>
        )}
      </div>
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.formHeader}>
        <div className={styles.formTitle}>
          {isNewAddress
            ? t("resource.common.address.add_new_address")
            : t("resource.common.address.update_address")}
        </div>
      </div>
      {internationalShipping && isNewAddress && (
        <div className={styles.inputFieldWrapper}>
          <FyDropdownLib
            value={selectedCountry}
            onChange={handleCountryChange}
            onSearch={handleCountrySearch}
            options={getFilteredCountries()}
            optionValue="display_name"
            optionLabel="display_name"
            showDropdownIcon
            label={t("resource.localization.country")}
            placeholder={t("resource.localization.select_country")}
            containerClassName={styles.dropdownContainer}
          />
        </div>
      )}
      {organizedFields.map((group, index) => (
        <div
          key={index}
          className={
            group.sideBySide
              ? styles.sideBySideContainer
              : styles.singleFieldContainer
          }
        >
          {group.fields.map((field) =>
            renderFormField(field, group.sideBySide),
          )}
        </div>
      ))}
      <div className={styles.addressTypeContainer}>
        <label className={styles.addressTypeHeader}>
          {t("resource.common.save_as")}
          <span className={styles.required}> *</span>
        </label>
        <div className={styles.typeWrap}>
          {addressTypes?.map((type) => (
            <button
              type="button"
              key={type.value}
              onClick={() => setValue("address_type", type.value)}
              className={`${styles.typeBtn} ${watch("address_type") === type.value ? styles.selected : ""}`}
            >
              {type.icon}
              <span>{t(type.label)}</span>
            </button>
          ))}
        </div>
        <input
          type="hidden"
          {...register("address_type", { required: true })}
        />
        {errors.address_type && (
          <span className={styles.errorText}>
            {t("resource.common.field_required")}
          </span>
        )}
      </div>
      {showOtherText && (
        <div className={styles.inputFieldWrapper}>
          <div
            className={`${styles.registerNameInput} ${errors.otherAddressType ? styles.errorInput : ""} ${isFieldFocused("otherAddressType") ? styles.focused : ""}`}
          >
            <label className={styles.inputTitle} htmlFor="otherAddressType">
              {t("resource.localization.other_address_type")}{" "}
              <span className={styles.required}>*</span>
            </label>
            <input
              id="otherAddressType"
              type="text"
              maxLength={30}
              onFocus={() => setFocusedInput("otherAddressType")}
              onBlur={() => setFocusedInput(null)}
              {...register("otherAddressType", {
                validate: (value) => {
                  if (!value?.trim()) {
                    return `${t("resource.common.address.address_type")} ${t("resource.common.address.is_required")}`;
                  }
                  if (value.length < 1 || value.length > 30) {
                    return t("resource.common.validation_length", {
                      min: 1,
                      max: 30,
                    });
                  }
                  return true;
                },
              })}
            />
          </div>
          {errors.otherAddressType && (
            <p className={styles.errorText}>
              {errors.otherAddressType.message}
            </p>
          )}
        </div>
      )}
      {!isGuestUser && (
        <div className={styles.defaultAddressContainer}>
          <input
            id="is_default_address"
            className={styles.checkbox}
            type="checkbox"
            {...register("is_default_address")}
          />
          <label className={styles.label} htmlFor="is_default_address">
            {t("resource.common.address.make_this_my_default_address")}
          </label>
        </div>
      )}
      <div className={styles.actionContainer}>
        <button className={styles.registerBtn} type="submit">
          {isNewAddress
            ? t("resource.facets.save_caps")
            : t("resource.common.address.update_address_caps")}
        </button>
        <button className={styles.cancelBtn} type="button" onClick={onCancel}>
          {t("resource.facets.cancel_caps")}
        </button>
      </div>
    </form>
  );
};

export default ProfileAddressForm;
