import React, { useEffect, useRef, useState } from "react";
import styles from "../checkout-payment-content.less";

const JuspayIframe = ({
  showJuspayForm,
  orderId,
  merchantId,
  paymentOption,
  juspayInstance,
  setIsLoading,
}) => {
  const [errors, setErrors] = useState({
    cardNumber: { error: false, message: "" },
    cardName: { error: false, message: "" },
    mm: { error: false, message: "" },
    yy: { error: false, message: "" },
    cvv: { error: false, message: "" },
  });

  const juspayInitialized = useRef(false);
  const juspayForm = useRef(null);

  // Track field validity state from Juspay callbacks
  const fieldValidity = useRef({
    cardNumber: { isEmpty: true, isValid: false },
    cardName: { isEmpty: true, isValid: false },
    mm: { isEmpty: true, isValid: false },
    yy: { isEmpty: true, isValid: false },
    cvv: { isEmpty: true, isValid: false },
  });

  const setErrorCallBackFunc = (field, hasError, message) => {
    setErrors((prev) => ({
      ...prev,
      [field]: {
        error: hasError,
        message: message,
      },
    }));
  };

  useEffect(() => {
    const initJuspay = async () => {
      if (!juspayInstance) {
        console.warn("Juspay not available yet");
        return;
      }

      if (juspayInitialized.current) {
        return;
      }

      try {
        juspayForm.current = juspayInstance.Setup({
          payment_form: "#payment_form",
          success_handler: () => {},
          error_handler: (error_code, error_message) => {
            console.error("Payment Error: ", error_code, error_message);
            setIsLoading(false);
          },
          customer: {
            customer_id: paymentOption?.data?.customer_id,
            client_auth_token: paymentOption?.data?.client_auth_token,
          },
          iframe_elements: {
            card_number: {
              container: ".card_number_div",
              attributes: {
                placeholder: "Card number (1234 5678 9012 3456)",
              },
            },
            name_on_card: {
              container: ".name_on_card_div",
              attributes: {
                placeholder: "Cardholder Name (Ex: J.Smith)",
              },
            },
            card_exp_month: {
              container: ".card_exp_month_div",
              attributes: {
                placeholder: "MM",
              },
            },
            card_exp_year: {
              container: ".card_exp_year_div",
              attributes: {
                placeholder: "YY",
              },
            },
            security_code: {
              container: ".security_code_div",
              attributes: {
                placeholder: "CVV",
              },
            },
          },
          auto_tab_enabled: true,
          auto_tab_from_card_number: "name_on_card",
          tokenize_support: true,
          styles: {
            "input::placeholder": {
              color: "gray",
            },
            "input:focus": {
              outline: "none",
            },
          },
          iframe_element_callback: (event) => {
            switch (event.target_element) {
              case "card_number":
                fieldValidity.current.cardNumber = {
                  isEmpty: event.empty,
                  isValid: event.valid,
                };
                // Clear error when field becomes valid
                if (!event.empty && event.valid) {
                  setErrorCallBackFunc("cardNumber", false, "");
                }
                break;

              case "name_on_card":
                const isNameEmpty = event.empty !== false;
                fieldValidity.current.cardName = {
                  isEmpty: isNameEmpty,
                  isValid: !isNameEmpty,
                };
                // Clear error when field is filled
                if (!isNameEmpty) {
                  setErrorCallBackFunc("cardName", false, "");
                }
                break;

              case "card_exp_month":
                fieldValidity.current.mm = {
                  isEmpty: event.empty,
                  isValid: event.valid || event.expiry_valid,
                };
                // Clear error when field becomes valid
                if (!event.empty && (event.valid || event.expiry_valid)) {
                  setErrorCallBackFunc("mm", false, "");
                }
                break;

              case "card_exp_year":
                fieldValidity.current.yy = {
                  isEmpty: event.empty,
                  isValid: event.valid && event.expiry_valid,
                };
                // Clear error when field becomes valid
                if (!event.empty && event.valid && event.expiry_valid) {
                  setErrorCallBackFunc("yy", false, "");
                }
                break;

              case "security_code":
                fieldValidity.current.cvv = {
                  isEmpty: event.empty,
                  isValid: event.valid,
                };
                // Clear error when field becomes valid
                if (!event.empty && event.valid) {
                  setErrorCallBackFunc("cvv", false, "");
                }
                break;
            }
          },
        });

        juspayInitialized.current = true;
      } catch (error) {
        console.error("Error initializing Juspay:", error);
      }
    };

    if (juspayInstance && showJuspayForm) {
      initJuspay();
    }
  }, [juspayInstance, showJuspayForm]);

  return (
    <div className="mt-4 rounded-lg tablet:p-6 p-3 bg-white">
      <form
        className="juspay_inline_form"
        id="payment_form"
        onSubmit={(e) => {
          const isCardNumberInvalid = fieldValidity.current.cardNumber.isEmpty;
          const isCardNameInvalid = fieldValidity.current.cardName.isEmpty;
          const isMonthInvalid =
            fieldValidity.current.mm.isEmpty ||
            !fieldValidity.current.mm.isValid;
          const isYearInvalid =
            fieldValidity.current.yy.isEmpty ||
            !fieldValidity.current.yy.isValid;
          const isCvvInvalid =
            fieldValidity.current.cvv.isEmpty ||
            !fieldValidity.current.cvv.isValid;

          const hasValidationError =
            isCardNumberInvalid ||
            isCardNameInvalid ||
            isMonthInvalid ||
            isYearInvalid ||
            isCvvInvalid;

          if (hasValidationError) {
            e.preventDefault();
          }
          if (isCardNumberInvalid) {
            setErrorCallBackFunc(
              "cardNumber",
              true,
              "Card Number can not be empty",
            );
          }
          if (isCardNameInvalid) {
            setErrorCallBackFunc(
              "cardName",
              true,
              "Card holder name can not be empty",
            );
          }
          if (isMonthInvalid) {
            setErrorCallBackFunc("mm", true, "Please enter valid card expiry");
          }
          if (isYearInvalid) {
            setErrorCallBackFunc("yy", true, "Please enter valid card expiry");
          }
          if (isCvvInvalid) {
            setErrorCallBackFunc("cvv", true, "CVV can not be empty");
          }
          if (!hasValidationError) {
            setTimeout(() => setIsLoading(true), 80);
          }
        }}
      >
        <input type="hidden" className="merchant_id" value={merchantId} />
        <input type="hidden" className="order_id" value={orderId} />

        <div className={styles.juspayFieldBlock}>
          <div className={`card_number_div ${styles.juspayFieldFrame}`}></div>
          {errors.cardNumber.error && (
            <div className={styles.juspayFieldError}>
              {errors.cardNumber.message}
            </div>
          )}
        </div>

        <div className={styles.juspayFieldBlock}>
          <div className={`name_on_card_div ${styles.juspayFieldFrame}`}></div>
          {errors.cardName.error && (
            <div className={styles.juspayFieldError}>
              {errors.cardName.message}
            </div>
          )}
        </div>

        <div className={styles.juspayInlineSection}>
          <div className={styles.expiryRow}>
            <div className={styles.expiryColumn}>
              <div
                className={`card_exp_month_div ${styles.juspayFieldFrame}`}
              ></div>
            </div>
            <div className={styles.expiryColumn}>
              <div
                className={`card_exp_year_div ${styles.juspayFieldFrame}`}
              ></div>
            </div>
          </div>
          {(errors.mm.error || errors.yy.error) && (
            <div className={styles.expiryError}>
              {errors.mm.error ? errors.mm.message : errors.yy.message}
            </div>
          )}

          <div className={styles.securityCodeWrap}>
            <div
              className={`security_code_div ${styles.juspayFieldFrame}`}
            ></div>
            {errors.cvv.error && (
              <div className={styles.juspayFieldError}>
                {errors.cvv.message}
              </div>
            )}
          </div>

          <div className={styles.saveCardRow}>
            <input
              type="checkbox"
              id="saveCard"
              className={`juspay_locker_save ${styles.saveCardCheckbox}`}
            />
            <label htmlFor="saveCard" className={styles.saveCardLabel}>
              Save this card
            </label>
          </div>

          <input type="hidden" className="redirect" value="true" />
          <input type="hidden" className="payment_channel" value="WEB" />

          <div className={styles.payButtonRow}>
            <button
              type="submit"
              id="common_pay_btn"
              className={styles.paymentBtn}
            >
              Pay now
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default JuspayIframe;
