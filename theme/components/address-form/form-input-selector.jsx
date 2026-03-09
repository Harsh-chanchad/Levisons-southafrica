import React, { useId, useRef, useEffect } from "react";
import { Controller } from "react-hook-form";
import FyInput from "../core/fy-input/fy-input";
import FyInputGroup from "../fy-input-group/fy-input-group";
import FyDropdown from "../core/fy-dropdown/fy-dropdown-lib";
import MobileNumber from "../../page-layouts/auth/mobile-number/mobile-number";
import styles from "./form-input-selector.less";
import sharedStyles from "../../page-layouts/auth/shared-form-styles.less";
import {
  translateDynamicLabel,
  translateValidationMessages,
} from "../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";

const TextInputWithFloatingLabel = ({
  field,
  error,
  inputId,
  labelText,
  type,
  disabled,
  readOnly,
  onChange,
  formMethods,
  className = "",
  fieldKey = "",
}) => {
  const hasValue =
    field.value !== undefined && field.value !== null && field.value !== "";
  const showFloatingLabel = hasValue;

  return (
    <div
      className={`${sharedStyles.inputWrapper} ${error ? sharedStyles.error : ""} ${className}`}
    >
      <div className={sharedStyles.inputContainer}>
        {showFloatingLabel && (
          <label
            htmlFor={inputId}
            className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive}`}
          >
            {labelText}
          </label>
        )}
        {type === "textarea" ? (
          <textarea
            id={inputId}
            name={fieldKey}
            value={field.value || ""}
            placeholder={!showFloatingLabel ? labelText : ""}
            className={`${sharedStyles.inputField} ${error ? sharedStyles.inputError : ""}`}
            disabled={disabled}
            readOnly={readOnly}
            onChange={(event) => {
              field?.onChange(event?.target?.value);
              onChange(event?.target?.value, formMethods);
            }}
            onKeyDown={(event) => {
              // Prevent form submission when Enter is pressed in textarea
              if (event.key === "Enter") {
                event.preventDefault();
              }
            }}
            rows={5}
          />
        ) : (
          <input
            id={inputId}
            name={fieldKey}
            type={type}
            value={field.value || ""}
            placeholder={!showFloatingLabel ? labelText : ""}
            className={`${sharedStyles.inputField} ${error ? sharedStyles.inputError : ""}`}
            disabled={disabled}
            readOnly={readOnly}
            onChange={(event) => {
              field?.onChange(event?.target?.value);
              onChange(event?.target?.value, formMethods);
            }}
            onKeyDown={(event) => {
              // Prevent form submission when Enter is pressed in input fields
              if (event.key === "Enter" && type !== "submit") {
                event.preventDefault();
              }
            }}
          />
        )}
      </div>
      {error && (
        <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
          {error?.message}
        </p>
      )}
    </div>
  );
};

const FormInputSelector = ({
  fieldCountryCode,
  formData,
  control,
  allowDropdown,
  isSingleField = false,
  mobileNumberProps = {},
  labelClassName = "",
  formMethods = {},
}) => {
  const { t } = useGlobalTranslation("translation");
  const inputId = useId();
  const {
    display = "",
    enum: options = [],
    key = "",
    placeholder = "",
    regex = "",
    showRegexInput = false,
    required = false,
    type = "",
    error_message = "",
    countryCode,
    disabled = false,
    readOnly = false,
    onChange = () => {},
    countryIso = "",
  } = formData;

  // Sync first option to form state on initial load when list field value is empty (fixes "required" on submit)
  useEffect(() => {
    if (type !== "list" || !options?.length) return;
    const current = formMethods?.getValues?.(key);
    const isEmpty =
      current === undefined ||
      current === null ||
      current === "" ||
      (typeof current === "object" && !current?.key);
    if (isEmpty) {
      formMethods?.setValue?.(key, options[0], { shouldValidate: false });
    }
  }, [type, key, options, formMethods?.setValue, formMethods?.getValues]);

  const getInput = ({ error, field }) => {
    switch (type) {
      case "checkbox":
      case "radio": {
        return (
          <FyInputGroup
            name={key}
            options={options}
            label={translateDynamicLabel(display, t)}
            type={type}
            required={required}
            error={error}
            value={field?.value}
            onChange={(value) => {
              field?.onChange(value);
              onChange(value, formMethods);
            }}
          />
        );
      }
      case "list": {
        const selectedValue =
          field?.value === undefined && options?.length > 0
            ? options[0]
            : field?.value;

        return (
          <FyDropdown
            name={key}
            error={error}
            options={options}
            value={selectedValue}
            required={required}
            label={translateDynamicLabel(display, t)}
            placeholder={placeholder}
            containerClassName={`${styles.customClass} ${isSingleField ? styles.singleField : ""}`}
            disabled={disabled}
            onChange={(value) => {
              field?.onChange(value);
              onChange(value, formMethods);
            }}
            showErrorIcon={false}
          />
        );
      }
      case "mobile": {
        return (
          <div
            className={`${sharedStyles.inputWrapper} ${error ? sharedStyles.error : ""} ${styles.customClass} ${isSingleField ? styles.singleField : ""}`}
          >
            <MobileNumber
              name={key}
              mobile={field?.value?.mobile || ""}
              countryCode={
                fieldCountryCode || field?.value?.countryCode || "27"
              }
              label={translateDynamicLabel(display, t)}
              error={error}
              isRequired={required}
              placeholder={placeholder}
              containerClassName=""
              labelClassName={`${styles.mobileLabel} ${labelClassName}`}
              telInputClassName={styles.telInput}
              {...mobileNumberProps}
              allowDropdown={allowDropdown}
              backgroundColor="transparent"
              height="40px"
              disabled={disabled}
              inputProps={{ readOnly }}
              countryIso={countryIso}
              onChange={(value) => {
                field?.onChange(value);
                onChange(value, formMethods);
              }}
            />
            {error && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {error?.message}
              </p>
            )}
          </div>
        );
      }
      default: {
        // Use a render function pattern to handle state
        return (
          <TextInputWithFloatingLabel
            field={field}
            error={error}
            key={key}
            fieldKey={key}
            inputId={inputId}
            labelText={translateDynamicLabel(display, t)}
            type={type}
            disabled={disabled}
            readOnly={readOnly}
            onChange={onChange}
            formMethods={formMethods}
            className={`${styles.customClass} ${isSingleField ? styles.singleField : ""}`}
          />
        );
      }
    }
  };

  return (
    <Controller
      name={key}
      control={control}
      rules={translateValidationMessages(formData.validation, t)}
      render={({ field, fieldState: { error } }) => {
        return getInput({ field, error });
      }}
    />
  );
};

export default FormInputSelector;
