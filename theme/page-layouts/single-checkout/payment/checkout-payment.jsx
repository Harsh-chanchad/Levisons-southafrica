import React, { useEffect, useState } from "react";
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
  breakUpValues,
  onPriceDetailsClick,
  setCancelQrPayment = () => { },
  onFailedGetCartShipmentDetails = () => { },
  isCouponApplied,
  redirectPaymentOptions,
  setMopPayload,
  isCouponValid,
  setIsCouponValid,
  inValidCouponData,
  neftFileUpload = () => { },
  rtgsFileUpload = () => { },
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
  } = payment;
  const isMobile = useMobile();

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
      <div className={`${styles.paymentContainer} ${!showPayment ? styles.disabledPaymentState : ""} ${enableLinkPaymentOption ? styles.unsetMarginTop : ""} ${getTotalValue?.() === 0 ? styles.disabledPayment : ""}`}>
        <div className={styles.creditNote}>
          <CreditNote
            data={payment?.partialPaymentOption}
            updateStoreCredits={payment?.updateStoreCredits}
          />
        </div>
        {!showPayment ? (
          // Disabled state header
          <div className={`${styles.paymentHeaderCard} ${styles.paymentHeaderCardDisabled}`} >
            <div className={styles.paymentHeaderRow}>
              <div className={styles.stepOuter}>
                <span className={styles.stepNumber}>3</span>
              </div>
              <p className={styles.paymentTitle}>Payment</p>
            </div>
            <p className={styles.encryptedMessageInline}>
              Your payment details are encrypted.
            </p>
          </div>
        ) : (
          // Enabled state header
          <div className={`${styles.paymentHeaderCard} ${styles.paymentHeaderCardTop}`} >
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
        ></CheckoutPaymentContent>
      </div>
    </>
  );
}

export default CheckoutPayment;
