import React, { useRef, useEffect, useId, useMemo } from "react";
import {
  PhoneInput,
  getCountry,
  defaultCountries,
} from "react-international-phone";
import "react-international-phone/style.css";
import styles from "./mobile-number.less";
import { PhoneNumberUtil } from "google-libphonenumber";
import { useGlobalTranslation } from "fdk-core/utils";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";

function getIso2FromCountryCode(countryCode) {
  const dialCode =
    String(countryCode || "")
      .replace(/\D/g, "")
      .trim() || "27";
  const country = getCountry({
    field: "dialCode",
    value: dialCode,
    countries: defaultCountries,
  });
  return country?.iso2?.toLowerCase() || "za";
}

function MobileNumber({
  name = "",
  mobile = "",
  countryCode = "27",
  disable = false,
  isShowLabel = true,
  isRequired,
  allowDropdown = true,
  isFocused = false,
  placeholder = "",
  label = "",
  error,
  onChange,
  handleKeyDown = () => {},
  inputClassName,
  containerClassName,
  labelClassName,
  inputContainerClassName,
  inputProps,
  height = "48px",
  textColor = "var(--textBody, #3c3131)",
  backgroundColor = "var(--headerBackground, #f3f3ed)",
  fontSize = "14px",
  countryIso,
  ...rest
}) {
  const { t } = useGlobalTranslation("translation");
  const inputId = useId();
  const phoneInputRef = useRef(null);

  const phoneUtil = PhoneNumberUtil.getInstance();

  const isPhoneValid = (phoneNumber, countryIso2) => {
    try {
      return phoneUtil.isValidNumber(
        phoneUtil.parseAndKeepRawInput(phoneNumber, countryIso2),
      );
    } catch (error) {
      return false;
    }
  };

  const getNumber = (mobileNumber, dialCode) =>
    mobileNumber?.replace(new RegExp(`^\\+${dialCode}`), "");

  const normalizedDialCode = useMemo(
    () =>
      String(countryCode || "")
        .replace(/\D/g, "")
        .trim() || "27",
    [countryCode],
  );

  const effectiveCountryIso = useMemo(
    () =>
      countryIso?.toLowerCase()
        ? countryIso.toLowerCase()
        : getIso2FromCountryCode(countryCode),
    [countryIso, countryCode],
  );

  const handleChange = (phone, { country }) => {
    const extractedMobile = getNumber(phone, country?.dialCode);
    onChange?.({
      mobile: extractedMobile,
      countryCode: country?.dialCode,
      isValidNumber: isPhoneValid(phone, country?.iso2?.toLowerCase()),
    });
  };

  useEffect(() => {
    if (isFocused) {
      document.getElementById(inputId)?.focus();
    }
  }, [inputId, isFocused]);

  useEffect(() => {
    if (effectiveCountryIso && phoneInputRef?.current?.setCountry) {
      try {
        const currentCountry = phoneInputRef?.current?.getCountry();
        if (currentCountry?.iso2?.toLowerCase() !== effectiveCountryIso) {
          phoneInputRef?.current?.setCountry(effectiveCountryIso);
        }
      } catch (error) {
        // Silently handle if getCountry is not available
      }
    }
  }, [effectiveCountryIso]);

  return (
    <div
      className={`${styles.mobileInputWrapper} ${error ? styles.errorInput : ""} ${containerClassName || ""}`}
    >
      {isShowLabel && (
        <label
          className={`${styles.inputTitle} ${labelClassName || ""}`}
          htmlFor={inputId}
        >
          {label || t("resource.common.mobile")}
          {isRequired === "optional" ? (
            ` (${t("resource.common.optional_lower")})`
          ) : (
            <span className={styles.required}> * </span>
          )}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <PhoneInput
          name={name}
          defaultCountry={effectiveCountryIso}
          value={
            mobile
              ? `+${normalizedDialCode}${mobile}`
              : `+${normalizedDialCode}`
          }
          onChange={handleChange}
          forceDialCode
          ref={phoneInputRef}
          style={{
            "--react-international-phone-height": height,
            "--react-international-phone-width": "100%",
            "--react-international-phone-text-color": textColor,
            "--react-international-phone-border-radius": "4px",
            "--react-international-phone-border-width": error ? "2px" : "1px",
            "--react-international-phone-border-color": error
              ? "#d93131"
              : "var(--dividerStokes)",
            "--react-international-phone-background-color":
              "var(--headerBackground)",
            "--react-international-phone-dropdown-item-background-color":
              "var(--headerBackground)",
            "--react-international-phone-selected-dropdown-item-background-color":
              "var(--headerBackground)",
            "--react-international-phone-dropdown-top": `calc(${height} + 4px)`,
            "--react-international-phone-font-size": fontSize,
            "--react-international-phone-country-selector-border-color": error
              ? "#d93131"
              : "var(--dividerStokes)",
            "--react-international-phone-country-selector-border-width": error
              ? "2px"
              : "1px",
            direction: "ltr",
          }}
          countrySelectorStyleProps={{
            buttonContentWrapperStyle: {
              gap: "4px",
            },
            buttonStyle: {
              padding: "0 8px",
            },
            buttonClassName: `${styles.countryButton}`,
            dropdownStyleProps: {
              style: {
                zIndex: 999,
              },
            },
          }}
          disabled={disable}
          className={`${styles.mobileInputContainer} ${inputContainerClassName || ""}`}
          inputClassName={`${styles.mobileNumberInput} ${inputClassName || ""}`}
          inputProps={{
            id: inputId,
            onKeyDown: handleKeyDown,
            autoComplete: "tel",
            ...inputProps,
            style: {
              width: "100%",
            },
          }}
          placeholder={placeholder}
          hideDropdown={!allowDropdown}
          dialCodePreviewStyleProps={{
            className: styles.dialCodePreview,
          }}
          disableDialCodePrefill={true}
          disableDialCodeAndPrefix={true}
          showDisabledDialCodeAndPrefix={true}
          {...rest}
        />
        {error && (
          <SvgWrapper
            svgSrc="warning"
            style={{
              position: "absolute",
              right: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
          />
        )}
      </div>
      {/* {error && <span className={styles.errorText}>{error.message}</span>} */}
    </div>
  );
}

export default MobileNumber;
