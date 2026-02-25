import React from "react";
import { priceFormatCurrencySymbol } from "../../../helper/utils";
import StickyPayNow from "./sticky-pay-now";
import { useMobile } from "../../../helper/hooks";

function ZeroPayButton({ payment, showPayment, onPriceDetailsClick, loader }) {
  const {
    proceedToPay,
    getTotalValue,
    getCurrencySymbol,
    isLoading,
    isPaymentLoading,
  } = payment;
  const isMobile = useMobile();
  return (
    <>
      {showPayment && getTotalValue?.() === 0 && (
        <div>
          {" "}
          {
            isMobile && (
              <StickyPayNow
                value={priceFormatCurrencySymbol(
                  getCurrencySymbol,
                  getTotalValue()
                )}
                disabled={isLoading}
                onPriceDetailsClick={onPriceDetailsClick}
                isPaymentLoading={isPaymentLoading}
                loader={loader}
                proceedToPay={() => {
                  proceedToPay("PP", {});
                }}
                btnTitle="PLACE ORDER"
              />
            )
          }
        </div>
      )}
    </>
  );
}

export default ZeroPayButton;
