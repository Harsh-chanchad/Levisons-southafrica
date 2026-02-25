import React from "react";
import defaultStyles from "./single-address-content.less";

function AddressSummary({
  heading,
  addressObject,
  showWhen = true,
  headerActions = null,
  className = "",
  styles = defaultStyles,
}) {
  return (
    <div className={className}>
      <div className={styles?.summaryContent}>
        {headerActions ? (
          <div className={styles?.summaryHeaderRow}>
            <div className={styles.summaryHeading}>{heading}</div>
            {headerActions}
          </div>
        ) : (
          <div className={styles?.summaryHeading}>{heading}</div>
        )}

        {showWhen && addressObject && (
          <div className={styles?.addressContent}>
            <p className={styles?.addressText}>
              {[
                addressObject?.address,
                addressObject?.area,
                addressObject?.city,
                addressObject?.state,
                addressObject?.area_code,
                addressObject?.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>

            {addressObject?.phone && (
              <p className={styles?.addressText}>
                {addressObject.country_phone_code} {addressObject.phone}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AddressSummary;
