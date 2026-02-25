import React, { useEffect, useRef } from "react";
import { IMaskInput } from "react-imask";
import styles from "./checkout-payment-content.less";
import Modal from "../../../components/core/modal/modal";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";
import { useGlobalTranslation } from "fdk-core/utils";

function CardForm({
  cardNumberRef,
  handleNewCardNumberChange,
  cardNumberError,
  CREDIT_CARD_MASK,
  cardExpiryDate,
  handleNewCardExpiryChange,
  cardExpiryError,
  cvvNumber,
  keypressCvv,
  cardCVVError,
  loggedIn,
  isCardSecure,
  handleNewCardSaveState,
  openGuidelinesModal,
  setOpenGuidelinesModal,
  cardNumber,
  handleCardNumberPaste,
  validateCardNumber,
  validateCardExpiryDate,
  handleCvvNumberInput,
  validateCvv,
  cardDetailsData,
  isTablet,
  isCvvInfo,
  handleCvvInfo,
  validateCardDetails,
  setCardValidity,
  resetCardValidationErrors,
  enableLinkPaymentOption,
}) {
  const { t } = useGlobalTranslation("translation");
  const isFormatterSet = useRef(false);

  useEffect(() => {
    if (!isFormatterSet.current) {
      isFormatterSet.current = true;
      resetCardValidationErrors();
      const parentEl = document.getElementById("card-validation");
      const element = document.getElementById("card-number");
      if (parentEl && element) {
        validateCardDetails(parentEl, element, setCardValidity);
      }
    }
  }, []);

  const CvvInfo = () => {
    return (
      <div className={styles.cvvInfoContainer}>
        <div className={styles.cvvInfo}>
          {!isTablet && isCvvInfo ? (
            <SvgWrapper
              svgSrc="paymentTooltipArrow"
              className={styles.upArrowMark}
            />
          ) : (
            <span
              onClick={() => handleCvvInfo(false)}
              className={styles.crossMobile}
            >
              {" "}
              <SvgWrapper svgSrc="closeBold" />{" "}
            </span>
          )}
          {cardDetailsData &&
            (!cardDetailsData.card_brand ||
              (cardDetailsData.card_brand &&
                cardDetailsData.card_brand !== "American Express")) && (
              <div className={styles.type}>
                <p className={styles.title}>
                  {t("resource.checkout.what_is_cvv_number")}
                </p>
                <p className={styles.desc}>
                  {t("resource.checkout.cvv_description")}
                </p>
                <div className={styles.cvImage}>
                  <SvgWrapper svgSrc="non-amex-card-cvv" />
                </div>
              </div>
            )}
          {cardDetailsData &&
            (!cardDetailsData.card_brand ||
              (cardDetailsData.card_brand &&
                cardDetailsData.card_brand === "American Express")) && (
              <div className={styles.type}>
                <p className={styles.title}>
                  {t("resource.checkout.have_american_express_card")}
                </p>
                <p className={styles.desc}>
                  {t("resource.checkout.amex_cvv_description")}
                </p>
                <div className={styles.cvImage}>
                  <SvgWrapper svgSrc="amex-card-cvv" />
                </div>
              </div>
            )}
        </div>
      </div>
    );
  };

  return (
    <>
      <p className="text-[12px] text-[#666666] leading-[1.4] mb-4">
        All fields are required unless marked otherwise.
      </p>
      <div
        className={`${styles.newCard} ${enableLinkPaymentOption && loggedIn ? styles.addPaddingBottom : ""}`}
        id="card-validation"
      >
        <div className={`${styles.cardInputWrapper} ${styles.cardNumberBox}`}>
          <IMaskInput
            mask={CREDIT_CARD_MASK[CREDIT_CARD_MASK.length - 1].mask}
            placeholder="1234 5678 9012 3456"
            className={`${cardNumberError ? styles.error : ""} ${styles.cardNumber}`}
            id="card-number"
            value={cardNumber}
            onAccept={handleNewCardNumberChange}
            onPaste={handleCardNumberPaste}
            onBlur={validateCardNumber}
            ref={cardNumberRef}
            dir="ltr"
          />
          {cardDetailsData && cardDetailsData.logo && (
            <img src={cardDetailsData.logo} className={styles.cardNetwork} />
          )}
        </div>
        {cardNumberError && (
          <div className={styles.formError}>{cardNumberError}</div>
        )}
        <div
          className={`${styles.cardDateCvvWrapper} ${!loggedIn ? styles.marginBottom : ""}`}
        >
          <div className={styles.cardInputWrapper}>
            <IMaskInput
              value={cardExpiryDate}
              onAccept={handleNewCardExpiryChange}
              mask="MM{/}YY"
              blocks={{
                MM: {
                  mask: IMask.MaskedRange,
                  from: 1,
                  to: 12,
                },
                YY: {
                  mask: IMask.MaskedRange,
                  from: 0,
                  to: 99,
                },
              }}
              unmask={true}
              definitions={{
                "/": {
                  mask: "/",
                },
              }}
              placeholder={`${t("resource.checkout.expiry_date")}*`}
              className={`${cardExpiryError ? styles.error : ""} ${styles.cardExpiry}`}
              onBlur={validateCardExpiryDate}
              style={{
                borderBottomLeftRadius: "8px",
                borderTopLeftRadius: "0",
                borderTopRightRadius: "0",
                borderTop: "none",
                borderRight: "none",
              }}
            />
            {cardExpiryError && (
              <div className={styles.formError}>{cardExpiryError}</div>
            )}
          </div>
          <div className={styles.cardInputWrapper} dir="ltr">
            <input
              value={cvvNumber}
              type="password"
              onKeyPress={keypressCvv}
              maxLength="4"
              placeholder={`${t("resource.checkout.cvv")}*`}
              className={`${cardCVVError ? styles.error : ""} ${styles.cardCvv}`}
              onChange={handleCvvNumberInput}
              onBlur={validateCvv}
              style={{
                borderBottomRightRadius: "8px",
                borderTopRightRadius: "0",
                borderTopLeftRadius: "0",
                borderTop: "none",
                // borderLeft: "none",
              }}
            />
            <div
              className={`${styles.cvvContainer} ${styles.cvv}`}
              onMouseEnter={() => {
                if (!isTablet) {
                  handleCvvInfo(true);
                }
              }}
              onMouseLeave={() => {
                if (!isTablet) {
                  handleCvvInfo(false);
                }
              }}
            >
              <SvgWrapper
                svgSrc="cvv"
                className={`${styles.cvv}`}
                onClick={() => handleCvvInfo(true)}
              />
              {!isTablet && isCvvInfo && <CvvInfo />}
            </div>
            {(cvvNumber || cardCVVError) && (
              <span
                className={`${styles.inputName} ${cardCVVError ? styles.errorInputName : ""}`}
              >
                {t("resource.checkout.cvv")}
                <span className={styles.required}>*</span>
              </span>
            )}
            {cardCVVError && (
              <div className={styles.formError}>{cardCVVError}</div>
            )}
          </div>
        </div>
        {/* Save for Next Payment Checkbox - Figma Design */}
        {loggedIn && !enableLinkPaymentOption && (
          <div className={styles.rbiGuidelines}>
            <label htmlFor="terms">
              <input
                type="checkbox"
                id="terms"
                name="terms"
                checked={isCardSecure}
                onChange={handleNewCardSaveState}
              />
            </label>
            <div className={styles.rbiGuidelinesText}>
              Save for my next payment
            </div>
            <span className={styles.infoIcon}>
              <SvgWrapper
                onClick={() => {
                  setOpenGuidelinesModal(true);
                }}
                svgSrc="info-grey"
              />
            </span>
            <Modal
              isOpen={openGuidelinesModal}
              containerClassName={styles.rbiGuidelinesModal}
              closeDialog={() => {
                setOpenGuidelinesModal(false);
              }}
              title={(() => {
                return (
                  <div style={{ display: "flex", padding: "8px" }}>
                    <SvgWrapper svgSrc="card-payment" />
                    <span
                      style={{ paddingInlineStart: "8px", fontSize: "14px" }}
                    >
                      {t("resource.checkout.improve_your_card_security")}
                    </span>
                  </div>
                );
              })()}
            >
              <div className={styles.rbiGuidelinesContent}>
                <ul>
                  <li className="fontBody">
                    {t("resource.checkout.card_consent_request_1")}
                  </li>
                  <li className="fontBody">
                    {t("resource.checkout.card_consent_request_2")}
                  </li>
                </ul>
              </div>
            </Modal>
          </div>
        )}
        {/* Billing Address Same as Shipping Checkbox - Figma Design */}
        <div className="flex items-start gap-2 mt-1">
          <input
            type="checkbox"
            id="billing-same"
            defaultChecked={true}
            className=" accent-black cursor-pointer"
          />
          <label
            htmlFor="billing-same"
            className="text-[12px] text-black cursor-pointer"
          >
            Billing Address Same as Shipping
          </label>
        </div>
      </div>

      {isCvvInfo && isTablet && (
        <Modal isOpen={isCvvInfo} hideHeader={true}>
          <CvvInfo />
        </Modal>
      )}
    </>
  );
}

export default CardForm;
