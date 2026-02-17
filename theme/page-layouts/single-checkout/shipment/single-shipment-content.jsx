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
  console.log("isssssssssss", isShippingLoading);
  return (
    <>
      <div className={styles.parent}>
        {/* Only show button when NOT on payment step (when form is visible) */}
        {!showPayment && showAddressHeader && (
          <div className={styles.proceedBtnWrapper}>
            <button
              className={`${styles.proceedBtn} body-1 font-medium !bg-brand-color hover:opacity-90`}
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
              disabled={
                isPaymentLoading || hasShippingError || isShippingLoading
              }
            >
              {getTotalValue?.() === 0
                ? "PLACE ORDER"
                : "CONTINUE TO PAYMENT >>"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default SingleShipmentContent;
