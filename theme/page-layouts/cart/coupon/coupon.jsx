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

    // Validate empty input
    if (!trimmedInput) {
      setError("root", {
        type: "manual",
        message: "Please enter a coupon code",
      });
      return;
    }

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
    // Only sync API errors if there's actual API error and it's not a manual validation error
    if (error && errors?.root?.type !== "manual") {
      setError("root", error);
    } else if (!error && errors?.root?.type !== "manual") {
      clearErrors("root");
    }
  }, [error]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "couponInput" && errors?.root) {
        clearErrors("root");
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, errors?.root, clearErrors]);

  return (
    <>
      <div
        className={`${styles.couponBoxContainer} ${isCheckout ? "tablet:!p-6 bg-[#fff] rounded-lg !p-3" : "bg-[#f7f7f7] px-3 py-6"}`}
      >
        {/* Title with Arrow */}
        <div className={`flex items-center justify-between mb-4`}>
          <p
            className={`${isCheckout ? "product-heading-2" : "text-[16px] font-bold"} text-black flex items-center gap-2`}
          >
            <SvgWrapper svgSrc="promo-icon" />
            {"Apply Coupons"}
          </p>
          {/* {!isCheckout && (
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
          )} */}
        </div>

        {/* Inline Input Field */}
        <form
          className={`flex ${isCheckout ? "gap-2" : "gap-[13px]"} items-center`}
          onSubmit={handleSubmit(handleCouponCodeSubmit)}
        >
          <input
            type="text"
            placeholder="Enter Coupon Code"
            {...register("couponInput")}
            className={`h-[40px] px-4 border w-full ${
              errors?.root ? "border-red-500" : "border-[#D8D8D8]"
            } bg-white text-[15px] font-normal text-black placeholder:text-[#999999] focus:outline-none focus:ring-1 focus:ring-black rounded-[2px]`}
          />
          <button
            disabled={
              errors?.root && lastSubmittedCoupon === watch("couponInput")
            }
            className={`px-4 h-[40px] bg-[#000001] text-white text-[12px] font-normal uppercase tracking-[1.25px] disabled:cursor-not-allowed hover:bg-gray-800 transition-colors rounded-[2px]`}
            type="submit"
          >
            APPLY
          </button>
        </form>

        {/* Error Message */}
        {errors?.root && (
          <div className="mt-3 text-[13px] text-red-600">
            {/* {successCoupon?.message
              ? successCoupon?.message
              : translateDynamicLabel(errors?.root?.message, t)} */}
            {translateDynamicLabel(errors?.root?.message, t)}
          </div>
        )}

        {/* Applied Coupon Display */}
        {hasCancel && couponValue > 0 && (
          <div
            className={`mt-4 ${isCheckout ? "p-4" : "p-3"} bg-green-50 border border-green-200 rounded-md ${isCheckout ? "rounded" : "rounded-[2px]"} relative`}
          >
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-[14px] font-bold text-black uppercase tracking-wide">
                  {couponCode}
                </span>
                <span className="text-[14px] font-bold text-black">
                  {t("resource.common.applied_caps")}
                </span>
              </div>
              <div className="text-[14px] font-normal text-black">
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
              className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity ml-2 absolute top-2 right-2"
              aria-label={t("resource.cart.remove_coupon")}
            >
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1 1L7 7M1 7L7 1"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Coupon List Modal */}
      <Modal
        isOpen={isCouponListModalOpen}
        closeDialog={(e) => {
          onCouponListCloseModalClick(e);
          reset();
        }}
        modalType="right-modal"
        headerClassName={styles.modalHeader}
        title={t("resource.cart.apply_coupon")}
        titleClassName={styles.modalTitle}
      >
        <div className={styles.modalContent}>
          <div className={styles.modalBody}>
            {errors?.root && (
              <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded">
                <SvgWrapper
                  svgSrc="error-info-icon"
                  className="w-4 h-4 flex-shrink-0"
                />
                <div className="text-[13px] text-red-600">
                  {translateDynamicLabel(errors?.root?.message, t)}
                </div>
              </div>
            )}
            <form
              className={styles.couponInputBox}
              onSubmit={handleSubmit(handleCouponCodeSubmit)}
            >
              <input
                type="text"
                placeholder={t("resource.cart.enter_coupon_code")}
                {...register("couponInput")}
              />
              <button
                disabled={!watch("couponInput")}
                className={styles.checkBtn}
                type="submit"
              >
                {t("resource.facets.apply_caps")}
              </button>
            </form>
            {availableCouponList?.length > 0 ? (
              <div>
                <div className={styles.couponListTitle}>
                  {t("resource.cart.select_applicable_coupons")}
                </div>
                <div className={styles.couponList}>
                  {availableCouponList?.map((coupon) => (
                    <CouponItem
                      {...coupon}
                      applyCoupon={onApplyCouponClick}
                      key={coupon?.coupon_code}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <NoCouponsAvailable />
            )}
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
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
