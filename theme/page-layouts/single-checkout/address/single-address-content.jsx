import React, { useState } from "react";
import AddressItem from "../../../components/address-item-checkout/address-item-checkout";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import styles from "./single-address-content.less";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";
import { Skeleton } from "../../../components/core/skeletons";
import { useLocation, useSearchParams } from "react-router-dom";
import AddressSummary from "./single-address-summary";
import FyAccordion from "../../orders/Fy-accordian/fy-accordian";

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
            className={styles?.actionBtn}
          >
            <SvgWrapper svgSrc={"pencil-icon"}></SvgWrapper>
          </button>
          {/* Only show Remove button for non-default addresses */}
          {!addressItem?.is_default_address && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeAddress();
              }}
              className={styles?.actionBtn}
            >
              <SvgWrapper svgSrc={"bin-icon"}></SvgWrapper>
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
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  const selectedAddressObject =
    allAddresses?.find((addr) => addr?.id === selectedAddressId) || null;

  //For showing all the addresses in the accordion.
  const finalOtherAddresses = allAddresses?.filter(
    (add) => add.address_type !== "Billing",
  );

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

  // Accordion Header - Ship to title with collapsed summary
  const accordionHeader = (
    <AddressSummary
      heading="Delivery Address"
      addressObject={selectedAddressObject}
      showWhen={!isAccordionOpen}
      headerActions={null}
      className="accordion-collapsed-summary"
    />
  );

  // Accordion Content - Address list
  const accordionContent = (
    <div className={styles?.otherAddresses}>
      {/* All addresses (including selected/default) */}
      {finalOtherAddresses?.map((item, index) => {
        return (
          <div key={`${item?.id}_#${index}`}>
            <AddressItem
              containerClassName={styles.customAddressItem}
              addressItem={item}
              onAddressSelect={selectAdd}
              selectedAddressId={selectedAddressId}
              billingAddress={null}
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
                </>
              }
            ></AddressItem>
          </div>
        );
      })}

      {/* Add New Address Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          showAddNewAddressModal();
        }}
        className={styles?.addNewBtn}
      >
        <span className={styles.addNewIcon}>+</span>
        <span>Add New Address</span>
      </button>
    </div>
  );

  return (
    <>
      {allAddresses &&
      allAddresses.length &&
      !(addressLoader || addressLoading || isApiLoading) ? (
        <div className={styles.addressContentConitainer}>
          <div className={styles.address}>
            <div className={styles.headerSection}>
              <div className={styles.headerRow}>
                <div className={styles.headerStepNumber}>1</div>
                <p className={styles.headerTitle}>Delivery Details</p>
              </div>
            </div>

            {/* Ship to Accordion Section */}
            <div className={styles.contentSection}>
              <FyAccordion
                isOpen={false}
                buttonClassName={styles.addressSummaryBox}
                className={`${styles.accordionContainer} ${isAccordionOpen ? styles?.selectAccordionContainer : ""}`}
                setIsAccordionOpen={setIsAccordionOpen}
              >
                {[accordionHeader, accordionContent]}
              </FyAccordion>

              {/* Billing Address - Static box without accordion */}
              {billingAddress && (
                <div
                  className={`${styles.addressSummaryBox} ${styles.accordionContainer} ${styles.spacingTopLg}`}
                >
                  <AddressSummary
                    heading="Billing Address"
                    addressObject={billingAddress}
                    showWhen={true}
                    headerActions={
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          editAddress(billingAddress);
                        }}
                        className={styles?.actionBtn}
                      >
                        <SvgWrapper svgSrc={"pencil-icon"}></SvgWrapper>
                      </button>
                    }
                  />
                </div>
              )}

              {selectedAddressObject && (
                <DeliverBtn
                  selectedAddressId={selectedAddressId}
                  id={selectedAddressObject?.id}
                  selectAddress={selectAddress}
                  getTotalValue={getTotalValue}
                  showPaymentOptions={showPaymentOptions}
                  // setShowServicePlans={setShowServicePlans}
                />
              )}
            </div>
          </div>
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
