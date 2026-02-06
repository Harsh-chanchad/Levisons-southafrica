import React from "react";
import styles from "./styles/shipment-address.less";
import { useGlobalTranslation } from "fdk-core/utils";

function ShipmentAddress({ address, shipmentMethod }) {
  const { t } = useGlobalTranslation("translation");
  const getOptionalFields = (item) => {
    return `${item?.sector ? `${item?.sector}, ` : ""}${item?.city}, ${
      item?.pincode ? `- ${item?.pincode}` : ""
    }`;
  };
  
  return (
    <div className={`${styles.address} ${styles.lightsm}`}>
      <div className={`${styles.title} ${styles.boldmd}`}>{"Shipping"}</div>
      <div className={styles.addressContainer}>
        <div className={styles.addressDetails}>
          <div className={`${styles.subtitle} ${styles.boldsm}`}>
            {"Ship To"}
          </div>
          <div className={`${styles.lightsm}`}>{address?.name}</div>
          <div className={`${styles.lightsm}`}>{address?.address}</div>
          <div className={`${styles.lightsm}`}>
            {address?.area}, {address?.landmark}
          </div>
          <div className={`${styles.lightsm}`}>
            {getOptionalFields(address)}
          </div>
        </div>
        <div className={styles.contactDetails}>
          <div className={`${styles.subtitle} ${styles.boldsm}`}>
            {"Contact Details"}
          </div>
          <div className={`${styles.lightsm}`}>{address?.email}</div>
          <div className={`${styles.lightsm}`}>
            {address?.country_phone_code} {address?.phone}
          </div>
        </div>

        <div className={styles.shippingSpeedDetails}>
          <div className={`${styles.subtitle} ${styles.boldsm}`}>
            {"Shipping Speed"}
          </div>
          <div className={styles.lightsm}>{shipmentMethod}</div>
        </div>
      </div>
    </div>
  );
}

export default ShipmentAddress;
