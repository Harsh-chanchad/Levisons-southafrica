import React from "react";
import styles from "./checkout-payment-skeleton.less";
import { Skeleton } from "../../../components/core/skeletons";

function CheckoutPaymentSkeleton(paymentOptions = 0) {
  const optionWidths = Array.from(
    { length: paymentOptions > 0 ? paymentOptions : 4 },
    () => `${30 + Math.floor(Math.random() * 11)}%`,
  );
  return (
    <div className={styles.paymentSkeleton}>
      {optionWidths.map((width, index) => (
        <div className={styles.optionCard} key={index}>
          <div className={styles.optionHeader}>
            <Skeleton type="circle" width={24} height={24} />
            <Skeleton type="text" width={width} height={18} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default CheckoutPaymentSkeleton;
