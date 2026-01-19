import React, { useEffect, useState } from "react";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import CheckoutPaymentContent from "./checkout-payment-content";
import styles from "./checkout-payment.less";

import CheckoutPaymentFailure from "./checkout-payment-failure";
// import CreditNote from "./credit-note/credit-note";
import { useMobile } from "../../../helper/hooks/useMobile";
import { useGlobalTranslation } from "fdk-core/utils";
import CreditNote from "./credit-note";
import StickyPayNow from "./sticky-pay-now";

function CheckoutPayment({
  loader,
  payment,
  showPayment,
  showPaymentOptions,
  breakUpValues,
  onPriceDetailsClick,
  setCancelQrPayment = () => {},
  onFailedGetCartShipmentDetails = () => {},
  customClassName,
  isCouponApplied,
  redirectPaymentOptions,
  setMopPayload,
  isCouponValid,
  setIsCouponValid,
  inValidCouponData,
  neftFileUpload = () => {},
  rtgsFileUpload = () => {},
}) {
  const { t } = useGlobalTranslation("translation");
  const [showFailedMessage, setShowFailedMessage] = useState(false);
  const [paymentErrHeading, setPaymentErrHeading] = useState("");
  const [paymentErrMsg, setPaymentErrMsg] = useState("");
  const [juspayErrorMessage, setJuspayErrorMessage] = useState(false);
  const [timerId, setTimerId] = useState(null);
  const {
    errorMessage,
    setErrorMessage,
    enableLinkPaymentOption,
    getTotalValue,
    selectedTab,
    proceedToPay,
  } = payment;
  const isMobile = useMobile();

  // Handle submit order button click
  // const handleSubmitOrder = async () => {
  //   if (!selectedTab) {
  //     return;
  //   }

  //   // For CARD payment, use payUsingCard which handles validation and calls proceedToPay("newCARD")
  //   if (selectedTab === "CARD" && payment?.payUsingCard) {
  //     await payment.payUsingCard();
  //   } else if (proceedToPay) {
  //     // For other payment methods, call proceedToPay directly
  //     await proceedToPay(selectedTab, payment?.selectedPaymentPayload || {});
  //   }
  // };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (errorMessage?.length > 0) {
      handleShowFailedMessage({
        failed: true,
        paymentErrHeading: t("resource.checkout.please_try_again_later"),
        paymentErrMsg: errorMessage,
      });
      onFailedGetCartShipmentDetails();
    } else if (urlParams.get("failed") === "true") {
      redirectPaymentOptions();
      handleShowFailedMessage({
        failed: true,
        paymentErrMsg: urlParams?.get("error"),
      });
      onFailedGetCartShipmentDetails();
      setJuspayErrorMessage(true);
    }
  }, [errorMessage]);

  const scrollToTop = () => {
    if (isMobile) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleShowFailedMessage = (errObj) => {
    if (errObj?.failed) {
      scrollToTop();
      setShowFailedMessage(true);
      setPaymentErrHeading(errObj?.paymentErrHeading || "");
      setPaymentErrMsg(errObj?.paymentErrMsg || "");

      const id = setTimeout(() => {
        setShowFailedMessage(false);
        setPaymentErrHeading("");
        setPaymentErrMsg("");
        // Remove 'failed' and 'error' params from URL
        const newUrlParams = new URLSearchParams(window.location.search);
        newUrlParams.delete("failed");
        newUrlParams.delete("error");

        window.history.replaceState(
          {},
          "",
          `${window.location.pathname}?${newUrlParams}`
        );
      }, 30000);
      setTimerId(id);
    }
  };
  const hideFailedMessage = () => {
    setShowFailedMessage(false);
    setPaymentErrHeading("");
    setPaymentErrMsg("");
    setErrorMessage("");

    const newUrlParams = new URLSearchParams(window.location.search);
    newUrlParams.delete("failed");
    newUrlParams.delete("error");
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${newUrlParams}`
    );

    if (timerId) {
      clearTimeout(timerId);
      setTimerId(null);
    }
  };

  return (
    <>
      <div
        className={`${styles.paymentContainer} ${!showPayment ? styles.disabledPaymentState : ""} ${enableLinkPaymentOption ? styles.unsetMarginTop : ""} ${getTotalValue?.() === 0 ? styles.disabledPayment : ""}`}
      >
        {/* {showPayment ? ( */}
        <>
          <div className={styles.creditNote}>
            <CreditNote
              data={payment?.partialPaymentOption}
              updateStoreCredits={payment?.updateStoreCredits}
            />
          </div>
          {!showPayment ? (
            // Disabled state header
            <div className="bg-white rounded-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full flex items-center justify-center">
                  <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm leading-[normal]">
                    2
                  </span>
                </div>
                <p className="product-heading-2 text-[#000]">Payment</p>
              </div>
              <p className=".body-2 font-normal mt-3 mb-4">
                Your payment details are encrypted.
              </p>
            </div>
          ) : (
            // Enabled state header
            <div className="bg-white rounded-t-lg">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm leading-[normal]">
                  2
                </span>
                <p className="product-heading-2 text-[#000]">Payment</p>
              </div>
              <p className=".body-2 font-normal mt-3 mb-4">
                Your payment details are encrypted.
              </p>
            </div>
          )}
          {showFailedMessage && (
            <div className={styles.paymentFailedHeader}>
              <div className={styles.redSplit}></div>
              <CheckoutPaymentFailure
                paymentErrHeading={paymentErrHeading}
                paymentErrMsg={paymentErrMsg}
              ></CheckoutPaymentFailure>
            </div>
          )}
          <CheckoutPaymentContent
            payment={payment}
            loader={loader}
            handleShowFailedMessage={handleShowFailedMessage}
            onPriceDetailsClick={onPriceDetailsClick}
            breakUpValues={breakUpValues}
            removeDialogueError={hideFailedMessage}
            setCancelQrPayment={setCancelQrPayment}
            juspayErrorMessage={juspayErrorMessage}
            isCouponApplied={isCouponApplied}
            setMopPayload={setMopPayload}
            isCouponValid={isCouponValid}
            setIsCouponValid={setIsCouponValid}
            inValidCouponData={inValidCouponData}
            neftFileUpload={neftFileUpload}
            rtgsFileUpload={rtgsFileUpload}
            showPayment={showPayment}
          ></CheckoutPaymentContent>
        </>
        {/* ) : (
          <div className={styles.reviewHeaderUnselect}>
            <SvgWrapper svgSrc={"three-number"}></SvgWrapper>
            <div className={styles.title}>
              {t("resource.checkout.select_payment_method")}
            </div>
          </div>
        )} */}
      </div>

      {/* Submit Your Order Button - Desktop Only */}
      {/* {showPayment && !isMobile && (
        <div className="mt-4 body-1">
          <button
            onClick={handleSubmitOrder}
            disabled={!selectedTab || payment?.isPaymentLoading}
            style={{
              width: "320px",
              backgroundColor:
                payment?.isPaymentLoading || !payment?.selectedTab
                  ? "#CCCCCC"
                  : "#8B0000",
              color: "#FFFFFF",
              borderRadius: "4px",
              border: "none",
              cursor:
                payment?.isPaymentLoading || !payment?.selectedTab
                  ? "not-allowed"
                  : "pointer",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              height: "48px",
            }}
          >
            {payment?.isPaymentLoading ? (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {loader}
              </span>
            ) : (
              "SUBMIT YOUR ORDER >>"
            )}
          </button>
          <p
            style={{
              fontSize: "12px",
              color: "#666666",
              marginTop: "12px",
              lineHeight: "1.5",
            }}
          >
            BY CLICKING SUBMIT YOUR ORDER, YOU ARE AGREEING TO OUR{" "}
            <a href="/terms-of-use" style={{ textDecoration: "underline" }}>
              TERMS OF USE
            </a>{" "}
            AND{" "}
            <a href="/privacy-policy" style={{ textDecoration: "underline" }}>
              PRIVACY POLICY
            </a>
            .
          </p>
        </div>
      )} */}

      {/* Sticky Submit Button - Mobile Only */}
      {/* {showPayment && isMobile && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#FFFFFF",
            padding: "16px",
            boxShadow: "0 -2px 10px rgba(0, 0, 0, 0.1)",
            zIndex: 1000,
          }}
        >
          <button
            onClick={handleSubmitOrder}
            disabled={!selectedTab || payment?.isPaymentLoading}
            style={{
              width: "100%",
              height: "48px",
              backgroundColor:
                payment?.isPaymentLoading || !payment?.selectedTab
                  ? "#CCCCCC"
                  : "#8B0000",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "4px",
              cursor:
                payment?.isPaymentLoading || !payment?.selectedTab
                  ? "not-allowed"
                  : "pointer",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            {payment?.isPaymentLoading ? (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {loader}
              </span>
            ) : (
              "SUBMIT YOUR ORDER >>"
            )}
          </button>
          <p
            style={{
              fontSize: "10px",
              color: "#666666",
              marginTop: "8px",
              lineHeight: "1.4",
              textAlign: "center",
            }}
          >
            BY CLICKING SUBMIT YOUR ORDER, YOU ARE AGREEING TO OUR{" "}
            <a href="/terms-of-use" style={{ textDecoration: "underline" }}>
              TERMS OF USE
            </a>{" "}
            AND{" "}
            <a href="/privacy-policy" style={{ textDecoration: "underline" }}>
              PRIVACY POLICY
            </a>
            .
          </p>
        </div>
      )} */}
    </>
  );
}

export default CheckoutPayment;
