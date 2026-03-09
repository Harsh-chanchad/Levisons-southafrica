import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import SinglePageShipment from "../../page-layouts/single-checkout/shipment/single-page-shipment";
import SingleAddress from "../../page-layouts/single-checkout/address/single-address";
import styles from "./checkout.less";
import CheckoutPayment from "../../page-layouts/single-checkout/payment/checkout-payment";
import PriceBreakup from "../../components/price-breakup/price-breakup";
import FyButton from "../../components/core/fy-button/fy-button";
import { priceFormatCurrencySymbol } from "../../helper/utils";
import ZeroPayButton from "../../page-layouts/single-checkout/payment/zero-pay-btn";
import Coupon from "../cart/coupon/coupon";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import { FDKLink } from "fdk-core/components";
import PayflexWidget from "../../components/payflex-widget/payflex-widget";

function Checkout({
  fpi,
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
  getDeliveryPromise = () => {},
  loader,
  onPriceDetailsClick,
  cartCouponProps = {},
  buybox = {},
  availableFOCount,
  isGuestUser = false,
  isCartValid = true,
  goToPaymentStepAndLoadOptions,
  goToPaymentStep,
  setMopPayload,
  isCouponValid,
  setIsCouponValid,
  inValidCouponData,
  breakUpRawValues,
  fileUpload = () => {},
  selectedAddress = null,
  cartShipmentDetails = null,
  isAuthenticated = false,
  buyNow = false,
  cartId,
  setIsLoading,
}) {
  const [cancelQrPayment, setCancelQrPayment] = useState(null);
  const [hasShippingError, setHasShippingError] = useState(false);
  const [isShippingApplied, setIsShippingApplied] = useState(false);
  const [showPaymentFailed, setShowPaymentFailed] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const cart_id = searchParams.get("id") || cartId;
  const address_id = searchParams.get("address_id");
  const location = useLocation();
  const isCheckoutPage = location.pathname === "/cart/checkout";

  const { isLoading, isPaymentLoading = false } = payment || {};

  // Reset isShippingApplied when user goes back to address step
  useEffect(() => {
    if (!showShipment && !showPayment) {
      setIsShippingApplied(false);
    }
  }, [showShipment, showPayment]);

  // Wrap onServicePlanSelected to track successful shipping plan application
  const handleServicePlanApplied = useCallback(() => {
    setIsShippingApplied(true);
  }, []);

  const handleShippingError = useCallback((hasError) => {
    setHasShippingError(hasError);
    if (hasError) {
      setIsShippingApplied(false);
    }
  }, []);

  const gotoCart = useCallback(() => {
    navigate("/cart/bag");
  }, [navigate]);

  // Transform cart data into items for PriceBreakup
  const getCartItemsForPriceBreakup = useMemo(() => {
    if (bagItems && bagItems.length > 0) {
      return bagItems.map((item) => {
        const imageUrl = item?.product?.images?.[0]?.url;
        return {
          name: item?.product?.name || "",
          image: imageUrl?.replace("original", "resize-w:110") || "",
          quantity: item?.quantity || 1,
          effectivePrice: item?.price?.converted?.effective || 0,
          markedPrice: item?.price?.converted?.marked || 0,
          article: item?.article,
          availability: item?.availability,
        };
      });
    }

    // Fallback to shipments
    if (!shipments || shipments.length === 0) {
      return [];
    }

    const items = [];
    shipments.forEach((shipment) => {
      shipment?.items?.forEach((item) => {
        const imageUrl = item?.product?.images?.[0]?.url;
        items.push({
          name: item?.product?.name || "",
          image: imageUrl?.replace("original", "resize-w:110") || "",
          quantity: item?.quantity || 1,
          effectivePrice: item?.price?.converted?.effective || 0,
          markedPrice: item?.price?.converted?.marked || 0,
        });
      });
    });

    return items;
  }, [bagItems, shipments]);

  const totalAmount =
    breakupValues?.find(
      (item) => item?.key === "total" || item?.name === "total",
    )?.value || 0;

  const handlePlaceOrder = useCallback(async () => {
    if (!payment?.storeCreditApplied?.isFullyApplied) {
      return;
    }

    const firstPaymentOption = payment?.partialPaymentOption?.list?.[0];
    if (!firstPaymentOption) {
      console.error("No payment option available for store credit");
      return;
    }

    const { merchant_code, code, aggregator_name } = firstPaymentOption;

    if (!code || !aggregator_name || !merchant_code) {
      console.error("Missing required payment option fields");
      return;
    }

    try {
      const paymentModePayload = {
        id: cart_id,
        address_id,
        payment_mode: code,
        aggregator_name,
        payment_identifier: code,
        merchant_code,
      };

      if (payment.selectPaymentMode) {
        await payment.selectPaymentMode(paymentModePayload);
      }

      if (payment.proceedToPay) {
        await payment.proceedToPay("CREDITNOTE");
      }
    } catch (error) {
      console.error("Error placing order:", error);
    }
  }, [payment, cart_id, address_id]);

  const onFailedGetCartShipmentDetails =
    address?.onFailedGetCartShipmentDetails;
  const { availableCouponList, successCoupon, ...restCouponProps } =
    cartCouponProps || {};
  return (
    <div
      className={`${styles.mainContainer} ${isCheckoutPage ? "checkoutMainContainer" : ""} fontBody`}
    >
      <div className={styles.leftContainer}>
        <SingleAddress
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
          resetPaymentState={payment?.resetPaymentState}
          onServicePlanSelected={handleServicePlanApplied}
          onClearPaymentError={() => setShowPaymentFailed(false)}
          cartShipmentDetails={cartShipmentDetails}
          isAuthenticated={isAuthenticated}
          buyNow={buyNow}
          hasShippingError={hasShippingError}
          setHasShippingError={handleShippingError}
        ></SingleAddress>
        <SinglePageShipment
          fpi={fpi}
          customClassName={styles.customStylesShipment}
          shipments={shipments}
          isShipmentLoading={isShipmentLoading}
          showPaymentOptions={showPaymentOptions}
          showShipment={true}
          showPayment={showPayment}
          setShowShipment={setShowShipment}
          setShowPayment={setShowPayment}
          getDeliveryPromise={getDeliveryPromise}
          buybox={buybox}
          payment={payment}
          availableFOCount={availableFOCount}
          totalValue={priceFormatCurrencySymbol(
            payment?.getCurrencySymbol,
            payment?.getTotalValue?.() || 0,
          )}
          onPriceDetailsClick={onPriceDetailsClick}
          isCartValid={isCartValid}
          goToPaymentStepAndLoadOptions={goToPaymentStepAndLoadOptions}
          loader={loader}
          selectAddress={address?.selectAddress}
          selectedAddressId={address?.selectedAddressId}
          showAddressHeader={address?.showAddressHeader}
          currencySymbol={currencySymbol}
          selectedAddress={selectedAddress}
          cartShipmentDetails={cartShipmentDetails}
          isAuthenticated={isAuthenticated}
          buyNow={buyNow}
          hasShippingError={hasShippingError}
          setHasShippingError={handleShippingError}
          isShippingApplied={isShippingApplied}
        ></SinglePageShipment>
        <CheckoutPayment
          payment={payment}
          showPayment={showPayment}
          showFailedMessage={showPaymentFailed}
          setShowFailedMessage={setShowPaymentFailed}
          loader={loader}
          onPriceDetailsClick={onPriceDetailsClick}
          breakUpValues={breakupValues}
          showPaymentOptions={showPaymentOptions}
          setCancelQrPayment={setCancelQrPayment}
          onFailedGetCartShipmentDetails={onFailedGetCartShipmentDetails}
          isCouponApplied={successCoupon?.is_applied}
          goToPaymentStepAndLoadOptions={goToPaymentStepAndLoadOptions}
          setMopPayload={setMopPayload}
          isCouponValid={isCouponValid}
          setIsCouponValid={setIsCouponValid}
          inValidCouponData={inValidCouponData}
          fileUpload={fileUpload}
          goToPaymentStep={goToPaymentStep}
          setIsLoading={setIsLoading}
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
        <PriceBreakup
          customClassName={styles.customStyles}
          breakUpValues={breakupValues}
          cartItemCount={cartItemsCount}
          currencySymbol={currencySymbol}
          isCheckout={true}
          onEditBag={gotoCart}
          cartItems={getCartItemsForPriceBreakup}
          breakUpRawValues={breakUpRawValues}
          isShippingApplied={isShippingApplied}
        />

        <div className={styles.payflexSection}>
          {totalAmount ? (
            <PayflexWidget
              amount={totalAmount}
              enabled={true}
              merchantName="for-shoppers"
              payType="both"
              currencySymbol={currencySymbol}
            />
          ) : null}
        </div>

        {/* Free Shipping and Returns Info static for now */}
        <div className={`${styles.checkoutInfoContainer}`}>
          <div className={`${styles.checkoutInfoItem}`}>
            <SvgWrapper svgSrc="ship-icon" />
            <div className={`${styles.checkoutInfoTextGroup}`}>
              <span className={`${styles.checkoutInfoHeading}`}>
                Free Shipping.
              </span>
              <span className={`${styles.checkoutInfoText}`}>
                on orders R 6000+.
              </span>
            </div>
          </div>
          <div className={`${styles.checkoutInfoItem}`}>
            <SvgWrapper svgSrc="return-icon" />
            <div className={`${styles.checkoutInfoTextGroup}`}>
              <span className={`${styles.checkoutInfoHeading}`}>
                7-Day Returns.
              </span>
              <span className={`${styles.checkoutInfoText}`}>
                View our full policy{" "}
                <FDKLink
                  to={"/sections/returns"}
                  className={`${styles.linkUnderline}`}
                >
                  here
                </FDKLink>
                .
              </span>
            </div>
          </div>
        </div>

        {/* Contact Us */}
        <div className={`${styles.contactUsContainer}`}>
          <p className={`${styles.contactUsText}`}>
            Need help? Contact us{" "}
            <FDKLink to="/contact-us" className={`${styles.linkUnderline}`}>
              here
            </FDKLink>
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
              {isPaymentLoading ? loader : "PLACE ORDER"}
            </FyButton>
          )}
      </div>
    </div>
  );
}

export default Checkout;
