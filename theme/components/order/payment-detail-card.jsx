import React from "react";
import styles from "./styles/payment-detail-card.less";
import { useGlobalTranslation } from "fdk-core/utils";
import { translateDynamicLabel } from "../../helper/utils";

function PaymentDetailCard({ paymentInfo, billingAddress, deliveryAddress }) {
  const { t } = useGlobalTranslation("translation");

  const isCodPayment = paymentInfo?.some(
    (payment) =>
      payment?.payment_mode?.toUpperCase() === "COD" ||
      payment?.mode?.toUpperCase() === "COD" ||
      payment?.mop?.toUpperCase() === "COD" ||
      payment?.display_name?.toUpperCase().includes("COD") ||
      payment?.display_name?.toUpperCase().includes("CASH ON DELIVERY")
  );

  const effectiveBillingAddress = isCodPayment
    ? deliveryAddress
    : billingAddress;

  const getOptionalFields = (item) => {
    if (!item) return "";
    return `${item?.sector ? `${item?.sector}, ` : ""}${item?.city || ""}${
      item?.pincode ? ` - ${item?.pincode}` : ""
    }`;
  };

  const formatAddress = (address, title) => {
    if (!address) return null;
    return (
      <div className={styles.addressColumn}>
        <div className={` ${styles.boldsm}`}>{title}</div>
        <div className={styles.addressDetails}>
          <div className={styles.addressLine}>{address?.name}</div>
          <div className={styles.addressLine}>{address?.address}</div>
          {(address?.area || address?.landmark) && (
            <div className={styles.addressLine}>
              {[address?.area, address?.landmark].filter(Boolean).join(", ")}
            </div>
          )}
          {getOptionalFields(address) && (
            <div className={styles.addressLine}>
              {getOptionalFields(address)}
            </div>
          )}
          {address?.state && (
            <div className={styles.addressLine}>{address?.state}</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`${styles.paymentMode}`}>
      <div className={`${styles.header}`}>{"Promos & Payment"}</div>
      <div className={styles.columnsContainer}>
        <div className={styles.paymentColumn}>
          {paymentInfo && Array.isArray(paymentInfo) && paymentInfo.length > 0
            ? paymentInfo.map((payment, index) => (
                <div key={index} className={`${styles.info}`}>
                  <div className={`${styles.wrapperflex}`}>
                    <span className={`${styles.desc}`}>
                      <span className={`${styles.boldsm}`}>
                        {"Payment Mode :"}
                      </span>{" "}
                      {translateDynamicLabel(payment?.display_name, t)}
                    </span>
                  </div>
                </div>
              ))
            : null}
        </div>
        {effectiveBillingAddress &&
          formatAddress(effectiveBillingAddress, "Bill To")}
        {deliveryAddress && formatAddress(deliveryAddress, "Ship To")}
      </div>
    </div>
  );
}

export default PaymentDetailCard;
