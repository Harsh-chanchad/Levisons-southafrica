import React, { useEffect, useState, useRef } from "react";
import CheckoutPaymentContent from "./checkout-payment-content";
import styles from "./checkout-payment.less";
import CheckoutPaymentFailure from "./checkout-payment-failure";
import { useMobile } from "../../../helper/hooks/useMobile";
import { useGlobalTranslation } from "fdk-core/utils";
import CreditNote from "./credit-note";

function CheckoutPayment({
  loader,
  payment,
  showPayment,
  showFailedMessage: showFailedMessageProp,
  setShowFailedMessage: setShowFailedMessageProp,
  breakUpValues,
  onPriceDetailsClick,
  setCancelQrPayment = () => {},
  onFailedGetCartShipmentDetails = () => {},
  isCouponApplied,
  goToPaymentStep,
  setMopPayload,
  isCouponValid,
  setIsCouponValid,
  inValidCouponData,
  neftFileUpload = () => {},
  rtgsFileUpload = () => {},
  setIsLoading,
}) {
  const { t } = useGlobalTranslation("translation");
  const [internalShowFailed, setInternalShowFailed] = useState(false);
  const [paymentErrHeading, setPaymentErrHeading] = useState("");
  const [paymentErrMsg, setPaymentErrMsg] = useState("");
  const [juspayErrorMessage, setJuspayErrorMessage] = useState(false);
  const [failureScrollRequestId, setFailureScrollRequestId] = useState(0);
  const {
    errorMessage,
    setErrorMessage,
    enableLinkPaymentOption,
    getTotalValue,
  } = payment;
  const isMobile = useMobile();
  const paymentSectionRef = useRef(null);
  const prevShowPaymentRef = useRef(false);

  const showFailedMessage =
    showFailedMessageProp !== undefined
      ? showFailedMessageProp
      : internalShowFailed;

  const setShowFailedMessage =
    setShowFailedMessageProp !== undefined
      ? setShowFailedMessageProp
      : setInternalShowFailed;

  const lastHandledScrollRequestRef = useRef(0);
  const removeFailedQueryParams = () => {
    const newUrlParams = new URLSearchParams(window.location.search);
    newUrlParams.delete("failed");
    newUrlParams.delete("error");
    const queryString = newUrlParams.toString();

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${queryString ? `?${queryString}` : ""}`,
    );
  };

  // Scroll to payment when entering step 3 (same behavior as step 1→2)
  useEffect(() => {
    if (showPayment && !prevShowPaymentRef.current) {
      prevShowPaymentRef.current = true;
      paymentSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
    if (!showPayment) {
      prevShowPaymentRef.current = false;
    }
  }, [showPayment]);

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
      goToPaymentStep();
      handleShowFailedMessage({
        failed: true,
        paymentErrMsg: urlParams?.get("error"),
      });
      onFailedGetCartShipmentDetails();
      setJuspayErrorMessage(true);
    }
  }, [errorMessage]);

  useEffect(() => {
    if (!showPayment || !showFailedMessage || failureScrollRequestId === 0) {
      return;
    }

    if (lastHandledScrollRequestRef.current === failureScrollRequestId) {
      return;
    }

    lastHandledScrollRequestRef.current = failureScrollRequestId;

    const timeoutId = setTimeout(() => {
      paymentSectionRef.current?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    }, 120);

    return () => clearTimeout(timeoutId);
  }, [showPayment, showFailedMessage, failureScrollRequestId]);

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
      setFailureScrollRequestId((prev) => prev + 1);
      setShowFailedMessage(true);
      setPaymentErrHeading(errObj?.paymentErrHeading || "");
      setPaymentErrMsg(errObj?.paymentErrMsg || "");
    }
  };

  const hideFailedMessage = () => {
    setShowFailedMessage(false);
    setPaymentErrHeading("");
    setPaymentErrMsg("");
    setErrorMessage("");
    removeFailedQueryParams();
  };

  return (
    <>
      <div
        ref={paymentSectionRef}
        className={`${styles.paymentContainer} ${!showPayment ? styles.disabledPaymentState : ""} ${enableLinkPaymentOption ? styles.unsetMarginTop : ""} ${getTotalValue?.() === 0 ? styles.disabledPayment : ""}`}
      >
        <div className={styles.creditNote}>
          <CreditNote
            data={payment?.partialPaymentOption}
            updateStoreCredits={payment?.updateStoreCredits}
          />
        </div>
        {!showPayment ? (
          // Disabled state header
          <div
            className={`${styles.paymentHeaderCard} ${styles.paymentHeaderCardDisabled}`}
          >
            <div className={styles.paymentHeaderRow}>
              <div className={styles.stepOuter}>
                <span className={styles.stepNumber}>3</span>
              </div>
              <p className={styles.paymentTitle}>Payment Methods</p>
            </div>
            <p className={styles.encryptedMessageInline}>
              Your payment details are encrypted.
            </p>
          </div>
        ) : (
          // Enabled state header
          <div
            className={`${styles.paymentHeaderCard} ${styles.paymentHeaderCardTop}`}
          >
            <div className={styles.paymentHeaderRow}>
              <span className={styles.stepNumber}>3</span>
              <p className={styles.paymentTitle}>Payment</p>
            </div>
            <p className={styles.encryptedMessageInline}>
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
          setIsLoading={setIsLoading}
        ></CheckoutPaymentContent>
      </div>
    </>
  );
}

export default CheckoutPayment;
