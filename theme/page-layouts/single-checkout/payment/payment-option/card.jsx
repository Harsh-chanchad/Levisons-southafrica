import React, { memo, useState, useRef, useEffect } from "react";
import JuspayIframe from "./juspayiframe";
import JuspaySavedCard from "./juspaySavedCard";

const CardPaymentOption = ({
  selectedTabData,
  setSelectedCard,
  selectedCard,
  loggedIn,
  orderId,
  merchantId,
  paymentOption,
  handleOrderCreate,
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
          console.log("Juspay script already loaded");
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
            console.log("Juspay script loaded successfully");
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
      <div style={{ display: addNewCard ? "none" : "block" }}>
        <div className="font-semibold text-sm mb-2">
          Saved Credit/Debit Cards
        </div>
        <div className="flex flex-col gap-4">
          {selectedTabData?.stored_payment_details?.map((card) => (
            <label
              key={card.card_id}
              className={`border rounded-lg p-4 cursor-pointer ${selectedCard?.card_id === card.card_id
                  ? "border-brand-color"
                  : "border-gray-300"
                }`}
              style={{ backgroundColor: "#fdf6e7" }}
            >
              <div className="flex items-start">
                <input
                  type="radio"
                  name="savedCard"
                  className="mt-1 mr-3"
                  checked={selectedCard?.card_id === card.card_id}
                  onChange={() => setSelectedCard(card)}
                />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <div className="text-sm font-medium">
                      {card.card_number}
                    </div>
                    {card.card_brand_image && (
                      <img
                        className="h-6 w-auto"
                        src={card.card_brand_image}
                        alt={card.nickname || card.card_brand}
                      />
                    )}
                  </div>
                  {card.nickname && (
                    <div className="text-xs text-gray-500 mt-1">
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
                  />
                )}
            </label>
          ))}
        </div>

        {selectedTabData?.stored_payment_details?.length > 0 && (
          <button
            className="w-full mt-4 px-6 py-3 !font-medium rounded border-2 border-black text-black font-semibold bg-brand-color hover:opacity-90 text-white transition tablet:text-base text-sm"
            onClick={addNewCardShow}
          >
            + Add New Card
          </button>
        )}
      </div>

      {/* New Card Section */}
      <div style={{ display: addNewCard ? "block" : "none" }}>
        {selectedTabData?.stored_payment_details?.length > 0 && (
          <button
            onClick={() => {
              setAddNewCard(false);
              setSelectedCard(null);
            }}
            className="flex items-center gap-2 mb-4 text-sm font-medium hover:opacity-90"
          >
            <span>←</span>
            <span>Back to Saved Cards</span>
          </button>
        )}

        <div className="font-semibold text-sm mb-2">
          Pay Using Credit/Debit Card
        </div>

        {showJuspayForm && (
          <JuspayIframe
            orderId={orderId}
            merchantId={merchantId}
            showJuspayForm={showJuspayForm}
            paymentOption={paymentOption.payment_flows["juspay"]}
            juspayInstance={juspayInstance}
          />
        )}
      </div>
    </div>
  );
};

export default memo(CardPaymentOption);
