import React from "react";
import AddressItem from "../../../components/address-item-checkout/address-item-checkout";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import styles from "./single-address-content.less";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";
import { Skeleton } from "../../../components/core/skeletons";
import { useLocation, useSearchParams } from "react-router-dom";
// import Skeleton from "../../../components/core/skeletons/skeleton";

function AddressRight({
  selectedAddressId,
  addressItem,
  editAddress,
  removeAddress,
}) {
  const { t } = useGlobalTranslation("translation");
  return (
    <>
      {selectedAddressId == addressItem?.id && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              editAddress(addressItem);
            }}
            className="w-[70px] py-[6px] bg-[#3333331F] text-[#333333] border-none rounded text-sm font-normal cursor-pointer hover:bg-[#3333331F] transition-colors"
          >
            Edit
          </button>
          {/* Only show Remove button for non-default addresses */}
          {!addressItem?.is_default_address && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeAddress();
              }}
              className="w-[70px] py-[6px] bg-[#FFE4E1] text-[#EE0011] border-none rounded text-sm font-normal cursor-pointer hover:bg-[#FFE4E1] transition-colors"
            >
              {t("resource.facets.remove")}
            </button>
          )}
        </>
      )}
    </>
  );
}

function DeliverBtn({
  selectedAddressId,
  id,
  selectAddress,
  getTotalValue,
  showPaymentOptions,
}) {
  const { t } = useGlobalTranslation("translation");
  return (
    <>
      {selectedAddressId === id && (
        <div className={styles.actionContainer}>
          <button
            // className={styles.deliverToThis}
            className="cursor-pointer text-[14px] rounded-[2px] !bg-[#8A0303] text-[#FFFFFE] border-0 uppercase leading-[140%] flex justify-center items-center tracking-[1.25px] h-[48px] w-[312px] md:w-[312px] w-full disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => {
              if (getTotalValue?.() === 0) {
                showPaymentOptions();
              }
              selectAddress();
            }}
          >
            {t("resource.checkout.deliver_to_this_address")}
          </button>
        </div>
      )}
    </>
  );
}

function InvalidAddress({ errorMessage }) {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  return (
    <div className={styles.invalidAddError}>
      <div className={styles.invalidAddErrorLeft}>
        <SvgWrapper className={styles.warningIcon} svgSrc={"warning-address"} />

        <div className={styles.invalidAddErrorData}>
          <div className={styles.invalidAddErrorMsg}>{errorMessage}</div>
          {/* NOTE: Removing for now as it is static and often misleading */}
          {/* <div className={styles.invalidAddErrorSuggestion}>
            Please add more items to your cart to meet the minimum order value
          </div> */}
        </div>
      </div>
      <button
        className={styles.invalidEditCart}
        onClick={() => {
          navigate("/cart/bag");
        }}
      >
        {t("resource.checkout.edit_cart")}
      </button>
    </div>
  );
}

