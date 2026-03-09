import React from "react";
import styles from "./single-shipment-content.less";
import { FDKLink } from "fdk-core/components";

function SingleShipmentContent({
  getTotalValue,
  proceedToPay,
  goToPaymentStepAndLoadOptions,
  isPaymentLoading = false,
  showPayment = false,
  selectedAddressId,
  showAddressHeader,
  hasShippingError = false,
  isShippingApplied = false,
}) {
  const isButtonDisabled =
    isPaymentLoading || hasShippingError || !isShippingApplied;
  return (
    <div className={styles.parent}>
      {!showPayment && showAddressHeader && (
        <div className={styles.proceedBtnWrapper}>
          <button
            className={`${styles.proceedBtn} ${styles.bodyText}`}
            onClick={async () => {
              if (selectedAddressId && !hasShippingError) {
                if (getTotalValue?.() === 0) {
                  proceedToPay("PP", {});
                } else {
                  goToPaymentStepAndLoadOptions();
                }
              }
            }}
            disabled={isButtonDisabled}
          >
            {getTotalValue?.() === 0 ? "PLACE ORDER" : "CONTINUE TO PAYMENT"}
          </button>
          <p className={styles.termsText}>
            By clicking continue to payment, you are agreeing to our{" "}
            <FDKLink
              to="/sections/terms-of-service"
              className={styles.termsLink}
            >
              Terms of Use
            </FDKLink>{" "}
            and{" "}
            <FDKLink to="/sections/privacy-policy" className={styles.termsLink}>
              Privacy Policy
            </FDKLink>
            .
          </p>
        </div>
      )}
    </div>
  );
}

export default SingleShipmentContent;
