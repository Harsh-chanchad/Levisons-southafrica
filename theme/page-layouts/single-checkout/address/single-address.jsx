import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
} from "react";
import AddressForm from "../../../components/address-form/v2/address-form-checkout";
import SingleAddressContent from "./single-address-content";
import SinglesAddressHeader from "./single-address-header";
import { useGlobalStore, useFPI } from "fdk-core/utils";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import styles from "./single-address.less";
import { useAccounts } from "../../../helper/hooks";
import { FDKLink } from "fdk-core/components";
import { isRunningOnClient } from "../../../helper/utils";
import CheckoutShippingSelector from "../../../components/checkout-shipping-selector/checkout-shipping-selector";

function SingleAddress({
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
  resetPaymentState,
  onServicePlanSelected,
  cartShipmentDetails,
  isAuthenticated,
  buyNow,
  setHasShippingError,
  onClearPaymentError,
}) {
  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;
  const fpi = useFPI();
  const userDetails = useGlobalStore(fpi.getters.USER_DATA);
  const { signOut } = useAccounts({ fpi });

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
    openModal,
    resetAddressState,
    updateAddress,
    addAddress,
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

  const selectedAddressObj = useMemo(() => {
    if (selectedAddressId && allAddresses) {
      return allAddresses.find((addr) => addr.id === selectedAddressId);
    }
    return null;
  }, [address?.selectedAddressId, address?.allAddresses]);

  function backToEdit() {
    // Call the backToEdit from useAddress to update showAddressHeader
    if (address.backToEdit) {
      address.backToEdit();
    }
    setShowPayment(false);
    setShowShipment(false);
    setShowServicePlans(false);

    // Reset payment component's internal state (selectedTab, etc.)
    if (resetPaymentState) {
      resetPaymentState();
    }
    // Clear "Payment Failed" banner when going back to address
    if (onClearPaymentError) {
      onClearPaymentError();
    }
  }

  const [showServicePlans, setShowServicePlans] = useState(
    showShipment || showPayment,
  );
  const addressSectionRef = useRef(null);
  const shippingSectionRef = useRef(null);
  const prevShowShipmentRef = useRef(false);

  // Sync showServicePlans when showShipment/showPayment becomes true (e.g. after HMR)
  useEffect(() => {
    if (showShipment || showPayment) {
      setShowServicePlans(true);
    }
  }, [showShipment, showPayment]);

  // Scroll to shipping section when user clicks "Deliver to this address"
  useEffect(() => {
    if (!showShipment) {
      prevShowShipmentRef.current = false;
      return;
    }
    if (prevShowShipmentRef.current) return;
    prevShowShipmentRef.current = true;
    const t = setTimeout(() => {
      shippingSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
    return () => clearTimeout(t);
  }, [showShipment]);

  // Reset showServicePlans when component unmounts (user navigates away)
  useEffect(() => {
    // Cleanup when component unmounts
    return () => {
      setShowServicePlans(false);
      setHasShippingError(false);
    };
  }, []);

  // Handle service plan selected callback - transition to header view
  const handleServicePlanSelected = (plan) => {
    setShowServicePlans(true);
    setHasShippingError(false);
    setShowShipment(true);
    onServicePlanSelected(plan);
  };

  // Handle shipping error callback
  const handleShippingError = (hasError) => {
    setHasShippingError(hasError);
  };

  const isEditingExistingAddress = !isNewAddress;
  // Delivery addresses only (exclude Billing) — when 0, show form by default
  const deliveryAddresses =
    allAddresses?.filter((addr) => addr?.address_type !== "Billing") ?? [];
  const shouldShowInlineForm =
    openModal || (!isAddressLoading && deliveryAddresses.length === 0);
  const prevInlineFormRef = useRef(shouldShowInlineForm);

  useIsomorphicLayoutEffect(() => {
    const wasInlineFormOpen = prevInlineFormRef.current;
    prevInlineFormRef.current = shouldShowInlineForm;

    if (!isRunningOnClient()) return;
    if (!(wasInlineFormOpen && !shouldShowInlineForm)) return;
    if (showShipment || showPayment) return;

    const sectionEl = addressSectionRef.current;
    if (!sectionEl) return;

    const sectionTop =
      window.scrollY + sectionEl.getBoundingClientRect().top - 24;

    // Form unmount shrinks page height; keep viewport anchored near address section.
    if (window.scrollY > sectionTop + 80) {
      window.scrollTo({ top: Math.max(sectionTop, 0), behavior: "auto" });
    }
  }, [shouldShowInlineForm, showShipment, showPayment]);

  return (
    <>
      {userDetails?.first_name ? (
        <div className={styles.userWelcomeBanner}>
          <SvgWrapper svgSrc="profile-user" />
          <p>
            Welcome {userDetails?.first_name || userDetails?.name || "User"}{" "}
            <button onClick={signOut} className={`${styles.signOutButton}`}>
              Sign out
            </button>
          </p>
        </div>
      ) : (
        <div className={styles.userSignInBanner}>
          <SvgWrapper svgSrc="profile-user" />
          <p>
            Already have an account? <FDKLink to="auth/login">Sign In</FDKLink>
          </p>
        </div>
      )}
      <div ref={addressSectionRef}>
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
            selectedAddressId={selectedAddressId}
          ></SinglesAddressHeader>
        )}

        {/* Show modal for editing existing address */}
        {shouldShowInlineForm && (
          <AddressForm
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
            hasAddresses={deliveryAddresses?.length > 0}
            selectAddress={selectAddress}
            setSelectedAddressId={setSelectedAddressId}
          />
        )}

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

        <div ref={shippingSectionRef} className={styles.servicePlanSection}>
          <CheckoutShippingSelector
            fpi={fpi}
            deliveryAddress={selectedAddressObj}
            cartShipmentDetails={cartShipmentDetails}
            isAuthenticated={isAuthenticated}
            buyNow={buyNow}
            onServicePlanSelected={handleServicePlanSelected}
            onShippingError={handleShippingError}
            shouldFetch={showServicePlans}
            showShipment={showShipment}
            showPayment={showPayment}
          />
        </div>
      </div>
    </>
  );
}

export default SingleAddress;
