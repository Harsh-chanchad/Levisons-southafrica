/**
 * AddressForm Component
 *
 * This component represents a form for adding or updating an address. It includes fields like address, city, state, etc.,
 * and supports features like Google Maps integration and custom footer buttons.
 *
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
 *
 * Default Props:
 * formSchema = defaultFormSchema,
 * addressItem = undefined,
 * mapApiKey = "",
 * showGoogleMap = false,
 * isNewAddress = true,
 * onAddAddress = () => {},
 * onUpdateAddress = () => {},
 * onGetLocality = () => {},
 * customFooter = (
 *   <button
 *     className={`${styles.commonBtn} ${styles.deliverBtn}`}
 *     type="submit"
 *   >
 *     {addressItem ? "Update Address" : "Add Address"}
 *   </button>
 * ),
 *
 *
 */

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useImperativeHandle,
  useCallback,
} from "react";
import { useForm } from "react-hook-form";
import { useJsApiLoader } from "@react-google-maps/api";
import styles from "./address-form-checkout.less";
import FormInputSelector from "../form-input-selector";
import { useGlobalTranslation, useNavigate } from "fdk-core/utils";
import HomeIcon from "../../../assets/images/home-type.svg";
import OfficeIcon from "../../../assets/images/office-type.svg";
import FriendsFamilyIcon from "../../../assets/images/friends-family.svg";
import { isRunningOnClient } from "../../../helper/utils";
import { useAddressAutofill, useAddress } from "../../../helper/hooks";
import CloseIcon from "../../../assets/images/close.svg";
import FyDropdown from "../../core/fy-dropdown/fy-dropdown-lib";
import { FDKLink } from "fdk-core/components";
import { defaultFormSchema } from "../../../helper/constant";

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
  },
];

