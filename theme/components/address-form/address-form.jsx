/**
 * Props:
 * @param {array} formSchema - The schema defining the fields and their validation for the form.
 * @param {object} addressItem - The existing address object, used when updating an address.
 * @param {string} mapApiKey - API key for integrating Google Maps.
 * @param {boolean} showGoogleMap - Flag to show/hide the Google Maps component in the form.
 * @param {boolean} isNewAddress - Indicates if the form is for a new address or an existing one.
 * @param {function} onAddAddress - Callback function to handle adding a new address.
 * @param {function} onUpdateAddress - Callback function to handle updating an existing address.
 * @param {function} onGetLocality - Callback function to fetch locality information based on the address.
 * @param {boolean} isGuestUser - Indicates if the user is a guest user.
 * @param {object} user - User object containing profile information for auto-filling fields.
 * @param {string} user.firstName - User's first name.
 * @param {string} user.lastName - User's last name.
 * @param {string} user.email - User's email address.
 * @param {object} user.phone - User's phone information.
 * @param {string} user.phone.mobile - User's mobile number.
 * @param {component} customFooter - Custom React component for rendering the footer of the form, typically a submit button.
 */

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useForm } from "react-hook-form";
import styles from "./address-form.less";
import FormInputSelector from "./form-input-selector";
import { useGlobalTranslation } from "fdk-core/utils";
import { isRunningOnClient } from "../../helper/utils";
import { useAddressAutofill } from "../../helper/hooks";
import CloseIcon from "../../assets/images/close.svg";
import BackIcon from "../../assets/images/back.svg";
import LocationPinIcon from "../../assets/images/location-pin.svg";
import FyDropdown from "../../components/core/fy-dropdown/fy-dropdown-lib";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import { FDKLink } from "fdk-core/components";
import HomeIcon from "../../assets/images/home-type.svg";
import OfficeIcon from "../../assets/images/office-type.svg";
import FriendsFamilyIcon from "../../assets/images/friends-family.svg";

const defaultFormSchema = [
  {
    group: "addressInfo", // Group identifier
    groupLabel: "Address Information", // Label for the group
    fields: [
      {
        key: "email",
        display: "resource.common.email",
        type: "email",
        fullWidth: false,
        validation: {
          pattern: {
            value: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/,
            message: "resource.common.invalid_email_address",
          },
          maxLength: {
            value: 50,
            message: "resource.common.email_cannot_exceed_50_characters",
          },
        },
      },
      {
        key: "address",
        display: "resource.common.house_flat_number",
        type: "text",
        required: true,
        maxLength: 80,
        fullWidth: false,
        validation: {
          required: "resource.common.house_number_required",
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.house_no_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "area",
        display: "resource.common.building_name_street",
        type: "text",
        required: true,
        maxLength: 80,
        fullWidth: false,
        validation: {
          required: "resource.common.building_name_street_required",
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.address_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "landmark",
        display: "resource.common.locality_landmark",
        type: "text",
        required: false,
        fullWidth: false,
        maxLength: 80,
        validation: {
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.address_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "area_code",
        display: "resource.common.pincode",
        type: "text",
        required: true,
        maxLength: 6,
        fullWidth: false,
        validation: {
          required: "resource.common.pincode_is_required",
          pattern: {
            value: /^[1-9][0-9]{5}$/,
            message: "resource.common.invalid_pincode",
          },
          maxLength: {
            value: 6,
            message: "resource.common.cannot_exceed_6_digits",
          },
        },
      },
      {
        key: "city",
        display: "resource.common.city",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "resource.common.city_is_required",
          pattern: {
            value: /^[A-Za-z\s_]+$/,
            message: "resource.common.city_can_only_contain_letters",
          },
          maxLength: {
            value: 50,
            message: "resource.common.city_cannot_exceed_50_characters",
          },
        },
      },
      {
        key: "state",
        display: "resource.common.state",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "resource.common.state_is_required",
          pattern: {
            value: /^[A-Za-z\s_]+$/,
            message: "resource.common.state_can_only_contain_letters",
          },
          maxLength: {
            value: 50,
            message: "resource.common.state_cannot_exceed_50_characters",
          },
        },
      },
      { key: "country", display: "", type: "hidden", required: false },
    ],
  },

  {
    group: "contactInfo",
    groupLabel: "Contact Information", // Label for the group
    fields: [
      {
        key: "firstName",
        display: "First Name",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "First name is required",
          pattern: {
            value: /^[A-Za-z\s]+$/,
            message: "First name can only contain letters",
          },
          maxLength: {
            value: 25,
            message: "First name cannot exceed 25 characters",
          },
        },
      },
      {
        key: "lastName",
        display: "Last Name",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "Last name is required",
          pattern: {
            value: /^[A-Za-z\s]+$/,
            message: "Last name can only contain letters",
          },
          maxLength: {
            value: 25,
            message: "Last name cannot exceed 25 characters",
          },
        },
      },
      {
        key: "phone",
        display: "resource.common.mobile_number",
        type: "mobile",
        required: true,
        fullWidth: false,
        validation: {
          required: "Mobile number is required",
          validate: (value) => {
            if (!value) return "Mobile number is required";

            // Always expect an object from MobileNumber component
            if (typeof value === "object") {
              // Trust the component's validation if available
              if (value.isValidNumber === true) return true;

              // If no validation flag, validate the mobile number
              if (value.mobile) {
                const mobileNumber = value.mobile
                  .toString()
                  .replace(/[\s\-+]/g, "");
                if (mobileNumber.length !== 10)
                  return "Mobile number must be 10 digits";
                return (
                  /^[6-9]\d{9}$/.test(mobileNumber) ||
                  "Invalid mobile number format"
                );
              }
              return "Invalid mobile number";
            }

            // Convert any string input to proper format
            const mobileNumber = value.toString().replace(/[\s\-+]/g, "");
            if (mobileNumber.length !== 10)
              return "Mobile number must be 10 digits";
            return (
              /^[6-9]\d{9}$/.test(mobileNumber) ||
              "Invalid mobile number format"
            );
          },
        },
      },
    ],
  },
];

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
    // icon: <OtherIcon className={styles.typeIcon} />,
  },
  // Add more address types as needed
];

