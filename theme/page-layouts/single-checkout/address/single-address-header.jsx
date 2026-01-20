import React, { useMemo } from "react";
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
  billingAddress,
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
          <div className="bg-white rounded-lg">
            {/* Header Section with its own padding */}
            <div className="p-[20px] border-b border-[#E1E1E1]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm leading-[normal]">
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
                  }}
                  className="h-[36px] px-6 bg-black text-white tablet:text-[14px] text-[11px] font-normal uppercase tracking-[1.25px] disabled:cursor-not-allowed hover:bg-gray-800 transition-colors rounded-[2px] whitespace-nowrap"
                >
                  CHANGE ADDRESS
                </button>
              </div>
            </div>

            {/* Content Section with its own padding */}
            <div className="p-[20px]">
              {/* Address Card - Matching AddressItem component design */}
              <div
                className="p-4 rounded-lg relative border border-[#F0F0F0]"
                style={{
                  boxShadow: "0px 0px 31px 0px rgba(216, 216, 216, 0.1)",
                }}
              >
                {/* DEFAULT Badge */}
                {selectedAddress?.fullItem?.is_default_address && (
                  <div className="inline-block bg-[#00A650] text-white px-2 py-1 text-[10px] font-[400] rounded mb-3 leading-[100%]">
                    PRIMARY
                  </div>
                )}

                {/* Delivery Address Section */}
                <div
                  className={
                    billingAddress ? "mb-6 pb-6 border-b border-[#E1E1E1]" : ""
                  }
                >
                  {/* Address Type - Bold and Uppercase */}
                  <div className="text-[14px] font-bold text-black uppercase mb-[10px]">
                    {billingAddress
                      ? "Delivery Address"
                      : selectedAddress?.fullItem?.address_type ||
                      "Delivery Address"}
                  </div>

                  <div className="space-y-[10px]">
                    {/* Delivery Name */}
                    {selectedAddress?.name && (
                      <p className="text-sm text-[#666] font-medium">
                        {selectedAddress.name}
                      </p>
                    )}

                    {/* Full Address - Following hierarchy: Street, Suburb, City, State, Postal Code, Country */}
                    <div className="text-[14px] text-[#575757] mb-1">
                      {selectedAddress?.address && (
                        <div>{selectedAddress.address}</div>
                      )}
                      {selectedAddress?.fullItem?.area && (
                        <div>{selectedAddress.fullItem.area}</div>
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
                      {selectedAddress?.country && (
                        <div>{selectedAddress.country}</div>
                      )}
                    </div>

                    {/* Email */}
                    {selectedAddress?.email && (
                      <div className="text-[14px] text-[#575757] mb-1">
                        {selectedAddress.email}
                      </div>
                    )}

                    {/* Phone */}
                    {selectedAddress?.phone && (
                      <div className="text-[14px] text-[#575757] mb-1">
                        {selectedAddress.fullItem?.country_phone_code || "27"}-
                        {selectedAddress.phone}
                      </div>
                    )}
                  </div>
                </div>

                {/* Billing Address Section - Show below delivery address */}
                {billingAddress && (
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="text-[14px] font-bold text-black uppercase">
                        Billing Address
                      </div>
                    </div>

                    <div className="space-y-[10px]">
                      {/* Billing Name */}
                      {billingAddress?.name && (
                        <p className="text-sm text-[#666] font-medium">
                          {billingAddress.name}
                        </p>
                      )}

                      {/* Billing Full Address - Following hierarchy: Street, Suburb, City, State, Postal Code, Country */}
                      <p className="text-sm text-[#666]">
                        {billingAddress?.address && (
                          <div>{billingAddress.address}</div>
                        )}
                        {billingAddress?.area && (
                          <div>{billingAddress.area}</div>
                        )}
                        {(billingAddress?.city ||
                          billingAddress?.state ||
                          billingAddress?.area_code) && (
                            <div>
                              {[
                                billingAddress?.city,
                                billingAddress?.state,
                                billingAddress?.area_code,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </div>
                          )}
                        {billingAddress?.country && (
                          <div>{billingAddress.country}</div>
                        )}
                      </p>

                      {/* Billing Email */}
                      {billingAddress?.email && (
                        <p className="text-sm text-[#666]">
                          {billingAddress.email}
                        </p>
                      )}

                      {/* Billing Phone */}
                      {billingAddress?.phone && (
                        <p className="text-sm text-[#666]">
                          {billingAddress.country_phone_code}-
                          {billingAddress.phone}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Edit Button for Delivery Address - Bottom Right */}
                {/* <div className="flex absolute right-4 bottom-4 gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (editAddress && selectedAddress?.fullItem) {
                        editAddress(selectedAddress.fullItem);
                      }
                    }}
                    className="w-[70px] py-[6px] bg-[#3333331F] text-[#333333] border-none rounded text-sm font-normal cursor-pointer hover:bg-[#3333331F] transition-colors"
                  >
                    Edit
                  </button>
                </div> */}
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
