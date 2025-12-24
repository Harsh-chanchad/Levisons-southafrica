import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  currencyFormat,
  formatLocale,
  numberWithCommas,
  translateDynamicLabel,
} from "../../../helper/utils";
import styles from "./coupon.less";
import { useGlobalStore, useFPI, useGlobalTranslation } from "fdk-core/utils";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import Modal from "../../../components/core/modal/modal";
import ForcedLtr from "../../../components/forced-ltr/forced-ltr";

function Coupon({
  title,
  subtitle,
  couponId = "",
  couponCode = "",
  couponValue = 0,
  hasCancel = false,
  currencySymbol = "₹",
  error = null,
  successCoupon = {},
  couponSuccessGif = "",
  isCouponListModalOpen = false,
  isCouponSuccessModalOpen = false,
  availableCouponList = [],
  onCouponBoxClick = () => { },
  onCouponListCloseModalClick = () => { },
  onCouponSuccessCloseModalClick = () => { },
  onApplyCouponClick = () => { },
  onRemoveCouponClick = () => { },
  handleRemoveQr = null,
  currentStepIdx,
  setShowPayment = () => { },
  getTotalValue = () => { },
  isCheckout = false, // New prop to identify checkout context
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const [lastSubmittedCoupon, setLastSubmittedCoupon] = useState("");

  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const couponTitleText = useMemo(() => {
    if (hasCancel) {
      return `${couponCode} ${t("resource.common.applied_caps")}`;
    }
    return t("resource.cart.apply_coupons");
  }, [hasCancel, couponCode]);

  const handleRemoveCoupon = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (hasCancel) {
      onRemoveCouponClick(couponId);
    }
  };

  const {
    handleSubmit,
    register,
    formState: { errors },
    setError,
    clearErrors,
    watch,
    reset,
  } = useForm({
    defaultValues: {
      couponInput: "",
    },
  });

  useEffect(() => {
    handleRemoveQr?.handleQr();
  }, [successCoupon?.is_applied]);

  function handleCouponCodeSubmit({ couponInput }) {
    const trimmedInput = couponInput.trim();

    if (errors?.root && lastSubmittedCoupon === trimmedInput) {
      return;
    }

    setLastSubmittedCoupon(trimmedInput);
    onApplyCouponClick(couponInput);
  }

  useEffect(() => {
    if (!error) {
      setLastSubmittedCoupon("");
    }
  }, [error]);

  useEffect(() => {
    if (error) {
      setError("root", error);
    } else {
      clearErrors("root");
    }
  }, [error]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "couponInput" && errors?.root) {
        console.log("clear");
        clearErrors("root");
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, errors?.root, clearErrors]);

  return (
    <>
      <div className={styles.couponBoxContainer}>
        {/* Title with Arrow */}
        <div
          className={`flex items-center justify-between ${isCheckout ? "mb-4" : "mb-[36px]"}`}
        >
          <p
            className={`${isCheckout ? "text-[18px] font-bold" : "text-[16px] font-bold"} text-black flex items-center gap-2`}
          >
            {isCheckout && (
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17.5 5H2.5C1.67157 5 1 5.67157 1 6.5V13.5C1 14.3284 1.67157 15 2.5 15H17.5C18.3284 15 19 14.3284 19 13.5V6.5C19 5.67157 18.3284 5 17.5 5Z"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M1 8.5H19"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="5" cy="11.5" r="0.75" fill="black" />
                <circle cx="7.5" cy="11.5" r="0.75" fill="black" />
              </svg>
            )}
            {isCheckout ? "Apply Promo" : "Apply Promos & Rewards"}
          </p>
          {!isCheckout && (
            <button
              className="w-6 h-6 flex items-center justify-center"
              onClick={onCouponBoxClick}
              aria-label="View all coupons"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 18L15 12L9 6"
                  stroke="black"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
          {isCheckout && (
            <button
              className="w-6 h-6 flex items-center justify-center"
              onClick={() => {
                /* Toggle collapse */
              }}
              aria-label="Toggle promo section"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M18 15L12 9L6 15"
                  stroke="black"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>

        {/* Inline Input Field */}
        <form
          className={`flex ${isCheckout ? "gap-2" : "gap-[13px]"} items-center`}
          onSubmit={handleSubmit(handleCouponCodeSubmit)}
        >
          <input
            type="text"
            placeholder="Enter Promo Code"
            {...register("couponInput")}
            className={`${isCheckout ? "h-[48px]" : "h-[40px]"} px-4 border w-full ${errors?.root ? "border-red-500" : "border-[#D8D8D8]"
              } bg-white ${isCheckout ? "text-[14px]" : "text-[15px]"} font-normal text-black placeholder:text-[#999999] focus:outline-none focus:ring-1 focus:ring-black ${isCheckout ? "rounded" : "rounded-[2px]"}`}
          />
          <button
            disabled={
              !watch("couponInput") ||
              (errors?.root && lastSubmittedCoupon === watch("couponInput"))
            }
            className={`${isCheckout ? "h-[48px] px-6" : "h-[40px] px-8"} bg-black text-white text-[14px] font-normal uppercase tracking-[1.25px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors ${isCheckout ? "rounded" : "rounded-[2px]"}`}
            type="submit"
          >
            APPLY
          </button>
        </form>

        {/* Error Message */}
        {errors?.root && (
          <div className="mt-3 text-[13px] text-red-600">
            {successCoupon?.message
              ? successCoupon?.message
              : translateDynamicLabel(errors?.root?.message, t)}
          </div>
        )}

        {/* Applied Coupon Display */}
        {hasCancel && couponValue > 0 && (
          <div className="mt-4 flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-md">
            <div>
              <div className="text-[14px] font-semibold text-black">
                {couponCode} {t("resource.common.applied_caps")}
              </div>
              <div className="text-[12px] text-gray-600 mt-1">
                {t("resource.cart.you_have_saved")}{" "}
                <ForcedLtr
                  text={currencyFormat(
                    numberWithCommas(couponValue),
                    currencySymbol,
                    formatLocale(locale, countryCode, true)
                  )}
                />
              </div>
            </div>
            <button
              onClick={handleRemoveCoupon}
              className="text-red-600 hover:text-red-800"
              aria-label={t("resource.cart.remove_coupon")}
            >
              <SvgWrapper svgSrc="cross-bold" />
            </button>
          </div>
        )}
      </div>

      {/* Keep Success Modal */}
      <CouponSuccessModal
        isOpen={isCouponSuccessModalOpen}
        coupon={successCoupon}
        currencySymbol={currencySymbol}
        couponSuccessGif={couponSuccessGif}
        closeDialog={onCouponSuccessCloseModalClick}
      />
    </>
  );
}

function CouponItem({
  coupon_code: couponCode,
  title,
  message,
  expires_on: expiresOn,
  is_applicable: isApplicable,
  applyCoupon,
}) {
  const { t } = useGlobalTranslation("translation");
  return (
    <div
      className={`${styles.couponItem} ${!isApplicable ? styles.opacity02 : ""
        }`}
    >
      <div>
        <div className={styles.couponCode}>{couponCode}</div>
        <div className={styles.couponTitle}>{title}</div>
        <div className={styles.couponMessage}>{message}</div>
        <div className={styles.couponExpire}>{expiresOn}</div>
      </div>
      {isApplicable && (
        <button
          className={styles.couponApplyBtn}
          onClick={() => {
            applyCoupon(couponCode);
          }}
        >
          {t("resource.facets.apply_caps")}
        </button>
      )}
    </div>
  );
}

function CouponSuccessModal({
  isOpen = false,
  coupon = {},
  currencySymbol = "₹",
  couponSuccessGif = "",
  closeDialog = () => { },
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  return (
    <Modal
      hideHeader={true}
      isOpen={isOpen}
      closeDialog={closeDialog}
      modalType="center-modal"
      containerClassName={styles.couponSuccessModalContainer}
    >
      <div className={styles.couponSuccessModalContent}>
        <img
          className={styles.couponSuccessGif}
          src={couponSuccessGif}
          alt={t("resource.cart.coupon_success")}
        />
        <div className={styles.couponSuccessIcon}>
          <span>
            <SvgWrapper svgSrc="coupon-success" />
          </span>
        </div>
        {coupon?.code && coupon?.is_applied && (
          <div className={styles.modalBody}>
            <div>
              <div className={styles.couponHeading}>
                '{coupon?.code}' {t("resource.common.applied")}
              </div>
              <div className={styles.couponValue}>
                {currencyFormat(
                  numberWithCommas(coupon.value),
                  currencySymbol,
                  formatLocale(locale, countryCode, true)
                )}
              </div>
              <div className={styles.couponValueSubheading}>
                {t("resource.cart.savings_with_this_coupon")}
              </div>
            </div>
            <button className={styles.bodyFooterBtn} onClick={closeDialog}>
              {t("resource.cart.wohooo")}!!
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function NoCouponsAvailable() {
  const { t } = useGlobalTranslation("translation");
  return (
    <div className={styles.noCouponsAvailable}>
      <div className={styles.iconContainer}>
        <SvgWrapper svgSrc="NoCoupons" />
      </div>
      <div className={styles.textContainer}>
        <h3 className={styles.fontHeader}>
          {t("resource.cart.no_coupons_available")}
        </h3>
        <p className={styles.fontBody}>
          {t("resource.cart.coupon_code_prompt")}
        </p>
      </div>
    </div>
  );
}

export default Coupon;