const AddressForm = forwardRef(
  (
    {
      internationalShipping,
      formSchema = defaultFormSchema,
      addressItem,
      mapApiKey = "",
      isMap = false,
      isNewAddress = true,
      onAddAddress = () => {},
      onUpdateAddress = () => {},
      onGetLocality = () => {},
      isGuestUser = false,
      user = null,
      customFooter,
      setI18nDetails,
      handleCountrySearch,
      getFilteredCountries,
      selectedCountry,
      countryDetails,
      onClose = () => {},
      isBillingAddressForm = false,
    },
    ref
  ) => {
    const { t } = useGlobalTranslation("translation");
    const isOtherAddressType = !["Home", "Work", "Friends & Family"].includes(
      addressItem?.address_type
    );

    const { autofillData: userAutofillData } = useAddressAutofill(
      user,
      isGuestUser
    );

    const {
      control,
      register,
      handleSubmit,
      setValue,
      setError,
      watch,
      reset,
      trigger,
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
        geo_location: { latitude: "", longitude: "" },
        country: selectedCountry || t("resource.localization.india"),
        // Auto-fill user data using memoized utility function
        ...userAutofillData,
        // area_code: addressItem?.area_code || defaultPincode || "",
      },
    });
    const formContainerRef = useRef(null);
    const [currBgColor, setCurrBgColor] = useState("#fff");
    const [showOtherText, setShowOtherText] = useState(false);
    const [showManualEntry, setShowManualEntry] = useState(true); // Changed to true to show all fields by default
    // const [focusedInput, setFocusedInput] = useState(null);
    const isMapAvailable = isMap && !!mapApiKey;
    const [isMapView, setIsMapView] = useState(() => {
      const isMapAvailable = isMap && !!mapApiKey;
      if (!isMapAvailable || !addressItem) return isMapAvailable;
      if (
        addressItem?.geo_location?.latitude &&
        addressItem?.geo_location?.longitude
      ) {
        return false;
      }
      return true;
    });
    const address_type = watch("address_type");
    const sector = watch("sector");

    useEffect(() => {
      if (addressItem) {
        // Split name into firstName and lastName for editing
        const nameParts = addressItem?.name?.split(" ") || [];
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        // Transform phone data to expected format
        let phoneData = addressItem?.phone;
        if (phoneData && typeof phoneData === "string") {
          // If phone is a string, convert to object format
          phoneData = {
            mobile: phoneData,
            countryCode: addressItem?.country_phone_code || "91",
            isValidNumber: true,
          };
        } else if (
          phoneData &&
          typeof phoneData === "object" &&
          phoneData.mobile
        ) {
          // If already an object, ensure it has all required fields
          phoneData = {
            mobile: phoneData.mobile,
            countryCode:
              phoneData.countryCode || addressItem?.country_phone_code || "91",
            isValidNumber: true,
          };
        }

        reset({
          ...getValues(),
          ...addressItem,
          firstName,
          lastName,
          phone: phoneData,
          address_type: addressItem?.address_type
            ? isOtherAddressType
              ? "Other"
              : addressItem?.address_type
            : "Home",
          otherAddressType:
            addressItem && isOtherAddressType ? addressItem?.address_type : "",
        });
        // Show manual entry fields if editing existing address
        setShowManualEntry(true);
      } else {
        setValue("is_default_address", true);
        setValue("address_type", "Home");
        // Auto-fill user data when creating new address using memoized data
        if (userAutofillData.name) {
          const nameParts = userAutofillData.name.split(" ");
          const firstName = nameParts[0] || "";
          const lastName = nameParts.slice(1).join(" ") || "";
          setValue("firstName", firstName);
          setValue("lastName", lastName);
        }
        if (userAutofillData.phone && userAutofillData.phone.mobile) {
          setValue("phone", {
            mobile: userAutofillData.phone.mobile,
            countryCode: userAutofillData.phone.countryCode || "91",
            isValidNumber: true, // Trust the autofilled data
          });
        }
        if (userAutofillData.email) {
          setValue("email", userAutofillData.email);
        }
      }
    }, [addressItem, reset, userAutofillData]);

    useEffect(() => {
      setShowOtherText(address_type === "Other");
    }, [address_type]);

    useEffect(() => {
      if (sector && sector.length > 0) {
        onGetLocality("sector", sector);
      }
    }, [sector]);

    useEffect(() => {
      if (!isRunningOnClient()) return;
      if (formContainerRef?.current) {
        let levelChecked = 0;
        const maxLevel = 20;

        let parentEle = formContainerRef?.current?.parentElement;
        while (parentEle && levelChecked < maxLevel) {
          levelChecked++;
          const computedStyle = window.getComputedStyle(parentEle);
          const backgroundColor = computedStyle?.backgroundColor;
          if (
            backgroundColor !== "rgba(0, 0, 0, 0)" &&
            backgroundColor !== "transparent"
          ) {
            setCurrBgColor(backgroundColor);
            break;
          }
          parentEle = parentEle.parentElement;
        }
      }
    }, []);

    const removeNullValues = (obj) => {
      return Object.fromEntries(
        Object.entries(obj).filter(([key, value]) => {
          if (key === "area_code") {
            return value !== "";
          }
          return value !== null;
        })
      );
    };

    const onSubmit = (data) => {
      let payload = { ...data };

      // Combine firstName and lastName into name for API
      if (payload.firstName && payload.lastName) {
        payload.name = `${payload.firstName} ${payload.lastName}`.trim();
        delete payload.firstName;
        delete payload.lastName;
      } else if (payload.firstName) {
        payload.name = payload.firstName.trim();
        delete payload.firstName;
        delete payload.lastName;
      }

      // Normalize dropdown values (convert objects to strings)
      // FyDropdown returns objects like { key: "value", display: "label" }
      // but the API expects plain string values
      Object.keys(payload).forEach((key) => {
        if (
          payload[key] &&
          typeof payload[key] === "object" &&
          payload[key].key
        ) {
          payload[key] = payload[key].key; // Extract the key value
        }
      });

      if (payload.address_type === "Other") {
        payload.address_type = payload?.otherAddressType || "Other";
      }
      delete payload?.otherAddressType;
      
      // Remove email_consent as it's not a valid field for Address2Input
      delete payload?.email_consent;
      
      // Convert country display name to country_iso_code if available
      // Only convert if country_iso_code is not already set
      if (payload.country && !payload.country_iso_code && (countryDetails?.iso2 || selectedCountry?.iso2)) {
        payload.country_iso_code = countryDetails?.iso2 || selectedCountry?.iso2;
        delete payload.country; // Remove the display name, use ISO code instead
      } else if (payload.country && !payload.country_iso_code) {
        // If we can't convert, remove the country field to avoid invalid field error
        delete payload.country;
      }
      
      if (isNewAddress) {
        onAddAddress(removeNullValues(payload));
      } else {
        onUpdateAddress(removeNullValues(payload));
      }
    };

    // Expose form validation and submission methods to parent component
    useImperativeHandle(ref, () => ({
      validateAndSubmit: async () => {
        const isValid = await trigger();
        if (isValid) {
          handleSubmit(onSubmit)();
          return true;
        }
        return false;
      },
      triggerValidation: () => trigger(),
      getValues: () => getValues(),
    }));

    const handleCountryChange = (event) => {
      setI18nDetails(event);
      setValue("country", event);
      setTimeout(() => {
        formSchema?.forEach((group) =>
          group?.fields?.forEach(({ key }) => {
            // Don't clear user auto-filled fields when country changes
            if (key !== "name" && key !== "phone" && key !== "email") {
              setValue(key, "");
            }
          })
        );
      }, 0);
    };

    const selectAddress = (data) => {
      //setResetStatus(false);
      reset(data);
      formSchema?.forEach((group) =>
        group?.fields?.forEach(({ type, key }) => {
          if (type === "list") {
            setValue(key, "");
          }
        })
      );
      setIsMapView(false);
    };

    const displayAddress = useMemo(() => {
      const currentLocation = getValues();
      return {
        addressLine1: [currentLocation.address, currentLocation.area]
          .filter(Boolean)
          .join(", "),
        addressLine2: [
          currentLocation.landmark,
          currentLocation.city,
          currentLocation.state,
          currentLocation.area_code,
        ]
          .filter(Boolean)
          .join(", "),
      };
    }, [getValues()]);

    // Reorder formSchema to match Figma design sequence
    const reorderedFormSchema = useMemo(() => {
      if (!formSchema || formSchema.length === 0) {
        return formSchema; // Return original if empty or null
      }

      // Create a map of all fields by key for easy lookup
      const fieldMap = {};
      formSchema.forEach((group) => {
        if (group && group.fields) {
          group.fields.forEach((field) => {
            if (field && field.key) {
              fieldMap[field.key] = field;
            }
          });
        }
      });

      // Define the desired order matching Figma
      const basicFields = [
        {
          group: "emailGroup",
          groupLabel: "Email",
          fields: fieldMap.email ? [fieldMap.email] : [],
        },
        {
          group: "nameGroup",
          groupLabel: "Name",
          fields: [
            fieldMap.firstName
              ? { ...fieldMap.firstName, fullWidth: false }
              : null,
            fieldMap.lastName
              ? { ...fieldMap.lastName, fullWidth: false }
              : null,
          ].filter(Boolean),
        },
        {
          group: "addressGroup",
          groupLabel: "Address",
          fields: fieldMap.address ? [fieldMap.address] : [],
        },
      ].filter((group) => group.fields && group.fields.length > 0);

      const manualFields = [
        {
          group: "apartmentGroup",
          groupLabel: "Apartment",
          fields: fieldMap.area ? [fieldMap.area] : [],
        },
        {
          group: "cityGroup",
          groupLabel: "City",
          fields: fieldMap.city ? [fieldMap.city] : [],
        },
        {
          group: "stateZipGroup",
          groupLabel: "State and Zip",
          fields: [
            fieldMap.state ? { ...fieldMap.state, fullWidth: false } : null,
            fieldMap.area_code
              ? { ...fieldMap.area_code, fullWidth: false }
              : null,
          ].filter(Boolean),
        },
      ].filter((group) => group.fields && group.fields.length > 0);

      const phoneField = [
        {
          group: "phoneGroup",
          groupLabel: "Phone",
          fields: fieldMap.phone ? [fieldMap.phone] : [],
        },
      ].filter((group) => group.fields && group.fields.length > 0);

      // Return basic fields + manual fields (if shown) + phone field
      return [
        ...basicFields,
        ...(showManualEntry ? manualFields : []),
        ...phoneField,
      ];
    }, [formSchema, showManualEntry]);

    console.log("reorderedFormSchemaaaaaa", reorderedFormSchema);

    return (
      <div className={styles.formWrapper}>
        <div className={styles.formHeader}>
          {isMapAvailable && (
            <button
              className={styles.backIcon}
              onClick={() => setIsMapView(true)}
            >
              <BackIcon />
            </button>
          )}
          {/* <h2 className={styles.formHeaderTitle}>
          {isMapAvailable
            ? t("resource.common.address.enter_address")
            : t("resource.common.address.add_new_address")}
        </h2> */}
          <>
            {!isBillingAddressForm && (
              <>
                {!isGuestUser && user ? (
                  <div className="!bg-[#fff] flex items-center justify-center gap-2 rounded-lg h-[48px] w-full">
                    <SvgWrapper svgSrc="profile-user" />
                    <p className=".body-2 text-black leading-[100%]">
                      Welcome {user?.first_name || user?.name || "User"}
                    </p>
                  </div>
                ) : (
                  <div className="!bg-[#fff] px-6 flex items-center justify-center gap-2 rounded-lg h-[48px] w-full">
                    <SvgWrapper svgSrc="profile-user" />
                    <p className=".body-2 text-black leading-[100%]">
                      Already have an account?{" "}
                      <FDKLink
                        to="auth/login"
                        className="underline font-medium"
                      >
                        Sign In
                      </FDKLink>
                    </p>
                  </div>
                )}
              </>
            )}
          </>
          <button className={styles.closeIcon} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className={styles.formBody}>
          {!isBillingAddressForm ? (
            <div className={styles.formHeader}>
              <div className={styles.stepIndicator}>
                <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm leading-[normal]">
                  1
                </div>
                <p className="product-heading-2 text-[#000]">
                  Delivery Details
                </p>
              </div>
              <div className="flex">
                <span className="!text-[#e01] text-[14px]">*</span>
                <span className={styles.requiredText}>Required</span>
              </div>
            </div>
          ) : null}
          {isMapAvailable && displayAddress && (
            <div className={styles.addressContainer}>
              <LocationPinIcon className={styles.locationPinIcon} />
              <div className={styles.address}>
                {!!displayAddress.addressLine1 && (
                  <h4 className={styles.title}>
                    {displayAddress.addressLine1}
                  </h4>
                )}
                {!!displayAddress.addressLine2 && (
                  <p className={styles.subTitle}>
                    {displayAddress.addressLine2}
                  </p>
                )}
              </div>
              <button
                className={styles.changeButton}
                onClick={() => setIsMapView(true)}
              >
                CHANGE
              </button>
            </div>
          )}
          <form
            className={styles.addressForm}
            onSubmit={handleSubmit(onSubmit)}
          >
            {internationalShipping && isNewAddress && (
              <div className={`${styles.formGroup} ${styles.formContainer}`}>
                <FyDropdown
                  value={selectedCountry}
                  onChange={handleCountryChange}
                  onSearch={handleCountrySearch}
                  options={getFilteredCountries()}
                  optionValue="display_name"
                  optionLabel="display_name"
                  showDropdownIcon
                  label={t("resource.localization.country")}
                  placeholder={t("resource.localization.select_country")}
                  containerClassName={styles.customClass}
                />
              </div>
            )}
            {reorderedFormSchema?.map((group, index) => (
              <React.Fragment key={index}>
                <div className={styles.formGroup}>
                  <div ref={formContainerRef} className={styles.formContainer}>
                    {group?.fields?.map((field) => (
                      <FormInputSelector
                        labelClassName={styles.labelClassName}
                        isSingleField={group?.fields?.length === 1}
                        key={field.key}
                        formData={field}
                        control={control}
                        formMethods={{ setValue, getValues, setError, trigger }}
                        allowDropdown={false}
                      />
                    ))}
                  </div>
                </div>

                {/* Add email consent checkbox after email field */}
                {group.group === "emailGroup" && (
                  <div
                    className="flex items-start gap-3"
                    style={{
                      padding: "20px 0 8px 0",
                    }}
                  >
                    <input
                      id="email_consent"
                      type="checkbox"
                      defaultChecked={true}
                      className="w-5 h-5 mt-0.5 accent-black cursor-pointer flex-shrink-0 rounded-[6px]"
                      {...register("email_consent")}
                    />
                    <label
                      htmlFor="email_consent"
                      className="tablet:text-[14px] text-[12px] text-[#575757] leading-[100%] cursor-pointer"
                    >
                      Sign up to receive emails ( you can withdraw your consent
                      at any time). Read our{" "}
                      <FDKLink
                        to={"/privacy-policy"}
                        className="underline hover:no-underline"
                      >
                        Privacy Policy
                      </FDKLink>{" "}
                      and{" "}
                      <FDKLink
                        to={"/contact-us"}
                        className="underline hover:no-underline"
                      >
                        Contact Us
                      </FDKLink>{" "}
                      for more details.
                    </label>
                  </div>
                )}

                {/* Add "Enter Address Manually" button after address field */}
                {group.group === "addressGroup" &&
                  !showManualEntry &&
                  !addressItem && (
                    <button
                      type="button"
                      onClick={() => setShowManualEntry(true)}
                      className="body-1 underline hover:no-underline font-normal mb-4 text-left"
                      style={{ paddingTop: "12px" }}
                    >
                      Enter Address Manually
                    </button>
                  )}
              </React.Fragment>
            ))}
            {/* <div className={styles.addressTypeContainer}>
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
              <span className={`${styles.formError}`}>
                {t("resource.common.field_required")}
              </span>
            )}
          </div> */}
            {showOtherText && (
              <div className={styles.formItemDiv}>
                <label
                  className={styles.formLabel}
                  style={{ backgroundColor: currBgColor }}
                >
                  {t("resource.localization.other_address_type")}{" "}
                  <span className={`${styles.formReq}`}>*</span>
                </label>
                <input
                  {...register("otherAddressType", {
                    validate: (value) => {
                      if (!value.trim()) {
                        return `${t("resource.common.address.address_type")} ${t("resource.common.address.is_required")}`;
                      }
                      if (value.length < 1 || value.length > 30) {
                        return t("resource.common.validation_length", {
                          min: 1 || 0,
                          max: 30,
                        });
                      }
                      return true;
                    },
                  })}
                  className={`${styles.formInputBox} ${styles.otherInput}`}
                />
                {errors.otherAddressType && (
                  <div className={`${styles.formError}`}>
                    {errors.otherAddressType.message}
                  </div>
                )}
              </div>
            )}
            {/* SMS Consent Checkbox */}
            {/* <div
              className="flex items-start gap-3 mb-4"
              style={{
                paddingTop: "8px",
              }}
            >
              <input
                id="sms_consent"
                type="checkbox"
                className="w-5 h-5 mt-0.5 accent-black cursor-pointer flex-shrink-0 rounded-[6px]"
                {...register("sms_consent")}
              />
              <label
                htmlFor="sms_consent"
                className="text-[14px] text-[#000] leading-[140%] cursor-pointer"
              >
                Sign up to receive text messages By checking this box, you agree
                to receive recurring automated promotional and personalized
                marketing text messages (e.g. cart reminders) from Coach at the
                cell number used when signing up. Consent is not a condition of
                any purchase. Reply HELP for help and STOP to cancel. Msg
                frequency varies. Msg & data rates may apply. View{" "}
                <a href="#" className="underline hover:no-underline">
                  Terms
                </a>{" "}
                &{" "}
                <a href="#" className="underline hover:no-underline">
                  Privacy
                </a>
                .
              </label>
            </div> */}

            {!isGuestUser && (
              <div className="flex items-center gap-3 my-4">
                <input
                  id="is_default_address"
                  type="checkbox"
                  className="w-5 h-5 mt-0.5 accent-black cursor-pointer flex-shrink-0 rounded-[6px]"
                  {...register("is_default_address")}
                />
                <label
                  htmlFor="is_default_address"
                  className="text-[14px] text-[#000] leading-[140%] cursor-pointer font-semibold"
                >
                  Make this my primary address
                </label>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }
);

AddressForm.displayName = "AddressForm";

export default AddressForm;
