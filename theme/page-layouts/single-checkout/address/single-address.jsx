import React, { useRef, forwardRef, useImperativeHandle } from "react";
import AddressForm from "../../../components/address-form/v2/address-form-checkout";
import Modal from "../../../components/core/modal/modal";
import SingleAddressContent from "./single-address-content";
import SinglesAddressHeader from "./single-address-header";
import InlineAddressForm from "./inline-address-form";
import styles from "./single-address-header.less";
import { useGlobalStore, useFPI } from "fdk-core/utils";
import { useSearchParams } from "react-router-dom";

const SingleAddress = forwardRef(
  (
    {
      address,
      showPayment,
      showShipment,
      setShowPayment,
      setShowShipment,
      mapApiKey,
      showGoogleMap,
      loader,
      isGuestUser = false,
      isApiLoading = false,
      getTotalValue,
      showPaymentOptions,
    },
    ref,
  ) => {
    const fpi = useFPI();
    const userDetails = useGlobalStore(fpi.getters.USER_DATA);
    const inlineFormRef = useRef(null);
    const addressFormRef = useRef(null);
    const [searchParams] = useSearchParams();
    const selectedAddressIdFromUrl = searchParams.get("address_id");

    // Expose validation and submission method to parent
    useImperativeHandle(ref, () => ({
      validateAddressForm: async () => {
        if (inlineFormRef.current) {
          return await inlineFormRef.current.validateForm();
        }
        if (addressFormRef.current) {
          return await addressFormRef.current.validateAndSubmit();
        }
        return true; // If no form, validation passes
      },
      getValues: () => {
        if (addressFormRef.current?.getValues) {
          return addressFormRef.current.getValues();
        }
        return null;
      },
    }));
    const {
      allAddresses = [],
      isAddressLoading = false,
      editAddress,
      removeAddress,
      addressLoader,
      selectAddress,
      invalidAddressError,
      selectedAddressId,
      setSelectedAddressId,
      getOtherAddress,
      getDefaultAddress,
      billingAddress,
      setOpenModal,
      openModal,
      resetAddressState,
      updateAddress,
      addAddress,
      modalTitle,
      isNewAddress,
      addressItem,
      showAddNewAddressModal,
      getLocality,
      setAddressAsDefault,
      isInternationalShippingEnabled,
      defaultFormSchema,
      setI18nDetails,
      handleCountrySearch,
      getFilteredCountries,
      selectedCountry,
      countryDetails,
    } = address;

    function backToEdit() {
      setShowPayment(false);
      setShowShipment(false);
    }

    // Get the selected address to pre-fill the form
    const selectedAddressForForm =
      selectedAddressIdFromUrl && allAddresses?.length > 0
        ? allAddresses.find((addr) => addr.id == selectedAddressIdFromUrl)
        : addressItem;

    // Use isNewAddress prop directly from useAddress hook
    // This is set to true when clicking "+ ADD NEW ADDRESS" and false when editing
    const isEditingExistingAddress = !isNewAddress;

    // Show form when: editing (openModal) or no addresses exist
    // Don't show form while addresses are loading to prevent flash on refresh
    const shouldShowInlineForm =
      openModal || (!isAddressLoading && allAddresses?.length === 0);

    return (
      <>
        <div>
          {/* Hide header when editing address (openModal is true) */}
          {!openModal && (
            <SinglesAddressHeader
              allAddresses={allAddresses}
              showAddNewAddressModal={showAddNewAddressModal}
              showPayment={showPayment}
              showShipment={showShipment}
              backToEdit={backToEdit}
              editAddress={editAddress}
              billingAddress={billingAddress}
            ></SinglesAddressHeader>
          )}

          {/* Show modal for editing existing address */}
          {shouldShowInlineForm && (
            // <Modal
            //   title={modalTitle}
            //   hideHeader
            //   isOpen={openModal}
            //   modalType="center-modal"
            //   closeDialog={resetAddressState}
            //   containerClassName={styles.addressModalContainer}
            //   bodyClassName={styles.addressModalBody}
            // >
            <AddressForm
              ref={addressFormRef}
              internationalShipping={isInternationalShippingEnabled}
              formSchema={defaultFormSchema}
              isNewAddress={isEditingExistingAddress ? false : isNewAddress}
              addressItem={addressItem}
              onUpdateAddress={updateAddress}
              onAddAddress={addAddress}
              mapApiKey={mapApiKey}
              isMap={showGoogleMap}
              openModal={openModal}
              onGetLocality={getLocality}
              setI18nDetails={setI18nDetails}
              handleCountrySearch={handleCountrySearch}
              getFilteredCountries={getFilteredCountries}
              selectedCountry={selectedCountry?.display_name ?? ""}
              countryDetails={countryDetails}
              isGuestUser={isGuestUser}
              user={userDetails}
              onClose={resetAddressState}
              isCheckout={true}
              isBillingAddressForm={addressItem?.address_type === "Billing"}
            />
            // </Modal>
          )}

          {/* Show inline form when adding new address or no addresses exist */}
          {/* {shouldShowInlineForm && (
            <InlineAddressForm
              ref={inlineFormRef}
              formSchema={defaultFormSchema}
              onAddAddress={addAddress}
              isGuestUser={isGuestUser}
              user={userDetails}
              onCancel={resetAddressState}
            />
          )} */}

          {/* Show address listing when form is not open and not in shipment or payment view */}
          {!shouldShowInlineForm && !showShipment && !showPayment && (
            <SingleAddressContent
              allAddresses={allAddresses}
              addressLoading={isAddressLoading}
              editAddress={editAddress}
              removeAddress={removeAddress}
              setAddressAsDefault={setAddressAsDefault}
              addressLoader={addressLoader}
              selectAddress={selectAddress}
              invalidAddressError={invalidAddressError}
              selectedAddressId={selectedAddressId}
              setSelectedAddressId={setSelectedAddressId}
              getOtherAddress={getOtherAddress}
              getDefaultAddress={getDefaultAddress}
              billingAddress={billingAddress}
              loader={loader}
              isApiLoading={isApiLoading}
              showPaymentOptions={showPaymentOptions}
              getTotalValue={getTotalValue}
              showAddNewAddressModal={showAddNewAddressModal}
            ></SingleAddressContent>
          )}
        </div>
      </>
    );
  },
);

export default SingleAddress;
