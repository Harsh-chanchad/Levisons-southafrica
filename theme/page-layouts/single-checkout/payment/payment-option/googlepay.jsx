import React, { useState } from "react";
import GooglePayButton from "@google-pay/button-react";
import Loader from "../../../../components/loader/loader";
import { useFPI } from "fdk-core/utils";

const GooglePay = ({ data, paymentOption }) => {
  const fpi = useFPI();

  const [isLoading, setIsLoading] = useState(false);
  const sdkParams = data?.sdk_initiate?.[0]?.sdk_params || {};

  if (isLoading) {
    return <Loader />;
  }

  const fpiState = fpi.store.getState();
  const globalConfig =
    fpiState?.theme?.theme?.config?.list?.[0]?.global_config?.custom?.props ||
    {};
  const googlePayEnvironment = globalConfig?.google_pay_environment || "TEST";

  return (
    <GooglePayButton
      environment={googlePayEnvironment}
      paymentRequest={{
        apiVersion: sdkParams?.apiVersion,
        apiVersionMinor: sdkParams?.apiVersionMinor,
        allowedPaymentMethods: [
          {
            type: sdkParams?.paymentMethodType?.toUpperCase(),
            parameters: {
              allowedAuthMethods: sdkParams?.supportedAuthMethods || [],
              allowedCardNetworks: sdkParams?.supportedNetworks || [],
            },
            tokenizationSpecification: {
              type: sdkParams?.tokenizationType,
              parameters: {
                gateway: sdkParams?.gatewayId,
                gatewayMerchantId: sdkParams?.gatewayMerchantId,
              },
            },
          },
        ],
        merchantInfo: {
          merchantId: sdkParams?.googlePayMerchantId,
          merchantName: sdkParams?.googlepayMerchantName,
        },
        transactionInfo: {
          totalPriceStatus: sdkParams?.totalPriceStatus,
          totalPriceLabel: "Total",
          totalPrice: sdkParams?.effectiveOrderAmount?.toString(),
          currencyCode: sdkParams?.currencyCode,
          countryCode: sdkParams?.countryCode,
        },
      }}
      onLoadPaymentData={async (paymentRequest) => {
        try {
          setIsLoading(true);
          const response = await fetch(
            paymentOption?.payment_flows?.["juspay"]?.api_link,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
              },
              body: new URLSearchParams({
                ...data,
                transient_info:
                  paymentRequest?.paymentMethodData?.tokenizationData?.token,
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
          setIsLoading(false);
          console.error("Payment processing error:", error);
          throw error;
        }
      }}
    />
  );
};

export default GooglePay;