function AddressForm({
  internationalShipping,
  formSchema = defaultFormSchema,
  addressItem,
  mapApiKey = "",
  isNewAddress = true,
  onAddAddress = () => { },
  onUpdateAddress = () => { },
  onGetLocality = () => { },
  isGuestUser = false,
  user = null,
  setI18nDetails,
  handleCountrySearch,
  getFilteredCountries,
  selectedCountry,
  countryDetails,
  onClose = () => { },
  isBillingAddressForm = false,
  isCheckout = false,
  hasAddresses,
  setSelectedAddressId,
}) {
  const { t } = useGlobalTranslation("translation");
  const isOtherAddressType = !["Home", "Work", "Friends & Family"].includes(
    addressItem?.address_type,
  );

  const { autofillData: userAutofillData } = useAddressAutofill(
    user,
    isGuestUser,
  );

  // Get billing address and address operations from useAddress hook
  const { billingAddress, addAddress, updateAddress, fetchAddresses } =
    useAddress({ fpi });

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
    clearErrors,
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
      is_default_billing: true,
      billing_address: "",
      billing_area: "",
      billing_landmark: "",
      billing_city: "",
      billing_state: "",
      billing_area_code: "",
      billing_firstName: "",
      billing_lastName: "",
      billing_phone: "",
      billing_email: "",
      // Auto-fill user data using memoized utility function
      ...userAutofillData,
      // area_code: addressItem?.area_code || defaultPincode || "",
    },
  });
  const formContainerRef = useRef(null);
  const [currBgColor, setCurrBgColor] = useState("#fff");
  const navigate = useNavigate();
  const [showOtherText, setShowOtherText] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(true); // Changed to true to show all fields by default
  const address_type = watch("address_type");
  const sector = watch("sector");
  const isDefaultBilling = watch("is_default_billing");
  const autocompleteRef = useRef(null);
  const autocompleteListenerRef = useRef(null);
  const billingAutocompleteRef = useRef(null);
  const billingAutocompleteListenerRef = useRef(null);
  const { isLoaded: isGoogleMapsLoaded } = useJsApiLoader({
    googleMapsApiKey: mapApiKey,
    libraries: ["places"],
  });

  const stateOptions = useMemo(() => {
    for (const group of formSchema || []) {
      const stateField = group?.fields?.find((field) => field?.key === "state");
      if (stateField?.enum?.length) {
        return stateField.enum;
      }
    }
    return [];
  }, [formSchema]);

  const parsePlaceAddress = useCallback((place) => {
    if (!place?.address_components) return {};

    const components = place.address_components || [];
    const getComponent = (type) =>
      components.find((component) => component.types?.includes(type));
    const getComponentLong = (type) => getComponent(type)?.long_name || "";
    const getComponentShort = (type) => getComponent(type)?.short_name || "";

    const subLocalities = components
      .filter((component) =>
        component.types?.some(
          (type) =>
            type === "sublocality" ||
            type === "sublocality_level_1" ||
            type === "sublocality_level_2",
        ),
      )
      .map((component) => component.long_name)
      .filter(Boolean);

    const streetNumber = getComponentLong("street_number");
    const route = getComponentLong("route");
    const premise = getComponentLong("premise");
    const subpremise = getComponentLong("subpremise");

    const city =
      getComponentLong("locality") ||
      getComponentLong("administrative_area_level_2") ||
      subLocalities[0] ||
      "";

    const state = getComponentLong("administrative_area_level_1");
    const stateShort = getComponentShort("administrative_area_level_1");
    const areaCode = getComponentLong("postal_code");

    const addressLine =
      [subpremise, premise].filter(Boolean).join(", ") ||
      [streetNumber, route].filter(Boolean).join(" ") ||
      route ||
      "";

    const location = place?.geometry?.location;
    const latitude =
      typeof location?.lat === "function" ? location.lat() : location?.lat;
    const longitude =
      typeof location?.lng === "function" ? location.lng() : location?.lng;

    return {
      address: addressLine || place?.formatted_address || "",
      city,
      state,
      stateShort,
      area_code: areaCode,
      geo_location:
        typeof latitude === "number" &&
          typeof longitude === "number" &&
          !Number.isNaN(latitude) &&
          !Number.isNaN(longitude)
          ? { latitude, longitude }
          : null,
    };
  }, []);

  const handlePlaceSelected = useCallback(
    (place, prefix = "") => {
      const parsed = parsePlaceAddress(place);

      let matchedStateOption = null;
      if (parsed.state && stateOptions?.length) {
        const normalize = (value) =>
          value?.toString().trim().toLowerCase().replace(/\s+/g, " ");

        const stateValue = normalize(parsed.state);
        const stateShortValue = normalize(parsed.stateShort);

        matchedStateOption =
          stateOptions.find((option) => {
            const optionKey = normalize(option?.key);
            const optionDisplay = normalize(option?.display);
            return (
              optionKey === stateValue ||
              optionDisplay === stateValue ||
              (stateShortValue &&
                (optionKey === stateShortValue ||
                  optionDisplay === stateShortValue))
            );
          }) || null;
      }

      if (parsed.address) {
        setValue(`${prefix}address`, parsed.address, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (parsed.city) {
        setValue(`${prefix}city`, parsed.city, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (matchedStateOption) {
        setValue(`${prefix}state`, matchedStateOption, {
          shouldDirty: true,
          shouldValidate: true,
        });
      } else if (parsed.state) {
        setValue(`${prefix}state`, parsed.state, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (parsed.area_code) {
        setValue(`${prefix}area_code`, parsed.area_code, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (!prefix && parsed.geo_location) {
        setValue("geo_location", parsed.geo_location, {
          shouldDirty: true,
        });
      }

      if (parsed.address || parsed.city || parsed.state || parsed.area_code) {
        clearErrors([
          `${prefix}address`,
          `${prefix}area`,
          `${prefix}city`,
          `${prefix}state`,
          `${prefix}area_code`,
        ]);
      }
    },
    [clearErrors, parsePlaceAddress, setValue, stateOptions],
  );

  useEffect(() => {
    if (!isRunningOnClient()) return;
    if (!mapApiKey || !isGoogleMapsLoaded) return;
    if (!window?.google?.maps?.places) return;

    const addressInput = document.getElementById("address");
    if (!addressInput) return;

    if (autocompleteListenerRef.current?.remove) {
      autocompleteListenerRef.current.remove();
    }

    const options = {
      types: ["geocode", "establishment"],
      fields: ["address_components", "geometry", "formatted_address"],
      ...(countryDetails?.iso2
        ? { componentRestrictions: { country: countryDetails.iso2 } }
        : {}),
    };

    autocompleteRef.current = new window.google.maps.places.Autocomplete(
      addressInput,
      options,
    );

    autocompleteListenerRef.current = autocompleteRef.current.addListener(
      "place_changed",
      () => {
        handlePlaceSelected(autocompleteRef.current.getPlace(), "");
      },
    );

    return () => {
      if (autocompleteListenerRef.current?.remove) {
        autocompleteListenerRef.current.remove();
      }
    };
  }, [
    countryDetails?.iso2,
    handlePlaceSelected,
    isGoogleMapsLoaded,
    mapApiKey,
  ]);

  useEffect(() => {
    if (!isRunningOnClient()) return;
    if (!mapApiKey || !isGoogleMapsLoaded) return;
    if (!window?.google?.maps?.places) return;
    if (!isCheckout || isBillingAddressForm || isDefaultBilling) return;

    const billingAddressInput = document.getElementById("billing_address");
    if (!billingAddressInput) return;

    if (billingAutocompleteListenerRef.current?.remove) {
      billingAutocompleteListenerRef.current.remove();
    }

    const options = {
      types: ["geocode", "establishment"],
      fields: ["address_components", "geometry", "formatted_address"],
      ...(countryDetails?.iso2
        ? { componentRestrictions: { country: countryDetails.iso2 } }
        : {}),
    };

    billingAutocompleteRef.current = new window.google.maps.places.Autocomplete(
      billingAddressInput,
      options,
    );

    billingAutocompleteListenerRef.current =
      billingAutocompleteRef.current.addListener("place_changed", () => {
        handlePlaceSelected(
          billingAutocompleteRef.current.getPlace(),
          "billing_",
        );
      });

    return () => {
      if (billingAutocompleteListenerRef.current?.remove) {
        billingAutocompleteListenerRef.current.remove();
      }
    };
  }, [
    countryDetails?.iso2,
    handlePlaceSelected,
    isBillingAddressForm,
    isCheckout,
    isDefaultBilling,
    isGoogleMapsLoaded,
    mapApiKey,
  ]);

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
          countryCode: addressItem?.country_phone_code || "27",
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
            phoneData.countryCode || addressItem?.country_phone_code || "27",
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
          countryCode: userAutofillData.phone.countryCode || "27",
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
      }),
    );
  };

  // Helper function to handle billing address logic
  const handleBillingAddress = async (
    isDefaultBilling,
    addressBillingPayload,
    billingAddressUpdatePayload,
  ) => {
    if (isDefaultBilling) {
      // Use shipping as billing
      if (billingAddress?.id) {
        await updateAddress(addressBillingPayload, billingAddress.id);
      } else {
        await addAddress(addressBillingPayload);
      }
    } else {
      // Use separate billing address
      if (billingAddress?.id) {
        await updateAddress(billingAddressUpdatePayload, billingAddress.id);
      } else {
        await addAddress(billingAddressUpdatePayload);
      }
    }
  };

  const onSubmit = async (data) => {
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

    // Store is_default_billing value before deleting
    const isDefaultBilling = payload.is_default_billing;

    // Extract billing fields before removing them from payload
    const billingFields = {};
    Object.keys(payload).forEach((key) => {
      if (key.startsWith("billing_")) {
        // Remove billing_ prefix and store
        const cleanKey = key.replace("billing_", "");
        billingFields[cleanKey] = payload[key];
        // Delete from main payload
        delete payload[key];
      }
    });

    // Convert phone object to string for shipping address
    // Also extract country_phone_code from the phone object
    if (
      payload.phone &&
      typeof payload.phone === "object" &&
      payload.phone.mobile
    ) {
      // Extract country code and format it with + prefix
      if (payload.phone.countryCode) {
        payload.country_phone_code = payload.phone.countryCode.startsWith("+")
          ? payload.phone.countryCode
          : `+${payload.phone.countryCode}`;
      }
      payload.phone = payload.phone.mobile;
    }

    // Remove fields that shouldn't be in the API payload
    delete payload.is_default_billing;
    delete payload.email_consent;

    // Remove geo_location if it has empty strings
    if (payload.geo_location) {
      if (
        payload.geo_location.latitude === "" ||
        payload.geo_location.longitude === ""
      ) {
        delete payload.geo_location;
      }
    }

    // Prepare shipping address payload (main delivery address)
    const addressPayload = removeNullValues(payload);

    // Prepare billing address payload (copy of shipping data)
    const addressBillingPayload = {
      ...addressPayload,
      is_default_address: false,
      address_type: "Billing",
    };

    // Prepare separate billing address payload (from billing form fields)
    // Combine firstName and lastName for billing
    const billingName =
      billingFields.firstName && billingFields.lastName
        ? `${billingFields.firstName} ${billingFields.lastName}`.trim()
        : billingFields.firstName?.trim() || "";

    // Handle phone field - extract mobile number string and country code
    let billingPhone = billingFields.phone;
    let billingCountryPhoneCode = payload.country_phone_code; // Default to shipping country code

    if (
      billingPhone &&
      typeof billingPhone === "object" &&
      billingPhone.mobile
    ) {
      // Extract country code from billing phone if available
      if (billingPhone.countryCode) {
        billingCountryPhoneCode = billingPhone.countryCode.startsWith("+")
          ? billingPhone.countryCode
          : `+${billingPhone.countryCode}`;
      }
      billingPhone = billingPhone.mobile;
    }

    const billingAddressUpdatePayload = removeNullValues({
      name: billingName,
      address: billingFields.address,
      area: billingFields.area,
      landmark: billingFields.landmark || "",
      city: billingFields.city,
      state: billingFields.state,
      area_code: billingFields.area_code,
      phone: billingPhone,
      email: billingFields.email || "",
      address_type: "Billing",
      is_default_address: false,
      country: payload.country,
      country_phone_code: billingCountryPhoneCode,
      country_iso_code: payload.country_iso_code,
    });

    // Handle newsletter subscription if email consent is checked
    if (data.email_consent && data.email) {
      // Validate email format
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (emailRegex.test(data.email)) {
        // Call newsletter API
        try {
          const email_body = {
            email: data.email,
            form_id:
              typeof window !== "undefined" && window?.newsletter_form_id
                ? window.newsletter_form_id
                : "coach_newsletter",
          };

          const newsletter_email = () => {
            if (typeof window !== "undefined") {
              return window.env?.NEWSLETTER_EMAIL_URL || "";
            }
            return "";
          };

          await fetch(`${newsletter_email()}/ext/newsletter/application/send`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(email_body),
          });
        } catch (err) {
          console.error("Newsletter subscription error:", err);
        }
      }
    }

    if (isNewAddress) {
      // ADD MODE: Create new shipping address
      addAddress(addressPayload).then(async (addRes) => {
        if (addRes?.data?.addAddress?.success) {
          // Handle billing address if in checkout context
          if (isCheckout) {
            await handleBillingAddress(
              isDefaultBilling,
              addressBillingPayload,
              billingAddressUpdatePayload,
            );
            await fetchAddresses();
            if (setSelectedAddressId && addRes?.data?.addAddress?.id) {
              setSelectedAddressId(addRes.data.addAddress.id);
            }
            onClose?.();
          } else {
            // Only call callback in non-checkout mode (parent handles API)
            onAddAddress?.(addressPayload);
          }
        } else {
          // On failure, call callback only in non-checkout mode
          if (!isCheckout) {
            onAddAddress?.(addressPayload);
          }
        }
      });
    } else {
      // EDIT MODE: Update existing shipping address
      updateAddress(addressPayload, addressItem?.id)
        .then(async (updateRes) => {
          if (updateRes?.data?.updateAddress?.success) {
            // Handle billing address if in checkout AND not editing billing/default address
            if (
              isCheckout &&
              !isBillingAddressForm &&
              !addressItem?.is_default_address
            ) {
              await handleBillingAddress(
                isDefaultBilling,
                addressBillingPayload,
                billingAddressUpdatePayload,
              );
            }

            // Refresh and close for checkout/billing forms
            if (isCheckout || isBillingAddressForm) {
              await fetchAddresses();
              onClose?.();
            } else {
              // Only call callback in non-checkout mode (parent handles API)
              onUpdateAddress?.(addressPayload);
            }
          } else {
            // On failure, call callback only in non-checkout mode
            if (!isCheckout) {
              onUpdateAddress?.(addressPayload);
            }
          }
        })
        .catch((error) => {
          console.error("Error in address submission:", error);
          // Call callbacks on error only in non-checkout mode
          if (!isCheckout) {
            if (isNewAddress) {
              onAddAddress?.(addressPayload);
            } else {
              onUpdateAddress?.(addressPayload);
            }
          }
        });
    }
  };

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
        }),
      );
    }, 0);
  };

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
          fieldMap.lastName ? { ...fieldMap.lastName, fullWidth: false } : null,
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
        fields: fieldMap.area
          ? [
            {
              ...fieldMap.area,
              required: true,
              validation: {
                ...(fieldMap.area.validation || {}),
                required:
                  fieldMap.area?.validation?.required ||
                  "Apartment is required",
              },
            },
          ]
          : [],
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

  // Generate billing form fields dynamically from reorderedFormSchema
  const billingFormSchema = useMemo(() => {
    if (!reorderedFormSchema || reorderedFormSchema.length === 0) return [];

    return reorderedFormSchema.map((group) => {
      return {
        ...group,
        group: `billing_${group.group}`,
        groupLabel: group.groupLabel,
        fields: group.fields.map((field) => ({
          ...field,
          key: `billing_${field.key}`,
          // Keep the same display, type, validation, enum, etc.
        })),
      };
    });
  }, [reorderedFormSchema]);

  return (
    <div className={styles.formWrapper}>
      <div className={styles.formHeader}>
        <button className={styles.closeIcon} onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className={styles.formBody}>
        {!isBillingAddressForm ? (
          <div className={styles.formHeader}>
            <div className={styles.stepIndicator}>
              <div className={styles.stepNumber}>1</div>
              <p className={styles.stepTitle}>Delivery Details</p>
            </div>
          </div>
        ) : (
          <div className={styles.formHeader}>
            <div className={styles.stepIndicator}>
              <p className="product-heading-2 text-[#000]">Billing Address</p>
            </div>
          </div>
        )}
        <form className={styles.addressForm} onSubmit={handleSubmit(onSubmit)}>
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
                <div className={styles.emailConsentRow}>
                  <input
                    id="email_consent"
                    type="checkbox"
                    defaultChecked={true}
                    className={styles.customCheckbox}
                    {...register("email_consent")}
                  />
                  <label
                    htmlFor="email_consent"
                    className={styles.emailConsentLabel}
                  >
                    Sign up to receive emails ( you can withdraw your consent at
                    any time). Read our{" "}
                    <FDKLink
                      to={"/sections/privacy-policy"}
                      className={styles.emailConsentLink}
                    >
                      Privacy Policy
                    </FDKLink>{" "}
                    and{" "}
                    <FDKLink
                      to={"/contact-us"}
                      className={styles.emailConsentLink}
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
                    className={styles.manualEntryButton}
                  >
                    Enter Address Manually
                  </button>
                )}
            </React.Fragment>
          ))}
          {/* Hide address_type selector for billing addresses */}
          {!isBillingAddressForm && (
            <>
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
                  <span className={`${styles.formError}`}>
                    {t("resource.common.field_required")}
                  </span>
                )}
              </div>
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
            </>
          )}

          {/* Make this my primary address checkbox - Hide for billing addresses and when editing default address */}
          {!isGuestUser &&
            !isBillingAddressForm &&
            !addressItem?.is_default_address && (
              <div className={styles.checkboxAddressRow}>
                <input
                  id="is_default_address"
                  type="checkbox"
                  className={styles.customCheckbox}
                  {...register("is_default_address")}
                />
                <label
                  htmlFor="is_default_address"
                  className={styles.checkboxAddressRowLabel}
                >
                  Make this my default address
                </label>
              </div>
            )}

          {/* Billing Address Checkbox - Only show in checkout, not for billing address forms, and not when editing default address */}
          {isCheckout &&
            !isBillingAddressForm &&
            !addressItem?.is_default_address && (
              <div className={styles.checkboxAddressRow}>
                <input
                  id="is_default_billing"
                  type="checkbox"
                  defaultChecked={true}
                  className={styles.customCheckbox}
                  {...register("is_default_billing")}
                />
                <label
                  htmlFor="is_default_billing"
                  className={styles.checkboxAddressRowLabel}
                >
                  Make this as my default billing address
                </label>
              </div>
            )}

          {/* Separate Billing Address Form - Only show when checkbox is unchecked */}
          {isCheckout && !isBillingAddressForm && !isDefaultBilling && (
            <div className={styles.billingInfoSection}>
              <h3 className={styles.billingInfoTitle}>
                Billing Address Information
              </h3>

              {/* Dynamically render billing fields from billingFormSchema */}
              {billingFormSchema?.map((group, index) => (
                <React.Fragment key={index}>
                  <div className={styles.formGroup}>
                    <div className={styles.formContainer}>
                      {group?.fields?.map((field) => (
                        <FormInputSelector
                          labelClassName={styles.labelClassName}
                          isSingleField={group?.fields?.length === 1}
                          key={field.key}
                          formData={field}
                          control={control}
                          formMethods={{
                            setValue,
                            getValues,
                            setError,
                            trigger,
                          }}
                          allowDropdown={false}
                        />
                      ))}
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          <div className={styles.actionContainer}>
            <button className={styles.saveBtn} type="submit">
              {t("resource.facets.save_caps")}
            </button>
            {hasAddresses ? (
              <button
                className={styles.cancelBtn}
                type="button"
                onClick={() => {
                  if (hasAddresses) {
                    onClose();
                  } else {
                    navigate("/cart/bag");
                  }
                }}
              >
                {t("resource.facets.cancel_caps")}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  )
};

AddressForm.displayName = "AddressForm";

export default AddressForm;
