import React from "react";
import styles from "./single-shipment-content.less";

function SingleShipmentContent({
  showPaymentOptions,
  getTotalValue,
  proceedToPay,
  redirectPaymentOptions,
  isPaymentLoading = false,
  showPayment = false,
  selectedAddressId,
  hasShippingError = false,
  isShippingLoading = false,
  showAddressHeader,
}) {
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
                  redirectPaymentOptions();
                  showPaymentOptions();
                }
              }
            }}
            disabled={isPaymentLoading || hasShippingError || isShippingLoading}
          >
            {getTotalValue?.() === 0 ? "PLACE ORDER" : "CONTINUE TO PAYMENT"}
          </button>
        </div>
      )}
    </div>
  );
}

export default SingleShipmentContent;
