import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import { useSearchParams } from "react-router-dom";
import CheckoutPage from "../page-layouts/checkout/checkout";
import { CHECKOUT_LANDING, PAYMENT_OPTIONS } from "../queries/checkoutQuery";
import { useGoogleMapConfig, useDeliverPromise } from "../helper/hooks";
import useAddress from "../page-layouts/single-checkout/address/useAddress";
import usePayment from "../page-layouts/single-checkout/payment/usePayment";
import useCart from "../page-layouts/cart/useCart";
import Loader from "../components/loader/loader";
import useCartCoupon from "../page-layouts/cart/useCartCoupon";
import useCartComment from "../page-layouts/cart/useCartComment";

function SingleCheckoutPage({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const bagData = useGlobalStore(fpi?.getters?.CART_ITEMS) || {};
  const { shipments } = useGlobalStore(fpi.getters.SHIPMENTS) || {};
  const isLoggedIn = useGlobalStore(fpi.getters.LOGGED_IN);
  const { buybox, fulfillment_option } = useGlobalStore(
    fpi.getters.APP_FEATURES,
  );
  const breakupValues = bagData?.breakup_values?.display || [];
  const breakUpRawValues = bagData?.breakup_values?.raw;
  const [showShipment, setShowShipment] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isApiLoading, setIsApiLoading] = useState(true);
  const [checkoutAmount, setCheckoutAmount] = useState(0);
  const [mopPayload, setMopPayload] = useState("");
  const { onPriceDetailsClick, cartData } = useCart(fpi);
  const steps = [
    { label: t("resource.checkout.address") },
    { label: t("resource.checkout.summary") },
    { label: t("resource.checkout.payment") },
  ];

  const { getFormattedPromise } = useDeliverPromise({ fpi });

  const { isCheckoutMap, mapApiKey } = useGoogleMapConfig({ fpi });
  const [searchParams, setSearchParams] = useSearchParams();
  const cart_id = searchParams.get("id");
  const buy_now = searchParams.get("buy_now") || false;
  const address_id = searchParams.get("address_id");
  const cartComment = useCartComment({ fpi, cartData: bagData });
  const payment = usePayment(fpi);
  const { setIsLoading } = payment;
  const { currentStep = null } = useGlobalStore(fpi.getters.CUSTOM_VALUE);
  const [payUsingCard, setPayUsingCard] = useState(null);
  const enterPaymentFlowInFlightRef = useRef(false);
  const hasRefetchedFailedOptionsRef = useRef(false);
  const transactionFailed = searchParams.get("failed");


  useEffect(() => {
    fpi.setI18nDetails({
      currency: { code: "ZAR" },
      countryCode: "ZA",
    });
  }, []);
  
  const currencySymbol = useMemo(
    () => bagData?.currency?.symbol || "₹",
    [bagData],
  );

  useEffect(() => {
    // Only update URL if cart ID is missing (not if it's just different)
    const currentCartId = searchParams.get("id");
    if (cartData?.id && !currentCartId) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("id", cartData?.id);
      setSearchParams(newParams);
    }
  }, [cartData?.id]);

  useEffect(() => {
    fpi.custom.setValue("currentStep", currentStepIdx);
  }, [currentStepIdx]);

  useEffect(() => {
    if (currentStep !== null && currentStep !== currentStepIdx) {
      setCurrentStepIdx(currentStep);
      setShowShipment(currentStep === 1);
      setShowPayment(currentStep === 2);
    }
  }, [currentStep]);

  const loadPaymentOptions = useCallback(
    async (amount) => {
      try {
        setIsLoading(true);

        const breakupTotal =
          breakupValues?.find((item) => item.key === "total")?.value ?? 0;
        const normalizedAmount = Math.abs(Number(amount) || 0);
        const normalizedBreakupTotal = Math.abs(Number(breakupTotal) || 0);
        const normalizedCheckoutAmount = Math.abs(Number(checkoutAmount) || 0);

        // Pick the first valid positive total; use 0 only when every source is 0.
        const finalAmount =
          normalizedAmount ||
          normalizedBreakupTotal ||
          normalizedCheckoutAmount ||
          0;

        const paymentPayload = {
          pincode: localStorage?.getItem("pincode") || "",
          cartId: cart_id || cartData?.id,
          checkoutMode: "self",
          amount: finalAmount ? finalAmount * 100 : 0,
        };

        await fpi.executeGQL(PAYMENT_OPTIONS, paymentPayload);
      } catch (error) {
        console.error(error, "error");
      } finally {
        setIsLoading(false);
      }
    },
    [breakupValues, cart_id, cartData?.id, checkoutAmount, fpi, setIsLoading],
  );

  const cartCoupon = useCartCoupon({
    fpi,
    cartData: bagData,
    showPaymentOptions: loadPaymentOptions,
    setShowShipment,
    setShowPayment,
    setIsLoading,
    currentStepIdx,
    setCheckoutAmount,
    mopPayload,
  });

  const { isCouponValid, setIsCouponValid, inValidCouponData } = cartCoupon;
  useEffect(() => {
    setIsApiLoading(true);
    const payload = {
      buyNow: buy_now === "true",
      includeAllItems: true,
      includeBreakup: true,
    };
    const fetchCheckoutData = async () => {
      try {
        const res = await fpi.executeGQL(CHECKOUT_LANDING, payload);

        const breakupValues = res?.data?.cart?.breakup_values?.display;
        // Always take the total as amount, and ensure non-negative
        let amount = 0;
        if (Array.isArray(breakupValues)) {
          const totalItem = breakupValues.find((item) => item.key === "total");
          amount = totalItem ? totalItem.value : 0;
        }
        // If amount is negative, set to 0
        amount = amount < 0 ? 0 : amount;
        setCheckoutAmount(amount);
        // Don't load payment options on initial load - only when user navigates to payment step
      } catch (err) {
        console.error("checkout error", err);
      } finally {
        setIsApiLoading(false);
      }
    };

    fetchCheckoutData();
  }, [fpi, buy_now]);

  function showPaymentHandler(flag) {
    setShowPayment(flag);
    if (flag) {
      setCurrentStepIdx(2);
    }
  }

  function showShipmentHandler(flag) {
    setShowShipment(flag);
    if (flag) {
      setCurrentStepIdx(1);
    }
  }
  useEffect(() => {
    if (!showPayment && !showShipment) {
      setCurrentStepIdx(0);
    }
  }, [showShipment, showPayment]);

  const {
    isShipmentLoading,
    isCartValid,
    showAddressHeader,
    cartShipmentDetails,
    ...address
  } = useAddress(showShipmentHandler, showPaymentHandler, fpi);

  useEffect(() => {
    if (address_id?.length && address?.allAddresses?.length) {
      address?.selectAddress(address_id);
    }
  }, [address_id, address?.allAddresses?.length]);

  useEffect(() => {
    // On payment failure return, checkout total can hydrate after first render.
    // Refetch payment options once total is available so paymentOptions map doesn't stay empty.
    const breakupTotal =
      breakupValues?.find((item) => item.key === "total")?.value ?? 0;
    const hasCheckoutData =
      Math.abs(Number(checkoutAmount) || 0) > 0 ||
      Math.abs(Number(breakupTotal) || 0) > 0;
    if (
      transactionFailed === "true" &&
      showPayment &&
      hasCheckoutData &&
      !hasRefetchedFailedOptionsRef.current
    ) {
      hasRefetchedFailedOptionsRef.current = true;
      loadPaymentOptions(checkoutAmount);
    }
    if (transactionFailed !== "true") {
      hasRefetchedFailedOptionsRef.current = false;
    }
  }, [
    transactionFailed,
    showPayment,
    checkoutAmount,
    breakupValues,
    loadPaymentOptions,
  ]);

  const goToPaymentStep = useCallback(() => {
    setShowShipment(false);
    showPaymentHandler(true);
  }, [setShowShipment, showPaymentHandler]);

  const goToPaymentStepAndLoadOptions = useCallback(
    async (amount) => {
      if (enterPaymentFlowInFlightRef.current) {
        return;
      }

      enterPaymentFlowInFlightRef.current = true;
      goToPaymentStep();

      try {
        await loadPaymentOptions(amount);
      } finally {
        enterPaymentFlowInFlightRef.current = false;
      }
    },
    [goToPaymentStep, loadPaymentOptions],
  );

  // Get selected address object
  const selectedAddressObj = useMemo(() => {
    if (address?.selectedAddressId && address?.allAddresses) {
      return address.allAddresses.find(
        (addr) => addr.id === address.selectedAddressId,
      );
    }
    return null;
  }, [address?.selectedAddressId, address?.allAddresses]);

  return (
    <div className="checkoutPageContainer">
      <CheckoutPage
        fpi={fpi}
        breakupValues={breakupValues}
        cartItemsCount={bagData?.items?.length}
        currencySymbol={currencySymbol}
        address={{
          ...address,
          isAddressLoading: isApiLoading,
          showAddressHeader,
        }}
        payment={{ ...payment, setPayUsingCard, payUsingCard }}
        showShipment={showShipment}
        showPayment={showPayment}
        cartCouponProps={{
          ...cartCoupon,
        }}
        isGuestUser={!isLoggedIn}
        cartCommentProps={cartComment}
        setShowPayment={setShowPayment}
        setShowShipment={showShipmentHandler}
        onPriceDetailsClick={onPriceDetailsClick}
        shipments={shipments}
        bagItems={bagData?.items || []}
        isShipmentLoading={isShipmentLoading}
        showPaymentOptions={loadPaymentOptions}
        stepperProps={{ steps, currentStepIdx }}
        showGoogleMap={isCheckoutMap}
        mapApiKey={mapApiKey}
        getDeliveryPromise={(promise) => getFormattedPromise(promise?.iso)}
        loader={<Loader />}
        buybox={buybox}
        isCartValid={isCartValid}
        goToPaymentStepAndLoadOptions={goToPaymentStepAndLoadOptions}
        goToPaymentStep={goToPaymentStep}
        availableFOCount={fulfillment_option?.count || 1}
        setMopPayload={setMopPayload}
        isCouponValid={isCouponValid}
        setIsCouponValid={setIsCouponValid}
        inValidCouponData={inValidCouponData}
        breakUpRawValues={breakUpRawValues}
        selectedAddress={selectedAddressObj}
        cartShipmentDetails={cartShipmentDetails}
        isAuthenticated={isLoggedIn}
        buyNow={buy_now === "true"}
        cartId={cartData?.id}
        setIsLoading={setIsLoading}
      />
    </div>
  );
}

export const sections = JSON.stringify([]);

export default SingleCheckoutPage;
