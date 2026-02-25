import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGlobalTranslation } from "fdk-core/utils";
import styles from "./sticky-pay-now.less";

const StickyPayNow = ({
  disabled = false,
  value = "",
  proceedToPay = () => { },
  btnTitle,
  customClassName,
  enableLinkPaymentOption = false,
  isJuspay = false,
  isPaymentLoading = false,
  loader,
}) => {
  const { t } = useGlobalTranslation("translation");
  return (
    <AnimatePresence mode="wait">
      <motion.div
        className={`${styles.stickyBtnContainer} ${customClassName}`}
        key="pay-now-container"
      >
        <div className={`${styles.stickyBtnContainer1}`}>
          {!enableLinkPaymentOption && (
            <div className={styles.priceContainerMobile}>
              <div className={styles.totalPrice}>{value}</div>
            </div>
          )}
          {!isJuspay ? (
            <button
              className={`${styles.cartCheckoutBtn} ${styles.checkoutButton}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                proceedToPay();
              }}
              disabled={isPaymentLoading}
            >
              {!isPaymentLoading ? (
                <>{btnTitle || t("resource.cart.pay_now")}</>
              ) : (
                loader
              )}
            </button>
          ) : (
            <button
              type="submit"
              id="common_pay_btn"
              className={`${styles.cartCheckoutBtn} ${styles.checkoutButton}`}
              disabled={disabled || isPaymentLoading}
            >
              {!isPaymentLoading ? (
                <>{t("resource.common.pay_caps")}</>
              ) : (
                loader
              )}
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
export default StickyPayNow;