function SingleAddressContent({
  allAddresses = [],
  addressLoading = false,
  editAddress,
  removeAddress,
  setAddressAsDefault,
  addressLoader,
  selectAddress,
  invalidAddressError,
  selectedAddressId,
  setSelectedAddressId,
  getOtherAddress,
  getDefaultAddress,
  loader,
  isApiLoading,
  showPaymentOptions,
  getTotalValue,
  showAddNewAddressModal,
  billingAddress,
}) {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  function selectAdd(id) {
    // Wrote custom logic to update the selected address id from the url params
    setSelectedAddressId(id);

    // Update URL parameter to reflect selected address
    const searchParameter = new URLSearchParams(searchParams);
    if (searchParameter.has("address_id")) {
      searchParameter.set("address_id", id);
    } else {
      searchParameter.append("address_id", id);
    }
    const updatedSearch = searchParameter.toString();
    navigate(`${location.pathname}?${updatedSearch}`);
  }
  return (
    <>
      {allAddresses &&
      allAddresses.length &&
      !(addressLoader || addressLoading || isApiLoading) ? (
        <div
          className={`${styles.addressContentConitainer} bg-white rounded-lg`}
        >
          {getDefaultAddress.length > 0 ? (
            <div className={styles.address}>
              {/* <div className={styles.heading}>
                {t("resource.common.address.default_address")}
              </div> */}
              {/* Header Section with its own padding */}
              <div className="tablet:p-[20px] p-4 border-b border-[#E1E1E1]">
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
                    onClick={showAddNewAddressModal}
                    className="h-[36px] tablet:px-6 px-4 font-medium bg-brand-color hover:opacity-90 text-white tablet:text-[14px] text-[11px] font-normal uppercase tracking-[1.25px] disabled:cursor-not-allowed transition-colors rounded-[2px] whitespace-nowrap"
                  >
                    + ADD NEW ADDRESS
                  </button>
                </div>
              </div>

              {/* Content Section with its own padding */}
              <div className="tablet:p-[20px] p-4 tablet:pb-0 pb-0">
                {getDefaultAddress.map((item, index) => {
                  return (
                    <AddressItem
                      containerClassName={styles.customAddressItem}
                      key={`${item?.id}_#${index}`}
                      addressItem={item}
                      onAddressSelect={selectAdd}
                      showAddressSelectionCheckbox={false}
                      selectedAddressId={selectedAddressId}
                      onSetAsDefault={setAddressAsDefault}
                      billingAddress={billingAddress}
                      editBillingAddress={editAddress}
                      headerRightSlot={
                        <AddressRight
                          selectedAddressId={selectedAddressId}
                          addressItem={item}
                          editAddress={editAddress}
                          removeAddress={removeAddress}
                        />
                      }
                      belowAddressSlot={
                        <>
                          {invalidAddressError?.id === item?.id &&
                            selectedAddressId === item?.id && (
                              <InvalidAddress
                                errorMessage={invalidAddressError.message}
                              />
                            )}
                          {/* <DeliverBtn
                          selectedAddressId={selectedAddressId}
                          id={item?.id}
                          selectAddress={selectAddress}
                          getTotalValue={getTotalValue}
                          showPaymentOptions={showPaymentOptions}
                        /> */}
                        </>
                      }
                    ></AddressItem>
                  );
                })}
              </div>
            </div>
          ) : null}

          {getOtherAddress.length > 0 ? (
            <div className={styles.address}>
              {/* Other Address Heading with padding */}
              <div className="px-8 pt-[24px]">
                <div className={styles.heading}>
                  {t("resource.common.address.other_address")}
                </div>
              </div>

              {/* Other Address Content with padding */}
              <div className="tablet:p-[20px] p-4 tablet:pt-0 pt-0 flex flex-col gap-3">
                {getOtherAddress.map((item, index) => {
                  return (
                    <AddressItem
                      containerClassName={styles.customAddressItem}
                      key={`${item?.id}_#${index}`}
                      addressItem={item}
                      onAddressSelect={selectAdd}
                      showAddressSelectionCheckbox={false}
                      selectedAddressId={selectedAddressId}
                      onSetAsDefault={setAddressAsDefault}
                      headerRightSlot={
                        <AddressRight
                          selectedAddressId={selectedAddressId}
                          addressItem={item}
                          editAddress={editAddress}
                          removeAddress={removeAddress}
                        />
                      }
                      belowAddressSlot={
                        <>
                          {invalidAddressError?.id === item?.id &&
                            selectedAddressId === item?.id && (
                              <InvalidAddress
                                errorMessage={invalidAddressError.message}
                              />
                            )}
                          {/* <DeliverBtn
                          selectedAddressId={selectedAddressId}
                          id={item?.id}
                          selectAddress={selectAddress}
                          getTotalValue={getTotalValue}
                          showPaymentOptions={showPaymentOptions}
                        /> */}
                        </>
                      }
                    ></AddressItem>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          {
            addressLoading || addressLoader || isApiLoading ? (
              <div className={styles.addressContentConitainer}>
                <div className={styles.shimmer}>
                  <Skeleton
                    className={styles.defaultAddressLabel}
                    width={93}
                    height={17}
                  />
                  <div className={styles.addressCard}>
                    <Skeleton width={158} height={25} />
                    <Skeleton width={265} height={17} />
                    <Skeleton width={100} height={17} />

                    <div className={styles.addressActionBtn}>
                      <Skeleton width={93} height={17} />
                    </div>

                    <Skeleton
                      className={styles.addressDeliverBtn}
                      height={37}
                    />
                  </div>
                </div>
              </div>
            ) : null
            // <div
            //   className={`${styles.addressContentConitainer} ${styles.fontSize}`}
            //   style={{
            //     textAlign: "center",
            //     color: "var(--textLabel)",
            //     marginBottom: "12px",
            //   }}
            // >
            //   {" "}
            //   {t("resource.checkout.no_address_found")}
            // </div>
          }
        </>
      )}
    </>
  );
}

export default SingleAddressContent;
