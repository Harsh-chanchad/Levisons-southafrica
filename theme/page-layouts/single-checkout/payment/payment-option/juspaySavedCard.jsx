import React, { useEffect, useState } from "react";
import styles from "../checkout-payment-content.less";

const JuspaySavedCard = ({
  merchantId,
  orderId,
  paymentOption,
  cardToken,
  cardIsin,
  juspayInstance,
}) => {
  const [cvvError, setCvvError] = useState({
    error: false,
    message: "",
  });

  const handleSuccess = (status) => {
    console.log("Payment successful:", status);
  };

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
    console.log("Iframe event:", {
      target_element: event.target_element,
      valid: event.valid,
      empty: event.empty,
      card_brand: event.card_brand,
    });

    // Handle CVV validation
    if (event.target_element === "security_code") {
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
            console.log("Tokenization successful:", response);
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
    <div className="mt-3">
      <form className="juspay_inline_form" id="payment_form_saved">
        <input type="hidden" className="merchant_id" value={merchantId} />
        <input type="hidden" className="order_id" value={orderId} />
        <input type="hidden" className="card_token" value={cardToken} />
        <input type="hidden" className="card_isin" value={cardIsin} />

        <div className="">
          <div
            className="security_code_div_saved"
            style={{ width: "150px", height: "44px" }}
          ></div>
          {cvvError.error && (
            <div className="text-red-500 text-sm mt-1">{cvvError.message}</div>
          )}
        </div>

        <input type="hidden" className="redirect" value="true" />
        <input type="hidden" className="payment_channel" value="WEB" />

        <div className="w-full">
          <button
            type="submit"
            id="saved_card_pay_btn"
            className={`${styles.paymentBtn} font-medium !bg-brand-color hover:opacity-90`}
            // className="bg-black font-bold text-white rounded text-sm w-full"
            style={{ padding: "14px 16px" }}
          >
            Pay now
          </button>
        </div>
      </form>
    </div>
  );
};

export default JuspaySavedCard;
