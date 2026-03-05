import React, { useEffect, useState } from "react";
import Loader from "../../../../components/loader/loader";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";

const ApplePayButton = ({ data, paymentOption }) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isSecureContext, setIsSecureContext] = useState(false);
  const [isApplePayAvailable, setIsApplePayAvailable] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!window.isSecureContext) {
      setError("Apple Pay requires a secure context (HTTPS)");
      return;
    }
    setIsSecureContext(true);

    const checkApplePayAvailability = () => {
      if (window.ApplePaySession && ApplePaySession.canMakePayments()) {
        setIsApplePayAvailable(true);
        setError(null);
      } else {
        setError("Apple Pay is not available on this device");
      }
    };

    const loadApplePayScript = () => {
      if (document.querySelector('script[src*="apple-pay-sdk.js"]')) {
        setIsScriptLoaded(true);
        checkApplePayAvailability();
        return;
      }
      const script = document.createElement("script");
      script.src =
        "https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js";
      script.crossOrigin = "anonymous";
      script.async = true;
      script.onload = () => {
        setIsScriptLoaded(true);
        setError(null);
        checkApplePayAvailability();
      };
      script.onerror = () => {
        setError("Failed to load Apple Pay SDK");
      };
      document.head.appendChild(script);
    };

    loadApplePayScript();

    return () => {
      setIsScriptLoaded(false);
      setIsApplePayAvailable(false);
      setIsSecureContext(false);
      setError(null);

      const script = document.querySelector('script[src*="apple-pay-sdk.js"]');
      if (script) {
        script.remove();
      }
    };
  }, []);

  if (!isSecureContext || !isApplePayAvailable) {
    return (
      <div style={{ color: "red", textAlign: "center", padding: "10px" }}>
        {error}
      </div>
    );
  }

  const onClick = async () => {
    try {
      const sdkResponse = data?.sdk_initiate?.[0]?.sdk_params;

      const MERCHANT_REF_ID = sdkResponse?.metadata?.applePayMerchantId;
      console.log("MERCHANT_REF_ID", MERCHANT_REF_ID);
      console.log("ApplePaySession", window.ApplePaySession);

      if (
        !(
          window.ApplePaySession &&
          ApplePaySession.canMakePaymentsWithActiveCard(MERCHANT_REF_ID)
        )
      ) {
        throw new Error(
          "Apple Pay is not supported or no active card available",
        );
      }

      if (!sdkResponse) {
        throw new Error("SDK response not available");
      }

      const applePaySession = new ApplePaySession(8, sdkResponse.metadata);

      applePaySession.onvalidatemerchant = (event) => {
        try {
          applePaySession.completeMerchantValidation(sdkResponse.payload);
        } catch (validationError) {
          setError("Merchant validation failed");
          applePaySession.abort();
        }
      };

      applePaySession.onpaymentauthorized = async (event) => {
        try {
          console.log(JSON.stringify(event.payment));
          applePaySession.completePayment(ApplePaySession.STATUS_SUCCESS);
          await fetchApplePayToken(event.payment);
          setError(null);
        } catch (paymentError) {
          console.error("Error during payment authorization:", paymentError);
          setError("Payment authorization failed");
          applePaySession.completePayment(ApplePaySession.STATUS_FAILURE);
        }
      };

      applePaySession.oncancel = () => {
        setError("Payment was cancelled");
      };

      applePaySession.begin();
    } catch (e) {
      setError(e.message || "An error occurred while processing Apple Pay");
      console.error("Apple Pay error:", e);
    }
  };

  const fetchApplePayToken = async (paymentRequest) => {
    try {
      setIsLoading(true);
      const headers = new Headers();
      headers.append("Content-Type", "application/x-www-form-urlencoded");

      const response = await fetch(
        paymentOption?.payment_flows?.["juspay"]?.api_link,
        {
          method: "POST",
          headers,
          body: new URLSearchParams({
            ...data,
            transient_info: JSON.stringify(paymentRequest),
          }).toString(),
        },
      );

      if (!response.ok) {
        throw new Error("Payment processing failed");
      }

      const result = await response.json();

      if (result.payment?.authentication?.url) {
        window.location.href = result.payment.authentication.url;
      }

      return result;
    } catch (error) {
      console.error("Payment processing error:", error);
      setIsLoading(false);
      throw error;
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px 0",
      }}
    >
      {error && (
        <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>
      )}
      {isScriptLoaded ? (
        <button
          type="button"
          onClick={onClick}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            width: "250px",
            height: "40px",
            backgroundColor: "black",
            color: "white",
            borderRadius: "5px",
            border: "none",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            WebkitAppearance: "none",
            appearance: "none",
          }}
        >
          <span
            style={{
              width: "40px",
              height: "24px",
              display: "inline-flex",
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            <SvgWrapper svgSrc="apple-pay-logo" />
          </span>
        </button>
      ) : (
        "Loading Apple Pay SDK..."
      )}
    </div>
  );
};

export default ApplePayButton;
