import React, { useMemo } from "react";
import { getAddressStr } from "../../../helper/utils";
import { useSearchParams } from "react-router-dom";
import AddressSummary from "./single-address-summary";
import styles from "./single-address-header.less";

function SinglesAddressHeader({
  allAddresses,
  showPayment,
  showShipment,
  backToEdit,
  billingAddress,
  selectedAddressId,
}) {
  const [searchParams] = useSearchParams();
  const selectedAddId = selectedAddressId || searchParams.get("address_id");

  const selectedAddress = useMemo(() => {
    if (allAddresses?.length) {
      //Note : in case when user press back button it suddenly remove the address from screen so showing the default address.
      let item = allAddresses?.find((item) => item.id == selectedAddId);
      if (!item) {
        //At back it will select the primary address.
        item = allAddresses?.find((item) => item.is_default_address);
      }
      return {
        name: item?.name,
        addressStr: getAddressStr(item, false),
        address: item?.address,
        area: item?.area,
        city: item?.city,
        state: item?.state,
        country: item?.country,
        pincode: item?.area_code || item?.pincode,
        phone: item?.phone,
        email: item?.email,
        country_phone_code: item?.country_phone_code,
        fullItem: item,
      };
    }
  }, [allAddresses, selectedAddId]);

  const shouldShowDeliveryDetails = showPayment || showShipment;

  const shouldRenderHeader = shouldShowDeliveryDetails && !!selectedAddress;

  return (
    <>
      {shouldRenderHeader ? (
        <>
          <div className={styles.headerCard}>
            <div className={styles.headerSection}>
              <div className={styles.headerRow}>
                <div className={styles.headerStep}>
                  <div className={styles.headerStepNumber}>1</div>
                  <p className={styles.headerTitle}>Delivery Details</p>
                </div>
                <button
                  onClick={() => {
                    if (showPayment || showShipment) {
                      backToEdit();
                    }
                  }}
                  className={styles.changeAddressButton}
                >
                  CHANGE ADDRESS
                </button>
              </div>
            </div>

            <div className={styles.contentSection}>
              <div
                className={`${styles.addressSummaryBox} ${styles.addressBox}`}
              >
                <AddressSummary
                  heading="Delivery Address"
                  addressObject={selectedAddress}
                  showWhen={true}
                  headerActions={null}
                  styles={styles}
                />
              </div>

              {billingAddress && (
                <div
                  className={`${styles.addressSummaryBox} ${styles.addressBox}`}
                >
                  <AddressSummary
                    heading="Billing Address"
                    addressObject={billingAddress}
                    showWhen={true}
                    headerActions={null}
                    styles={styles}
                  />
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

export default SinglesAddressHeader;
