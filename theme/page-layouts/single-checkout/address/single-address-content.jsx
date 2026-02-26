import React, { useState } from "react";
import AddressItem from "../../../components/address-item-checkout/address-item-checkout";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import styles from "./single-address-content.less";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";
import { Skeleton } from "../../../components/core/skeletons";
import AddressSummary from "./single-address-summary";
import FyAccordion from "../../orders/Fy-accordian/fy-accordian";

function AddressRight({
  selectedAddressId,
  addressItem,
  editAddress,
  removeAddress,
}) {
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
  onShippingLoading,
}) {
  const { t } = useGlobalTranslation("translation");
  return (
    <>
      {selectedAddressId === id && (
        <div className={styles.actionContainer}>
          <button
            className={styles.deliverBtn}
            onClick={() => {
              if (onShippingLoading) {
                onShippingLoading(true);
              }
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
  addressLoader,
  selectAddress,
  invalidAddressError,
  selectedAddressId,
  setSelectedAddressId,
  isApiLoading,
  showPaymentOptions,
  getTotalValue,
  showAddNewAddressModal,
  billingAddress,
  setShowServicePlans,
  onShippingLoading,
}) {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  const selectedAddressObject =
    allAddresses?.find((addr) => addr?.id === selectedAddressId) || null;

  //For showing all the addresses in the accordion.
  const finalOtherAddresses = allAddresses?.filter(
    (add) => add.address_type !== "Billing",
  );

  function selectAdd(id) {
    setSelectedAddressId(id);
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
                  setShowServicePlans={setShowServicePlans}
                  onShippingLoading={onShippingLoading}
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {addressLoading || addressLoader || isApiLoading ? (
            <div className={styles.addressContentConitainer}>
              <div className={styles.shimmer}>
                <Skeleton
                  className={styles.defaultAddressLabel}
                  width={130}
                  height={30}
                />
                <div className={styles.addressCard}>
                  <Skeleton width={158} height={25} />
                  <Skeleton width={265} height={17} />
                  <Skeleton width={100} height={17} />

                  <div className={styles.addressActionBtn}>
                    <Skeleton width={93} height={17} />
                  </div>

                  <Skeleton className={styles.addressDeliverBtn} height={37} />
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}

export default SingleAddressContent;
