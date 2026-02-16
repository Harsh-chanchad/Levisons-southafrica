import React, { useState, useRef } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import SinglePageShipment from "../../page-layouts/single-checkout/shipment/single-page-shipment";
import SingleAddress from "../../page-layouts/single-checkout/address/single-address";
import styles from "./checkout.less";
import CheckoutPayment from "../../page-layouts/single-checkout/payment/checkout-payment";
import PriceBreakup from "../../components/price-breakup/price-breakup";
import Stepper from "../../components/stepper/stepper";
// import Coupon from "../../page-layouts/cart/Components/coupon/coupon";
// import Comment from "../../page-layouts/cart/Components/comment/comment";
import FyButton from "../../components/core/fy-button/fy-button";
import { priceFormatCurrencySymbol } from "../../helper/utils";
import ZeroPayButton from "../../page-layouts/single-checkout/payment/zero-pay-btn";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import Coupon from "../../page-layouts/cart/coupon/coupon";

function Checkout({
  breakupValues,
  cartItemsCount,
  currencySymbol,
  address,
  showShipment,
  showPayment,
  shipments,
  bagItems = [],
  isShipmentLoading,
  payment,
  showPaymentOptions,
  setShowShipment,
  setShowPayment,
  mapApiKey,
  showGoogleMap,
  getDeliveryPromise = () => { },
  loader,
  stepperProps,
  onPriceDetailsClick,
  cartCouponProps,
  cartCommentProps,
  buybox = {},
  availableFOCount,
  isGuestUser = false,
  isCartValid = true,
  redirectPaymentOptions,
  setMopPayload,
  isCouponValid,
  setIsCouponValid,
  inValidCouponData,
  fileUpload = () => { },
}) {
  const [cancelQrPayment, setCancelQrPayment] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const cart_id = searchParams.get("id");
  const address_id = searchParams.get("address_id");
  const { isLoading, isPaymentLoading = false } = payment;
  const addressFormRef = useRef(null);
  const isCheckoutPage = location.pathname === "/cart/checkout";

  const gotoCart = () => {
    navigate("/cart/bag");
  };

  // Transform cart data into items for PriceBreakup
  const getCartItemsForPriceBreakup = () => {
    // Try bagItems first (more reliable)
    if (bagItems && bagItems.length > 0) {
      const items = bagItems.map((item) => ({
        name: item?.product?.name || "",
        image:
          item?.product?.images?.[0]?.url?.replace(
            "original",
            "resize-w:110"
          ) || "",
        quantity: item?.quantity || 1,
        effectivePrice: item?.price?.converted?.effective || 0,
        markedPrice: item?.price?.converted?.marked || 0,
      }));
      return items;
    }

    // Fallback to shipments
    if (!shipments || shipments.length === 0) {
      return [];
    }

    const items = [];
    shipments.forEach((shipment) => {
      shipment?.items?.forEach((item) => {
        items.push({
          name: item?.product?.name || "",
          image:
            item?.product?.images?.[0]?.url?.replace(
              "original",
              "resize-w:110"
            ) || "",
          quantity: item?.quantity || 1,
          effectivePrice: item?.price?.converted?.effective || 0,
          markedPrice: item?.price?.converted?.marked || 0,
        });
      });
    });

    return items;
  };

  const handlePlaceOrder = async () => {
    if (payment?.storeCreditApplied?.isFullyApplied) {
      const { merchant_code, code, aggregator_name } =
        payment?.partialPaymentOption?.list[0];

      const paymentModePayload = {
        id: cart_id,
        address_id,
        payment_mode: code,
        aggregator_name,
        payment_identifier: code,
        merchant_code,
      };
      await payment?.selectPaymentMode(paymentModePayload);
      await payment?.proceedToPay("CREDITNOTE");
    }
  };

  const { onFailedGetCartShipmentDetails } = address;
  const { availableCouponList, successCoupon, ...restCouponProps } =
    cartCouponProps;
  return (
    <div className={`${styles.mainContainer} ${isCheckoutPage ? "checkoutMainContainer" : ""} fontBody`}>
      {/* <div className={styles["view-mobile"]}>
        <Stepper {...stepperProps} />
      </div> */}
      <div className={styles.leftContainer}>
        <SingleAddress
          ref={addressFormRef}
          address={address}
          showShipment={showShipment}
          showPayment={showPayment}
          setShowShipment={setShowShipment}
          setShowPayment={setShowPayment}
          mapApiKey={mapApiKey}
          showGoogleMap={showGoogleMap}
          isGuestUser={isGuestUser}
          getTotalValue={payment?.getTotalValue}
          showPaymentOptions={showPaymentOptions}
        ></SingleAddress>
        <SinglePageShipment
          customClassName={styles.customStylesShipment}
          shipments={shipments}
          isShipmentLoading={isShipmentLoading}
          showPaymentOptions={showPaymentOptions}
          showShipment={true}
          showPayment={showPayment}
          setShowShipment={setShowShipment}
          addressFormRef={addressFormRef}
          setShowPayment={setShowPayment}
          getDeliveryPromise={getDeliveryPromise}
          buybox={buybox}
          payment={payment}
          availableFOCount={availableFOCount}
          totalValue={priceFormatCurrencySymbol(
            payment?.getCurrencySymbol,
            payment?.getTotalValue()
          )}
          onPriceDetailsClick={onPriceDetailsClick}
          isCartValid={isCartValid}
          redirectPaymentOptions={redirectPaymentOptions}
          loader={loader}
          selectAddress={address?.selectAddress}
          selectedAddressId={address?.selectedAddressId}
        ></SinglePageShipment>
        <CheckoutPayment
          payment={payment}
          showPayment={showPayment}
          loader={loader}
          onPriceDetailsClick={onPriceDetailsClick}
          breakUpValues={breakupValues}
          showPaymentOptions={showPaymentOptions}
          setCancelQrPayment={setCancelQrPayment}
          onFailedGetCartShipmentDetails={onFailedGetCartShipmentDetails}
          isCouponApplied={successCoupon?.is_applied}
          redirectPaymentOptions={redirectPaymentOptions}
          setMopPayload={setMopPayload}
          isCouponValid={isCouponValid}
          setIsCouponValid={setIsCouponValid}
          inValidCouponData={inValidCouponData}
          fileUpload={fileUpload}
        ></CheckoutPayment>
      </div>
      <div className={styles.rightContainer}>
        <Coupon
          successCoupon={successCoupon}
          availableCouponList={availableCouponList}
          {...restCouponProps}
          currencySymbol={currencySymbol}
          handleRemoveQr={cancelQrPayment}
          isCheckout={true}
        />
        {/* {!!availableCouponList?.length && (
          <Coupon
            successCoupon={successCoupon}
            availableCouponList={availableCouponList}
            {...restCouponProps}
            currencySymbol={currencySymbol}
            handleRemoveQr={cancelQrPayment}
          />
        )} */}
        {/* <Comment {...cartCommentProps} /> */}
        <PriceBreakup
          customClassName={styles.customStyles}
          breakUpValues={breakupValues}
          cartItemCount={cartItemsCount}
          currencySymbol={currencySymbol}
          isCheckout={true}
          onEditBag={gotoCart}
          cartItems={getCartItemsForPriceBreakup()}
        />

        {/* Free Shipping and Returns Info static for now */}
        <div className="flex items-start gap-[20px] md:gap-[64px] mt-4 mb-4 px-[10px] md:px-0 justify-center">
          <div className="flex items-start gap-2">
            <SvgWrapper svgSrc="ship-icon" />
            <div className="flex flex-col">
              <span className="small-1 text-[#000001] !font-bold">
                Free Shipping.
              </span>
              <span className="small-1 text-[#000001]">on orders $75+.</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <SvgWrapper svgSrc="return-icon" />
            <div className="flex flex-col">
              <span className="small-1 text-[#000001] !font-bold">
                30-Day Returns.
              </span>
              <span className="small-1 text-[#000001]">
                View our full policy{" "}
                <a href="#" className="underline hover:no-underline">
                  here
                </a>
                .
              </span>
            </div>
          </div>
        </div>

        {/* Contact Us */}
        <div className="hidden tablet:block text-center pb-3 px-2">
          <p className="small-1 text-[#212529]">
            Need help? Contact us{" "}
            <a href="#" className="underline hover:no-underline">
              here
            </a>
            .
          </p>
        </div>

        <ZeroPayButton
          payment={payment}
          showPayment={showPayment}
          loader={loader}
          onPriceDetailsClick={onPriceDetailsClick}
        />
        {payment?.storeCreditApplied?.isFullyApplied &&
          showPayment &&
          !isLoading && (
            <FyButton
              onClick={handlePlaceOrder}
              className={styles.placeOrderBtn}
              fullWidth
            >
              {!isPaymentLoading ? "PLACE ORDER" : loader}
            </FyButton>
          )}
      </div>
    </div>
  );
}

export default Checkout;
