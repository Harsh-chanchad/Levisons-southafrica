import React, { useEffect, useRef, useState } from "react";
import styles from "../checkout-payment-content.less";

const JuspaySavedCard = ({
  merchantId,
  orderId,
  cardToken,
  cardIsin,
  juspayInstance,
  setIsLoading,
}) => {
  const [cvvError, setCvvError] = useState({
    error: false,
    message: "",
  });
  const cvvValidity = useRef({ isEmpty: true, isValid: false });

  const handleSuccess = (status) => {};

  const handleError = (
    error_code,
    error_message,
    bank_error_code,
    bank_error_message,
    gateway_id,
  ) => {
    console.error("Payment failed:", {
      error_code,
      error_message,
      bank_error_code,
      bank_error_message,
      gateway_id,
    });
  };

  const handleIframeCallback = (event) => {
    // Handle CVV validation
    if (event.target_element === "security_code") {
      cvvValidity.current = {
        isEmpty: event.empty !== false,
        isValid: !!event.valid,
      };
      if (event.type === "onready") {
        setCvvError({ error: false, message: "" });
      } else if (event.valid) {
        setCvvError({ error: false, message: "" });
      } else {
        if (event.type === "focus") {
          setCvvError({ error: false, message: "" });
        } else if (event.type === "blur") {
          setCvvError({ error: true, message: "Please enter correct CVV" });
        } else if (event.type === "keyup") {
          setCvvError({ error: false, message: "" });
        } else if (event.empty) {
          setCvvError({ error: true, message: "CVV can not be empty" });
        } else {
          setCvvError({ error: false, message: "" });
        }
      }
    }
  };

  useEffect(() => {
    const initializeJuspay = async () => {
      if (!juspayInstance) {
        console.warn("Juspay not available yet");
        return;
      }

      try {
        const juspayForm = juspayInstance.Setup({
          payment_form: "#payment_form_saved",
          success_handler: handleSuccess,
          error_handler: handleError,
          iframe_elements: {
            security_code: {
              container: ".security_code_div_saved",
              attributes: {
                placeholder: "CVC/CVV",
              },
            },
          },
          styles: {
            input: {
              "font-size": "14px",
              padding: "12px",
              border: "1px solid #d1d5db",
              "border-radius": "4px",
              width: "100%",
            },
            "input::placeholder": {
              color: "#9ca3af",
            },
            "input:focus": {
              outline: "none",
              "border-color": "#000000",
            },
          },
          iframe_element_callback: handleIframeCallback,
        });

        juspayForm.tokenize({
          success_handler: (response) => {
            if (response.start_payment) {
              response.start_payment();
            }
          },
          error_handler: (response) => {
            console.error("Tokenization failed:", response);
          },
        });
      } catch (error) {
        console.error("Error initializing Juspay:", error);
      }
    };

    if (juspayInstance) {
      initializeJuspay();
    }
  }, [juspayInstance]);

  return (
    <div className={styles.savedCardFormSection}>
      <form
        className="juspay_inline_form"
        id="payment_form_saved"
        onSubmit={(e) => {
          const isCvvInvalid =
            cvvValidity.current.isEmpty || !cvvValidity.current.isValid;

          if (isCvvInvalid) {
            e.preventDefault();
            setCvvError({
              error: true,
              message: cvvValidity.current.isEmpty
                ? "CVV can not be empty"
                : "Please enter correct CVV",
            });
            return;
          }

          setTimeout(() => setIsLoading(true), 80);
        }}
      >
        <input type="hidden" className="merchant_id" value={merchantId} />
        <input type="hidden" className="order_id" value={orderId} />
        <input type="hidden" className="card_token" value={cardToken} />
        <input type="hidden" className="card_isin" value={cardIsin} />

        <div className={styles.savedCardSecurityCodeWrap}>
          <div
            className={`security_code_div_saved ${styles.savedCardSecurityCodeBox}`}
          ></div>
          {cvvError.error && (
            <div className={styles.savedCardCvvError}>{cvvError.message}</div>
          )}
        </div>

        <input type="hidden" className="redirect" value="true" />
        <input type="hidden" className="payment_channel" value="WEB" />

        <div className={styles.savedCardPayButtonContainer}>
          <button
            type="submit"
            id="saved_card_pay_btn"
            className={`${styles.paymentBtn} ${styles.savedCardPayButton}`}
          >
            Pay now
          </button>
        </div>
      </form>
    </div>
  );
};

export default JuspaySavedCard;
