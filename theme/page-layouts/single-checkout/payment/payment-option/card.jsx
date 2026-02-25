import React, { memo, useState, useRef, useEffect } from "react";
import JuspayIframe from "./juspayiframe";
import JuspaySavedCard from "./juspaySavedCard";
import style from "../checkout-payment-content.less";

const CardPaymentOption = ({
  selectedTabData,
  setSelectedCard,
  selectedCard,
  orderId,
  merchantId,
  paymentOption,
  setIsLoading,
}) => {
  const [addNewCard, setAddNewCard] = useState(false);
  const [showJuspayForm, setShowJuspayForm] = useState(false);
  const scriptLoaded = useRef(false);
  const [juspayInstance, setJuspayInstance] = useState(null);

  useEffect(() => {
    const loadScript = async () => {
      try {
        // Get SDK link from payment_flows
        const sdkLink = paymentOption?.payment_flows?.juspay?.data?.sdk_link;

        if (!sdkLink) {
          console.error("Juspay SDK link not found in payment options");
          return;
        }

        // Check if script already exists
        const existingScript = document.getElementById("juspay-script");
        if (existingScript) {
          scriptLoaded.current = true;
          setJuspayInstance(window.Juspay);
          return;
        }

        const script = document.createElement("script");
        script.src = sdkLink;
        script.async = true;
        script.id = "juspay-script";

        const loadPromise = new Promise((resolve, reject) => {
          script.onload = () => {
            scriptLoaded.current = true;
            resolve();
          };
          script.onerror = reject;
        });

        document.body.appendChild(script);
        await loadPromise;
        setJuspayInstance(window.Juspay);
      } catch (error) {
        console.error("Failed to load Juspay script:", error);
      }
    };

    if (!scriptLoaded.current && paymentOption?.payment_flows?.juspay) {
      loadScript();
    }

    return () => {
      try {
        const existingScript = document.getElementById("juspay-script");
        if (existingScript) {
          existingScript.remove();
        }
        if (window.Juspay) {
          window.Juspay = undefined;
        }
        scriptLoaded.current = false;
        setJuspayInstance(null);
      } catch (error) {
        console.error("Error cleaning up Juspay:", error);
      }
    };
  }, [paymentOption?.payment_flows]);

  useEffect(() => {
    // If no saved cards, show new card form by default
    if (!selectedTabData?.stored_payment_details?.length) {
      setShowJuspayForm(true);
      setAddNewCard(true);
    }
  }, [selectedTabData]);

  const addNewCardShow = async () => {
    setAddNewCard(true);
    setShowJuspayForm(true);
  };

  return (
    <div>
      {/* Saved Cards Section */}
      <div
        className={`${style.savedCardsSection} ${addNewCard ? style.hiddenSection : ""}`}
      >
        <div className={style.savedCardsTitle}>Saved Credit/Debit Cards</div>
        <div className={style.savedCardsList}>
          {selectedTabData?.stored_payment_details?.map((card) => (
            <label
              key={card.card_id}
              className={`${style.savedCardItem} ${
                selectedCard?.card_id === card.card_id
                  ? style.savedCardItemSelected
                  : style.savedCardItemDefault
              }`}
            >
              <div className={style.savedCardRow}>
                <input
                  type="radio"
                  name="savedCard"
                  className={style.savedCardRadio}
                  checked={selectedCard?.card_id === card.card_id}
                  onChange={() => setSelectedCard(card)}
                />
                <div className={style.savedCardInfo}>
                  <div className={style.savedCardInfoHeader}>
                    <div className={style.savedCardNumber}>
                      {card.card_number}
                    </div>
                    {card.card_brand_image && (
                      <img
                        className={style.savedCardBrandImage}
                        src={card.card_brand_image}
                        alt={card.nickname || card.card_brand}
                      />
                    )}
                  </div>
                  {card.nickname && (
                    <div className={style.savedCardNickname}>
                      {card.nickname}
                    </div>
                  )}
                </div>
              </div>

              {selectedCard?.card_id === card.card_id &&
                orderId &&
                merchantId && (
                  <JuspaySavedCard
                    merchantId={merchantId}
                    orderId={orderId}
                    paymentOption={paymentOption?.payment_flows?.juspay}
                    cardToken={card.card_token}
                    cardIsin={card.card_isin}
                    juspayInstance={juspayInstance}
                    setIsLoading={setIsLoading}
                  />
                )}
            </label>
          ))}
        </div>

        {selectedTabData?.stored_payment_details?.length > 0 && (
          <button onClick={addNewCardShow} className={style.addNewCard}>
            + Add New Card
          </button>
        )}
      </div>

      {/* New Card Section */}
      <div className={!addNewCard ? style.hiddenSection : ""}>
        {selectedTabData?.stored_payment_details?.length > 0 && (
          <button
            onClick={() => {
              setAddNewCard(false);
              setSelectedCard(null);
            }}
            className={style.backToSavedCardsButton}
          >
            <span>←</span>
            <span>Back to Saved Cards</span>
          </button>
        )}

        <div className={style.payUsingCardTitle}>
          Pay Using Credit/Debit Card
        </div>

        {showJuspayForm && (
          <JuspayIframe
            orderId={orderId}
            merchantId={merchantId}
            showJuspayForm={showJuspayForm}
            paymentOption={paymentOption.payment_flows["juspay"]}
            juspayInstance={juspayInstance}
            setIsLoading={setIsLoading}
          />
        )}
      </div>
    </div>
  );
};

export default memo(CardPaymentOption);
