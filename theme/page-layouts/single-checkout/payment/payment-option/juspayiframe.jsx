import React, { useEffect, useRef, useState } from "react";
import styles from "../checkout-payment-content.less";

const JuspayIframe = ({
  showJuspayForm,
  orderId,
  merchantId,
  paymentOption,
  juspayInstance,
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
        console.log("Juspay already initialized, skipping...");
        return;
      }

      try {
        juspayForm.current = juspayInstance.Setup({
          payment_form: "#payment_form",
          success_handler: (status) => {
            console.log("Payment Success: ", status);
          },
          error_handler: (error_code, error_message) => {
            console.error("Payment Error: ", error_code, error_message);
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
                if (event.type === "onready") {
                  setErrorCallBackFunc(
                    "cardNumber",
                    false,
                    "Card Number can not be empty"
                  );
                } else if (event.empty) {
                  if (event.type === "focus") {
                    setErrorCallBackFunc("cardNumber", false, "");
                  } else if (event.type === "blur") {
                    setErrorCallBackFunc(
                      "cardNumber",
                      true,
                      "Card Number can not be empty"
                    );
                  }
                } else if (event.valid) {
                  if (juspayForm.current) {
                    juspayForm.current.get_card_fingerprint({
                      success_handler: function (response) {
                        setErrorCallBackFunc("cardNumber", false, "");
                      },
                      error_handler: function (response) {
                        if (event.valid) {
                          setErrorCallBackFunc("cardNumber", false, "");
                        } else if (event.type === "blur") {
                          setErrorCallBackFunc(
                            "cardNumber",
                            true,
                            "Please enter valid card number"
                          );
                        }
                      },
                    });
                  } else {
                    setErrorCallBackFunc("cardNumber", false, "");
                  }
                } else if (event.partially_valid) {
                  if (event.type === "blur") {
                    setErrorCallBackFunc(
                      "cardNumber",
                      true,
                      "Please enter valid card number"
                    );
                  } else {
                    setErrorCallBackFunc("cardNumber", false, "");
                  }
                } else {
                  if (event.empty) {
                    setErrorCallBackFunc("cardNumber", false, "");
                  } else {
                    setErrorCallBackFunc(
                      "cardNumber",
                      true,
                      "Please enter valid card number"
                    );
                  }
                }
                break;

              case "name_on_card":
                if (event.type === "onready") {
                  setErrorCallBackFunc(
                    "cardName",
                    false,
                    "Card Name can not be empty"
                  );
                } else if (event.type === "focus") {
                  setErrorCallBackFunc("cardName", false, "");
                } else if (event.empty && event.type === "blur") {
                  setErrorCallBackFunc(
                    "cardName",
                    true,
                    "Card holder name can not be empty"
                  );
                } else if (!event.empty) {
                  setErrorCallBackFunc("cardName", false, "");
                }
                break;

              case "card_exp_month":
                if (event.type === "onready") {
                  setErrorCallBackFunc(
                    "mm",
                    false,
                    "Please enter valid card expiry"
                  );
                } else if (event.type === "focus") {
                  setErrorCallBackFunc("mm", false, "");
                } else if (event.valid || event.expiry_valid) {
                  setErrorCallBackFunc("mm", false, "");
                } else if (!event.expiry_valid) {
                  if (event.empty && event.type !== "blur") {
                    setErrorCallBackFunc("mm", false, "");
                  } else if (event.type === "blur") {
                    setErrorCallBackFunc(
                      "mm",
                      true,
                      "Please enter valid card expiry"
                    );
                  } else {
                    setErrorCallBackFunc("mm", false, "");
                  }
                }
                break;

              case "card_exp_year":
                if (event.type === "onready") {
                  setErrorCallBackFunc(
                    "yy",
                    false,
                    "Please enter valid card expiry"
                  );
                } else if (event.type === "focus") {
                  setErrorCallBackFunc("yy", false, "");
                } else if (event.valid) {
                  if (event.expiry_valid) {
                    setErrorCallBackFunc("yy", false, "");
                  } else {
                    setErrorCallBackFunc(
                      "yy",
                      true,
                      "Please enter valid card expiry"
                    );
                  }
                } else if (event.expiry_valid) {
                  setErrorCallBackFunc("yy", false, "");
                } else if (!event.expiry_valid) {
                  if (event.empty && event.type !== "blur") {
                    setErrorCallBackFunc("yy", false, "");
                  } else if (event.type === "blur") {
                    setErrorCallBackFunc(
                      "yy",
                      true,
                      "Please enter valid card expiry"
                    );
                  } else {
                    setErrorCallBackFunc("yy", false, "");
                  }
                }
                break;

              case "security_code":
                if (event.type === "onready") {
                  setErrorCallBackFunc("cvv", false, "CVV can not be empty");
                } else if (event.valid) {
                  setErrorCallBackFunc("cvv", false, "");
                } else {
                  if (event.type === "focus") {
                    setErrorCallBackFunc("cvv", false, "");
                  } else if (event.type === "blur") {
                    setErrorCallBackFunc(
                      "cvv",
                      true,
                      "Please enter correct CVV"
                    );
                  } else if (event.type === "keyup") {
                    setErrorCallBackFunc("cvv", false, "");
                  } else if (event.empty) {
                    setErrorCallBackFunc("cvv", true, "CVV can not be empty");
                  } else {
                    setErrorCallBackFunc("cvv", false, "");
                  }
                }
                break;
            }
          },
        });

        juspayInitialized.current = true;
        console.log("Juspay initialized successfully");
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
      <form className="juspay_inline_form" id="payment_form">
        <input type="hidden" className="merchant_id" value={merchantId} />
        <input type="hidden" className="order_id" value={orderId} />

        <div className="mb-3">
          {/* <label className="block text-sm text-gray-600 mb-2">
            * Card number (1234 5678 9012 3456)
          </label> */}
          <div className="card_number_div border border-gray-300 rounded px-4 py-3 bg-white focus-within:border-black transition-colors"></div>
          {errors.cardNumber.error && (
            <div className="text-red-500 text-sm mt-1">
              {errors.cardNumber.message}
            </div>
          )}
        </div>

        <div className="mb-3">
          {/* <label className="block text-sm text-gray-600 mb-2">
            * Cardholder Name (Ex: J.Smith)
          </label> */}
          <div className="name_on_card_div border border-gray-300 rounded px-4 py-3 bg-white focus-within:border-black transition-colors"></div>
          {errors.cardName.error && (
            <div className="text-red-500 text-sm mt-1">
              {errors.cardName.message}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="w-full">
            {/* <label className="block text-sm text-gray-600 mb-2">
              * Expiry (MM)
            </label> */}
            <div className="card_exp_month_div w-full border border-gray-300 rounded px-4 py-3 bg-white focus-within:border-black transition-colors"></div>
          </div>
          <div className="w-full">
            {/* <label className="block text-sm text-gray-600 mb-2">
              * Expiry (YY)
            </label> */}
            <div className="card_exp_year_div w-full border border-gray-300 rounded px-4 py-3 bg-white focus-within:border-black transition-colors"></div>
          </div>
        </div>
        {(errors.mm.error || errors.yy.error) && (
          <div className="text-red-500 text-sm -mt-2 mb-3">
            {errors.mm.error ? errors.mm.message : errors.yy.message}
          </div>
        )}

        <div className="mb-3" style={{ maxWidth: "150px" }}>
          {/* <label className="block text-sm text-gray-600 mb-2">* CVC/CVV</label> */}
          <div className="security_code_div border border-gray-300 rounded px-4 py-3 bg-white focus-within:border-black transition-colors"></div>
          {errors.cvv.error && (
            <div className="text-red-500 text-sm mt-1">
              {errors.cvv.message}
            </div>
          )}
        </div>

        <div className="mb-3 flex items-center">
          <input
            type="checkbox"
            id="saveCard"
            className="juspay_locker_save w-4 h-4 border-gray-300 rounded"
          />
          <label htmlFor="saveCard" className="text-sm ml-2 text-gray-700">
            Save this card
          </label>
        </div>

        <input type="hidden" className="redirect" value="true" />
        <input type="hidden" className="payment_channel" value="WEB" />

        <div className="flex justify-start">
          <button
            type="submit"
            id="common_pay_btn"
            className={styles.paymentBtn}
          >
            Pay now
          </button>
        </div>
      </form>
    </div>
  );
};

export default JuspayIframe;
