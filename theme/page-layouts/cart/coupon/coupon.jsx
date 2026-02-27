import React, { useEffect, useState } from "react";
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
  onCouponListCloseModalClick = () => { },
  onCouponSuccessCloseModalClick = () => { },
  onApplyCouponClick = () => { },
  onRemoveCouponClick = () => { },
  handleRemoveQr = null,
  isCheckout = false,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const [lastSubmittedCoupon, setLastSubmittedCoupon] = useState("");

  const [isCouponLoading, setIsCouponLoading] = useState(false);
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;

  const handleRemoveCoupon = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (hasCancel) {
      onRemoveCouponClick(couponId);
      setLastSubmittedCoupon("");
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

  const couponInputValue = watch("couponInput", "");

  useEffect(() => {
    handleRemoveQr?.handleQr();
  }, [successCoupon?.is_applied]);

  function handleCouponCodeSubmit({ couponInput }) {
    const trimmedInput = couponInput.trim();

    if (isCouponLoading) {
      return;
    }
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
    if (trimmedInput.toLowerCase() === lastSubmittedCoupon.toLowerCase()) {
      setError("root", {
        type: "manual",
        message: "Coupon already applied",
      });
      return;
      
    }
    setLastSubmittedCoupon(trimmedInput);
    setIsCouponLoading(true);
    onApplyCouponClick(trimmedInput);
    setIsCouponLoading(false);
  }

  useEffect(() => {
    if (error) {
      setLastSubmittedCoupon("");
    }
  }, [error]);

  useEffect(() => {
    if (error && errors?.root?.type !== "manual") {
      setIsCouponLoading(false);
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
      <div className={`${styles.couponBoxContainer} ${isCheckout ? styles.checkoutVariant : styles.defaultVariant}`}>
        <div className={styles.couponHeader}>
          <p className={`${isCheckout ? styles.checkoutTitle : styles.couponTitle}`}>
            <SvgWrapper svgSrc="promo-icon" />
            {"Apply Coupons"}
          </p>
        </div>

        <form
          className={`${styles.couponInlineForm} ${isCheckout ? styles.checkoutGap : styles.defaultGap}`}
          onSubmit={handleSubmit(handleCouponCodeSubmit)}
        >
          <input
            type="text"
            placeholder="Enter Coupon Code"
            {...register("couponInput")}
            className={`${styles.couponInput} ${errors?.root ? styles.couponInputError : ""}`}
          />
          <button
            disabled={
              isCouponLoading
            }
            className={styles.applyButton}
            type="submit"
          >
            APPLY
          </button>
        </form>

        {errors?.root && (
          <div className={styles.inlineErrorText}>
            {translateDynamicLabel(errors?.root?.message, t)}
          </div>
        )}

        {hasCancel && couponValue > 0 && (
          <div className={`${styles.appliedCouponBox} ${isCheckout ? styles.appliedCouponCheckout : styles.appliedCouponDefault}`}>
            <div className={styles.appliedCouponContent}>
              <div className={styles.appliedCouponHeadingRow}>
                <span className={styles.appliedCouponCode}>{couponCode}</span>
                <span className={styles.appliedCouponLabel}>
                  {t("resource.common.applied_caps")}
                </span>
              </div>
              <div className={styles.appliedCouponSavings}>
                {t("resource.cart.you_have_saved")}{" "}
                <ForcedLtr
                  text={currencyFormat(
                    numberWithCommas(couponValue),
                    currencySymbol,
                    formatLocale(locale, countryCode, true),
                  )}
                />
              </div>
            </div>
            <button
              onClick={handleRemoveCoupon}
              className={styles.removeCouponBtn}
              aria-label={t("resource.cart.remove_coupon")}
              type="button"
            >
              <SvgWrapper svgSrc="close-x-tiny" />
            </button>
          </div>
        )}
      </div>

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
