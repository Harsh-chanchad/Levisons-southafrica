import React from "react";
import SingleShipmentContent from "./single-shipment-content";

function SinglePageShipment({
  shipments,
  isShipmentLoading,
  showPaymentOptions,
  showShipment,
  showPayment,
  loader,
  buybox = {},
  availableFOCount,
  isCartValid,
  payment,
  getDeliveryPromise,
  goToPaymentStepAndLoadOptions,
  addressFormRef,
  selectAddress,
  selectedAddressId,
  showAddressHeader,
  hasShippingError = false,
  isShippingLoading = false,
}) {
  const { proceedToPay, getTotalValue, isLoading, isPaymentLoading } = payment;
  return (
    <>
      <SingleShipmentContent
        shipments={shipments}
        isShipmentLoading={isShipmentLoading}
        showPaymentOptions={showPaymentOptions}
        buybox={buybox}
        availableFOCount={availableFOCount}
        isCartValid={isCartValid}
        getTotalValue={getTotalValue}
        proceedToPay={proceedToPay}
        isLoading={isLoading}
        getDeliveryPromise={getDeliveryPromise}
        goToPaymentStepAndLoadOptions={goToPaymentStepAndLoadOptions}
        loader={loader}
        isPaymentLoading={isPaymentLoading}
        addressFormRef={addressFormRef}
        showPayment={showPayment}
        showShipment={showShipment}
        selectAddress={selectAddress}
        selectedAddressId={selectedAddressId}
        showAddressHeader={showAddressHeader}
        hasShippingError={hasShippingError}
        isShippingLoading={isShippingLoading}
      ></SingleShipmentContent>
    </>
  );
}

export default SinglePageShipment;
