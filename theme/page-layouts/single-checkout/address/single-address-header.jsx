import React, { useMemo } from "react";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import styles from "./single-address-header.less";
import { getAddressStr } from "../../../helper/utils";
import { useSearchParams } from "react-router-dom";
import { useGlobalTranslation } from "fdk-core/utils";

function SinglesAddressHeader({
  allAddresses,
  showAddNewAddressModal,
  showPayment,
  showShipment,
  backToEdit,
  editAddress,
}) {
  const { t } = useGlobalTranslation("translation");
  const [searchParams] = useSearchParams();
  const selectedAddId = searchParams.get("address_id");

  const selectedAddress = useMemo(() => {
    if (allAddresses?.length) {
      const item = allAddresses?.find((item) => item.id == selectedAddId);
      return {
        name: item?.name,
        addressStr: getAddressStr(item, false),
        address: item?.address,
        city: item?.city,
        state: item?.state,
        country: item?.country,
        pincode: item?.area_code || item?.pincode,
        phone: item?.phone,
        email: item?.email,
        fullItem: item,
      };
    }
  }, [allAddresses, selectedAddId]);

  // Show the collapsed delivery details summary ONLY after user proceeds to payment/shipment step
  const shouldShowDeliveryDetails =
    selectedAddId && selectedAddress?.fullItem && (showPayment || showShipment);

  return (
    <>
      {shouldShowDeliveryDetails ? (
        <>
          {/* New Figma Design - Delivery Details */}
          <div className="bg-white rounded-lg px-3 pt-3 pb-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm leading-[normal] pt-1">
                  1
                </div>
                <p className="product-heading-2 text-[#000]">
                  Delivery Details
                </p>
              </div>
              <button
                onClick={() => {
                  // If we're on payment/shipment step, go back to address selection
                  if (showPayment || showShipment) {
                    backToEdit();
                  }
                  // Trigger edit for the selected address
                  if (editAddress && selectedAddress?.fullItem) {
                    editAddress(selectedAddress.fullItem);
                  }
                }}
                className="text-[#000] text-base font-normal underline hover:no-underline transition-all"
              >
                Edit
              </button>
            </div>

            {/* Address Details */}
            <div className="text-[#000]">
              {/* Name */}
              <div className="body-1">{selectedAddress?.name}</div>

              {/* Full Address */}
              <div className="body-1">
                {selectedAddress?.address && (
                  <div>{selectedAddress.address}</div>
                )}
                {(selectedAddress?.city ||
                  selectedAddress?.state ||
                  selectedAddress?.pincode) && (
                  <div>
                    {[
                      selectedAddress?.city,
                      selectedAddress?.state,
                      selectedAddress?.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
              </div>

              {/* Phone */}
              {selectedAddress?.phone && (
                <div className="body-1">{selectedAddress.phone}</div>
              )}

              {/* Email */}
              {selectedAddress?.email && (
                <div className="body-1">{selectedAddress.email}</div>
              )}

              {/* Delivery Method - You can customize this based on your data */}
              <div className="body-1 mt-4">
                STANDARD - Within 3-5 Business Days - FREE
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* <div
            className={`${styles.addressHeaderContainer} ${styles.addressHeaderContainer__mobile}`}
            onClick={showAddNewAddressModal}
          >
            <div className={styles.buttonWrapper}>
              <button className={`${styles.commonBtn} ${styles.addBtn}`}>
                <SvgWrapper svgSrc="addAddress" />{" "}
                <span>{t("resource.common.address.add_new_address")}</span>
              </button>
            </div>
          </div> 
          <div
            className={`${styles.addressHeaderContainer} ${styles.addressHeaderContainer__desktop}`}
          >
            <div className={styles.wrapper}>
              <SvgWrapper svgSrc="one-number"></SvgWrapper>
              <div className={styles.headerWrapper}>
                <div className={styles.addressHeading}>
                  {t("resource.checkout.delivery_address")}
                </div>
                <div className={styles.addressString}>
                  {t("resource.checkout.select_delivery_address")}
                </div>
              </div>
            </div>
            <div className={styles.buttonWrapper}>
              <button
                className={`${styles.commonBtn} ${styles.addBtn}`}
                onClick={showAddNewAddressModal}
              >
                <SvgWrapper svgSrc="addAddress" />{" "}
                <span>{t("resource.common.address.add_new_address")}</span>
              </button>
            </div> 
          </div> */}
        </>
      )}
    </>
  );
}

export default SinglesAddressHeader;

// className=("[a-z-]+")
// className={styles[$1]}
