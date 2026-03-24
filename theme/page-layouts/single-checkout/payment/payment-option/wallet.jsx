import React, { memo, useState } from "react";
import ApplePayButtonContainer from "./applepay";
import GooglePay from "./googlepay";
// import Loader from "@/components/loader/loader";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import Loader from "../../../../components/loader/loader";
import styles from "../checkout-payment-content.less";
import { priceFormatCurrencySymbol } from "../../../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";

function WalletPaymentOption({
  selectedTabData,
  selectedWallet,
  setSelectedWallet,
  proceedToPay,
  selectedPaymentPayload,
  getCurrencySymbol,
  getTotalValue,
  paymentOption,
  googlePayData,
  setGooglePayData,
  applePayData,
  setApplePayData,
  acceptOrder,
  disbaleCheckout,
}) {
  const { t } = useGlobalTranslation("translation");
  function getWalletBorder(wlt) {
    return selectedWallet?.code === wlt?.code
      ? styles.walletCardSelected
      : styles.walletCardDefault;
  }

  const [isLoading, setIsLoading] = useState(false);
  const isMasterpass = (wlt) => wlt?.code === "MASTERPASS";

  const handleWalletSelection = async (wlt) => {
    setSelectedWallet(wlt);

    if (isMasterpass(wlt)) return;

    setIsLoading(true);
    try {
      const res = await proceedToPay("WL", {
        ...selectedPaymentPayload,
        selectedWallet: wlt,
      });

      // Check merchant_code from the selected wallet to determine which button to show
      if (wlt.merchant_code === "GOOGLEPAY") {
        await handleGooglePayPayment(res);
      } else if (wlt.merchant_code === "APPLEPAY") {
        await handleApplePayPayment(res);
      }
    } catch (err) {
      setSelectedWallet(null);
      console.error("Wallet payment failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMasterpassPay = async () => {
    setIsLoading(true);
    try {
      await proceedToPay("WL", selectedPaymentPayload);
      if (disbaleCheckout?.message) {
        acceptOrder();
      }
    } catch (err) {
      console.error("Masterpass payment failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplePayPayment = async (data) => {
    try {
      setApplePayData(data);
    } catch (err) {
      console.error("Apple Pay payment failed:", err);
      throw err;
    }
  };

  const handleGooglePayPayment = async (data) => {
    try {
      setGooglePayData(data);
    } catch (err) {
      console.error("Google Pay payment failed:", err);
      throw err;
    }
  };

  return (
    <div>
      <div className={styles.walletSectionTitle}>Select Wallet To Pay</div>
      <div className={styles.walletList}>
        {selectedTabData?.list?.map((wlt, index) => (
          <label
            key={index}
            onClick={() => !isLoading && handleWalletSelection(wlt)}
            className={
              isLoading ? styles.walletOptionDisabled : styles.walletOptionLabel
            }
          >
            <div className={`${styles.walletCard} ${getWalletBorder(wlt)}`}>
              <div className={styles.walletRadioIcon}>
                {/* <SvgWrapper
                  svgSrc={
                    selectedWallet?.code === wlt.code
                      ? "radio-selected"
                      : "radio"
                  }
                /> */}
              </div>
              <div className={styles.walletLogoWrap}>
                <img
                  src={
                    wlt.merchant_code === "GOOGLEPAY"
                      ? "https://cdn.pixelbin.io/v2/spring-rain-f83afc/original/Hugo_Boss_Assets/GPay_Acceptance_Mark_800.png"
                      : wlt.merchant_code === "MASTERPASS"
                        ? "https://cdn.pixelbin.io/v2/spring-rain-f83afc/original/Surtee/masterpasss.png"
                        : wlt.logo_url.small
                  }
                  alt={wlt.display_name}
                  className={styles.walletLogo}
                />
              </div>
              <div className={styles.walletDisplayName}>{wlt.display_name}</div>
            </div>
          </label>
        ))}
      </div>
      {isMasterpass(selectedWallet) && (
        <div className={styles.walletLoaderWrap}>
          <button
            className={styles.paymentBtn}
            disabled={isLoading}
            onClick={handleMasterpassPay}
          >
            {isLoading
              ? t("resource.common.pay_caps") + "..."
              : `${t("resource.common.pay_caps")} ${priceFormatCurrencySymbol(getCurrencySymbol, getTotalValue())}`}
          </button>
        </div>
      )}
      <div className={styles.walletLoaderWrap}>
        {isLoading ? (
          <Loader />
        ) : (
          applePayData &&
          selectedWallet?.merchant_code === "APPLEPAY" && (
            <ApplePayButtonContainer
              data={applePayData}
              paymentOption={paymentOption}
            />
          )
        )}
      </div>
      <div className={styles.walletLoaderWrap}>
        {!isLoading &&
          googlePayData &&
          selectedWallet?.merchant_code === "GOOGLEPAY" && (
            <GooglePay data={googlePayData} paymentOption={paymentOption} />
          )}
      </div>
    </div>
  );
}

export default memo(WalletPaymentOption);
