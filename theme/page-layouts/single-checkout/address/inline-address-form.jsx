import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useForm, Controller } from "react-hook-form";
import styles from "./inline-address-form.less";
import { getUserAutofillData } from "../../../helper/utils";
import CheckIcon from "../../../assets/images/check.svg";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";

const InlineAddressForm = forwardRef(
  (
    {
      formSchema,
      onAddAddress = () => {},
      isGuestUser = false,
      user = null,
      onCancel = () => {},
    },
    ref
  ) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const userAutofillData = getUserAutofillData(user, isGuestUser);

    const commonInputFieldClassName =
      "w-full px-4 border border-[#d1d1d1] rounded-lg focus:outline-none focus:border-black min-h-[52px] body-1 placeholder:text-[#6d6d6d] placeholder:body-1";

    const {
      register,
      handleSubmit,
      setValue,
      watch,
      trigger,
      formState: { errors },
    } = useForm({
      mode: "onSubmit",
      defaultValues: {
        email: userAutofillData.email || "",
        firstName: "",
        lastName: "",
        address: "",
        area: "",
        city: "",
        state: "",
        area_code: "",
        phone: userAutofillData.phone?.mobile || "",
        address_type: "Home",
        is_default_address: false,
        country: "India",
      },
    });

    // Expose validation method to parent
    useImperativeHandle(ref, () => ({
      validateForm: async () => {
        // Auto-expand if not expanded and trigger validation
        if (!isExpanded) {
          setIsExpanded(true);
        }
        const isValid = await trigger();
        return isValid;
      },
      submitForm: handleSubmit(onSubmit),
    }));

    const [emailConsent, setEmailConsent] = useState(true);
    const [smsConsent, setSmsConsent] = useState(false);
    const isPrimaryAddress = watch("is_default_address");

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
      const payload = {
        name: `${data.firstName} ${data.lastName}`.trim(),
        phone: {
          mobile: data.phone,
          countryCode: "27",
        },
        email: data.email,
        address: data.address,
        area: data.area,
        city: data.city,
        state: data.state,
        area_code: data.area_code,
        address_type: data.address_type,
        is_default_address: data.is_default_address,
        country: data.country,
      };
      onAddAddress(removeNullValues(payload));
    };

    const toggleExpand = () => {
      setIsExpanded(!isExpanded);
    };

    return (
      <>
        {/* Welcome Banner */}
        {!isGuestUser && user ? (
          <div className="!bg-[#fff] px-6 my-6 flex items-center justify-center gap-2 rounded-lg h-[48px]">
            <SvgWrapper svgSrc="profile-user" />
            <p className=".body-2 text-black leading-[100%]">
              Welcome {user?.first_name || user?.name || "User"}
            </p>
          </div>
        ) : (
          <div className="!bg-[#fff] px-6 my-6 flex items-center justify-center gap-2 rounded-lg h-[48px]">
            <SvgWrapper svgSrc="profile-user" />
            <p className="body-2 text-black leading-[100%]">
              Already have an account? <a href="/login">Sign In</a>
            </p>
          </div>
        )}

        <div className={styles.inlineFormContainer}>
          {/* Header */}
          <div className={styles.formHeader}>
            <div className={styles.stepIndicator}>
              <span className={styles.stepNumber}>1</span>
              <p className={styles.stepTitle}>Delivery Details</p>
            </div>
            <div className="flex">
              <span className="!text-[#e01] text-[14px]">*</span>
              <span className={styles.requiredText}>Required</span>
            </div>
          </div>

          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            {/* Email Field */}
            <div className="flex flex-col gap-4">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Email for Order Tracking*"
                  className={`${commonInputFieldClassName} ${errors.email ? "border-[#d93131] border-2" : ""}`}
                  {...register("email", {
                    required: "This field is required.",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                {errors.email && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle
                        cx="10"
                        cy="10"
                        r="9"
                        stroke="#d93131"
                        strokeWidth="2"
                      />
                      <path
                        d="M13 7L7 13M7 7L13 13"
                        stroke="#d93131"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}
                {userAutofillData.email && !errors.email && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2">
                    <CheckIcon />
                  </span>
                )}
              </div>
              {errors.email && (
                <span className="text-xs text-[#d93131]">
                  {errors.email.message}
                </span>
              )}
            </div>

            {/* Email Consent */}
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="emailConsent"
                checked={emailConsent}
                onChange={(e) => setEmailConsent(e.target.checked)}
                className={styles.checkbox}
              />
              <label htmlFor="emailConsent" className={styles.checkboxLabel}>
                Sign up to receive emails (you can withdraw your consent at any
                time). Read our{" "}
                <span className={styles.link}>Privacy Policy</span> and{" "}
                <span className={styles.link}>Contact Us</span> for more
                details.
              </label>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4 tablet:grid-cols-1">
              <div className="flex items-center gap-2 w-full">
                <div className="flex flex-col gap-2 w-1/2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="First Name*"
                      className={`${commonInputFieldClassName} ${errors.firstName ? "border-[#d93131] border-2" : ""}`}
                      {...register("firstName", {
                        required: "First name is required.",
                        pattern: {
                          value: /^[A-Za-z\s]+$/,
                          message: "Only letters allowed",
                        },
                      })}
                    />
                    {errors.firstName && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <circle
                            cx="10"
                            cy="10"
                            r="9"
                            stroke="#d93131"
                            strokeWidth="2"
                          />
                          <path
                            d="M13 7L7 13M7 7L13 13"
                            stroke="#d93131"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )}
                  </div>
                  {errors.firstName && (
                    <span className="text-xs text-[#d93131]">
                      {errors.firstName.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2 w-1/2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Last Name*"
                      className={`${commonInputFieldClassName} ${errors.lastName ? "border-[#d93131] border-2" : ""}`}
                      {...register("lastName", {
                        required: "Last name is required.",
                        pattern: {
                          value: /^[A-Za-z\s]+$/,
                          message: "Only letters allowed",
                        },
                      })}
                    />
                    {errors.lastName && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <circle
                            cx="10"
                            cy="10"
                            r="9"
                            stroke="#d93131"
                            strokeWidth="2"
                          />
                          <path
                            d="M13 7L7 13M7 7L13 13"
                            stroke="#d93131"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )}
                  </div>
                  {errors.lastName && (
                    <span className="text-xs text-[#d93131]">
                      {errors.lastName.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Address Field */}
            <div className="flex flex-col gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Address*"
                  className={`${commonInputFieldClassName} ${errors.address ? "border-[#d93131] border-2" : ""}`}
                  {...register("address", {
                    required: "Address line 1 is required.",
                  })}
                />
                {errors.address && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle
                        cx="10"
                        cy="10"
                        r="9"
                        stroke="#d93131"
                        strokeWidth="2"
                      />
                      <path
                        d="M13 7L7 13M7 7L13 13"
                        stroke="#d93131"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}
              </div>
              {errors.address && (
                <span className="text-xs text-[#d93131]">
                  {errors.address.message}
                </span>
              )}
            </div>

            {/* Enter Address Manually Link */}
            {!isExpanded && (
              <button
                type="button"
                className={styles.expandButton}
                onClick={toggleExpand}
              >
                Enter Address Manually
              </button>
            )}

            {/* Expanded Fields */}
            {isExpanded && (
              <>
                {/* Apt/Suite Field */}
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Apt, Suite, Etc. (Optional)"
                    className={`${commonInputFieldClassName}`}
                    {...register("area")}
                  />
                </div>

                {/* City Field */}
                <div className="flex flex-col gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="City*"
                      className={`${commonInputFieldClassName} ${errors.city ? "border-[#d93131] border-2" : ""}`}
                      {...register("city", {
                        required: "City is required.",
                      })}
                    />
                    {errors.city && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <circle
                            cx="10"
                            cy="10"
                            r="9"
                            stroke="#d93131"
                            strokeWidth="2"
                          />
                          <path
                            d="M13 7L7 13M7 7L13 13"
                            stroke="#d93131"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )}
                  </div>
                  {errors.city && (
                    <span className="text-xs text-[#d93131]">
                      {errors.city.message}
                    </span>
                  )}
                </div>

                {/* State and Zip Code */}
                <div className="grid grid-cols-2 gap-4 tablet:grid-cols-1">
                  <div className="flex gap-4">
                    <div className="flex flex-col gap-2 w-full">
                      <select
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-black appearance-none bg-white cursor-pointer min-h-[52px] body-1 ${errors.state ? "border-[#d93131] border-2" : "border-[#d1d1d1]"}`}
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%234d4d4e' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "right 16px center",
                          paddingRight: "40px",
                          color: "#888888",
                        }}
                        {...register("state", {
                          required: "State is required.",
                        })}
                        onChange={(e) => {
                          e.target.style.color = e.target.value
                            ? "#000000"
                            : "#888888";
                        }}
                      >
                        <option value="" style={{ color: "#888888" }}>
                          State*
                        </option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Gujarat">Gujarat</option>
                      </select>
                      {errors.state && (
                        <span className="text-xs text-[#d93131]">
                          {errors.state.message}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 w-full">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Zip Code*"
                          className={`${commonInputFieldClassName} ${errors.area_code ? "border-[#d93131] border-2" : ""}`}
                          maxLength={6}
                          {...register("area_code", {
                            required: "Zip is required.",
                            pattern: {
                              value: /^[1-9][0-9]{5}$/,
                              message: "Invalid zip code",
                            },
                          })}
                        />
                        {errors.area_code && (
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 20 20"
                              fill="none"
                            >
                              <circle
                                cx="10"
                                cy="10"
                                r="9"
                                stroke="#d93131"
                                strokeWidth="2"
                              />
                              <path
                                d="M13 7L7 13M7 7L13 13"
                                stroke="#d93131"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>
                        )}
                      </div>
                      {errors.area_code && (
                        <span className="text-xs text-[#d93131]">
                          {errors.area_code.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Phone Field */}
                <div className="flex flex-col gap-2">
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="Phone*"
                      className={`${commonInputFieldClassName} ${errors.phone ? "border-[#d93131] border-2" : ""}`}
                      {...register("phone", {
                        required: "Enter a valid phone number.",
                        pattern: {
                          value: /^[6-9]\d{9}$/,
                          message: "Enter a valid phone number.",
                        },
                      })}
                    />
                    {errors.phone && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d93131]">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <circle
                            cx="10"
                            cy="10"
                            r="9"
                            stroke="#d93131"
                            strokeWidth="2"
                          />
                          <path
                            d="M13 7L7 13M7 7L13 13"
                            stroke="#d93131"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )}
                  </div>
                  {errors.phone && (
                    <span className="text-xs text-[#d93131]">
                      {errors.phone.message}
                    </span>
                  )}
                </div>

                {/* SMS Consent */}
                <div className={styles.checkboxGroup}>
                  <input
                    type="checkbox"
                    id="smsConsent"
                    checked={smsConsent}
                    onChange={(e) => setSmsConsent(e.target.checked)}
                    className={styles.checkbox}
                  />
                  <label htmlFor="smsConsent" className={styles.checkboxLabel}>
                    Sign up to receive text messages By checking this box, you
                    agree to receive recurring automated promotional and
                    personalized marketing text messages (e.g. cart reminders)
                    from Coach at the cell number used when signing up. Consent
                    is not a condition of any purchase. Reply HELP for help and
                    STOP to cancel. Msg frequency varies. Msg & data rates may
                    apply. View <span className={styles.link}>Terms</span> &{" "}
                    <span className={styles.link}>Privacy</span>.
                  </label>
                </div>

                {/* Primary Address */}
                {!isGuestUser && (
                  <div className={styles.checkboxGroup}>
                    <input
                      type="checkbox"
                      id="isPrimaryAddress"
                      className={styles.checkbox}
                      {...register("is_default_address")}
                    />
                    <label
                      htmlFor="isPrimaryAddress"
                      className={styles.checkboxLabel}
                    >
                      Make this my primary address
                    </label>
                  </div>
                )}
              </>
            )}
          </form>
        </div>
      </>
    );
  }
);

export default InlineAddressForm;
