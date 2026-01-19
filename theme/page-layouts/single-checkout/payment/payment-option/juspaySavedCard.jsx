import React, { useEffect } from "react";

const JuspaySavedCard = ({
  merchantId,
  orderId,
  paymentOption,
  cardToken,
  cardIsin,
  juspayInstance,
}) => {
  const handleSuccess = (status) => {
    console.log("Payment successful:", status);
  };

  const handleError = (
    error_code,
    error_message,
    bank_error_code,
    bank_error_message,
    gateway_id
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
                placeholder: "CVV",
              },
            },
          },
          styles: {
            "input::placeholder": {
              color: "gray",
            },
            "input:focus": {
              outline: "none",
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
    <div className="mt-4">
      <form className="juspay_inline_form" id="payment_form_saved">
        <input type="hidden" className="merchant_id" value={merchantId} />
        <input type="hidden" className="order_id" value={orderId} />
        <input type="hidden" className="card_token" value={cardToken} />
        <input type="hidden" className="card_isin" value={cardIsin} />

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Enter CVV</label>
          <div className="security_code_div_saved border rounded p-3"></div>
        </div>

        <input type="hidden" className="redirect" value="true" />
        <input type="hidden" className="payment_channel" value="WEB" />

        <button
          type="submit"
          className="w-full bg-black text-white py-3 rounded font-semibold hover:bg-gray-800 transition"
        >
          Pay now
        </button>
      </form>
    </div>
  );
};

export default JuspaySavedCard;
