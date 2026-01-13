/**
 * PriceBreakup Component
 *
 * This component represents a Cart and checkout Price Breakup.
 * It can be used across the application wherever a Price Breakup is required.[Cart / Checkout/ Order Details/ Order Confirmation]
 *
 * Props:
 * @param {string} title - The heading/title of the price breakup card.
 * @param {array} breakUpValues - Data that you have to pass from getters or GraphQL Queries or API.
 * @param {boolean} showItemsCount - It is a flag to hide/show items count.
 * @param {number} cartItemCount - item count for which breakup is displayed.
 * @param {string} currencySymbol - Currency Symbol for showing discount amount.
 * @param {boolean} showTotalDiscount - Show total discount with greeting at the bottom of card.
 * @param {boolean} includeZeroValues - To include Zero amount values from `breakUpValues` data.
 * @param {string} discountGreetingMessage - Discount Greeting Message shown at bottom of Card.
 * @param {component} greetingIcon - React component to show Greeting icon like celebration.
 * @param {string} cardBorderRadius - String value in `px` for card border radius.
 * @param {boolean} isInternationalTaxLabel - To display tax label for international orders.
 *
 * Default Props:
 * title = "PRICE SUMMARY",
 * breakUpValues = [],
 * showItemsCount = true,
 * cartItemCount = 0,
 * currencySymbol = "₹",
 * showTotalDiscount = true,
 * includeZeroValues = false,
 * discountGreetingMessage = "Yayy!!! You've saved",
 * greetingIcon = <SvgWrapper svgSrc="celebration" className={styles.svgIcon} />,
 * cardBorderRadius = "8px",
 * isInternationalTaxLabel = false,
 *
 * Example usage:
 * <PriceBreakup breakUpValues={orderData?.breakup_values} cartItemCount={getItemCount()} currencySymbol={orderData?.breakup_values?.[0]?.currency_symbol}/>
 *
 */

import React, { useMemo, useState } from "react";
import {
  priceFormatCurrencySymbol,
  translateDynamicLabel,
} from "../../helper/utils";
import styles from "./price-breakup.less";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import { useGlobalTranslation } from "fdk-core/utils";
import ForcedLtr from "../forced-ltr/forced-ltr";
import { Skeleton } from "../core/skeletons";

function PriceBreakup({
  title,
  breakUpValues = [],
  showItemsCount = true,
  cartItemCount = 0,
  currencySymbol = "₹",
  showTotalDiscount = true,
  includeZeroValues = false,
  discountGreetingMessage,
  greetingIcon = <SvgWrapper svgSrc="celebration" className={styles.svgIcon} />,
  cardBorderRadius = "8px",
  isInternationalTaxLabel = false,
  customClassName,
  isLoading = false,
  isCheckout = false, // New prop to identify checkout context
  onEditBag = () => {}, // New prop for edit bag functionality
  cartItems = [], // New prop for cart items to display in checkout
}) {
  const { t } = useGlobalTranslation("translation");
  const [isExpanded, setIsExpanded] = useState(false);
  const cssVar = {
    "--card-border-radius": `${cardBorderRadius}`,
  };
  const priceBreakupLoaderWidth = [60, 50, 45, 90, 34];

  const totalDiscount = useMemo(() => {
    let totalDis = 0;
    breakUpValues?.forEach((element) => {
      if (
        element.value < 0 &&
        ["coupon", "discount", "promotion"].includes(element.key)
      ) {
        totalDis -= element.value;
      }
    });
    return totalDis;
  }, [breakUpValues]);

  const breakUpValuesList = useMemo(() => {
    if (!breakUpValues) return [];

    const totalVal = breakUpValues.filter(
      (f) => f?.key === "total" || f?.name === "total"
    );
    const restVal = breakUpValues.filter(
      (f) =>
        f?.key !== "total" &&
        f?.name !== "total" &&
        (includeZeroValues || f?.value !== 0)
    );

    return [...restVal, ...totalVal];
  }, [includeZeroValues, breakUpValues]);

  // Get total value for mobile collapsed view
  const totalValue = useMemo(() => {
    const totalItem = breakUpValues?.find(
      (f) => f?.key === "total" || f?.name === "total"
    );
    return totalItem
      ? priceFormatCurrencySymbol(totalItem?.currency_symbol, totalItem?.value)
      : "";
  }, [breakUpValues]);

  return (
    <div 
      className={`${styles.priceSummaryContainer} ${isCheckout ? "p-6 bg-[#fff] rounded-lg" : "bg-[#f7f7f7] py-6 px-3"}`}
      style={cssVar}
      id="price-breakup-container-id"
    >
      {/* Header Section */}
      <div
        className={`fontBody ${styles.priceSummaryHeading} ${customClassName} w-full`}
      >
        {isCheckout ? (
          <>
            {/* Mobile: Collapsible Header with Total and Chevron */}
            <div className="flex items-center justify-between w-full tablet:hidden">
              <span className="product-heading-2">Order Summary</span>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2"
              >
                <span className="text-base text-[#666] font-normal leading-[20px]">
                  Bag({cartItemCount})
                </span>
                <span className="text-[16px] font-normal text-black leading-[24px]">
                  {totalValue}
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                >
                  <path
                    d="M4 6L8 10L12 6"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Desktop: Show Title and Bag Info */}
            <div className="hidden tablet:block w-full">
              <span className="product-heading-2 block">Order Summary</span>
              {isLoading ? (
                <Skeleton width={66} height={15} />
              ) : (
                showItemsCount && (
                  <div className="flex items-center justify-between w-full mt-2">
                    <span className="text-[14px] text-[#666] font-normal">
                      Bag (
                      {cartItems?.reduce(
                        (total, item) => total + (item?.quantity || 0),
                        0
                      ) || 0}
                      )
                    </span>
                    <button
                      onClick={onEditBag}
                      className="text-[14px] text-black underline hover:no-underline font-normal"
                    >
                      Edit Bag
                    </button>
                  </div>
                )
              )}
            </div>
          </>
        ) : (
          <span className={styles.priceSummaryLabel}>Order Summary</span>
        )}
      </div>

      {/* Mobile: Collapsible Content */}
      <div
        className={`${isCheckout ? "tablet:block" : ""} ${isCheckout && !isExpanded ? "hidden tablet:block" : ""}`}
      >
        {/* Mobile: Edit Bag button when expanded */}
        {isCheckout && isExpanded && (
          <div className="flex items-center justify-between w-full mt-4 tablet:hidden">
            <span className="text-[14px] text-[#666] font-normal">
              Bag ({cartItemCount})
            </span>
            <button
              onClick={onEditBag}
              className="text-[14px] text-black underline hover:no-underline font-normal"
            >
              Edit Bag
            </button>
          </div>
        )}

        {/* Product List for Checkout */}
        {isCheckout && cartItems && cartItems.length > 0 && (
          <div className="mt-4">
            {cartItems.map((item, index) => (
              <div key={index} className="flex gap-3 mb-[28px]">
                {/* Product Image */}
                <div className="w-[60px] h-[74px] flex-shrink-0 bg-[#f5f5f5] rounded overflow-hidden">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Product Details */}
                <div className="flex justify-between w-full">
                  <div>
                    <h4 className="text-[14px] font-normal text-[#000] leading-[140%]">
                      {item.name}
                    </h4>
                    <p className="text-[12px] text-[#666] font-normal">
                      QTY: {item.quantity}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex items-center gap-2 text-nowrap">
                    {item.markedPrice &&
                      item.markedPrice !== item.effectivePrice && (
                        <span className="text-[14px] text-[#999] line-through font-normal">
                          {priceFormatCurrencySymbol(
                            currencySymbol,
                            item.markedPrice
                          )}
                        </span>
                      )}
                    <span className="text-[16px] text-[#000] font-semibold">
                      {priceFormatCurrencySymbol(
                        currencySymbol,
                        item.effectivePrice
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Info Message */}
            <div className="flex items-center gap-1.5 py-[10px] rounded-[2px] mb-[30px] border border-[#D8D8D8] justify-center h-[37px]">
              <SvgWrapper
                svgSrc="info-icon"
                className="w-5 h-5 flex-shrink-0"
              />
              <p className="text-[12px] text-[#666] leading-[140%]">
                Items in the bag are not held and may sell out
              </p>
            </div>
          </div>
        )}

        {isLoading ? (
          <>
            {priceBreakupLoaderWidth.map((width, index) => (
              <div
                className={`${
                  index !== priceBreakupLoaderWidth.length - 1
                    ? styles.priceSummaryItem
                    : styles.priceSummaryItemTotal
                }`}
              >
                <Skeleton
                  width={width}
                  height={22}
                  className={styles.priceLoading}
                />
                <Skeleton
                  width={index !== priceBreakupLoaderWidth.length - 1 ? 40 : 50}
                  height={22}
                  className={styles.priceLoading}
                />
              </div>
            ))}
          </>
        ) : (
          <>
            {breakUpValuesList?.map((item, index) => (
              <div
                className={`fontBody ${
                  index !== breakUpValuesList.length - 1
                    ? styles.priceSummaryItem
                    : styles.priceSummaryItemTotal
                } ${customClassName}`}
                key={item?.key}
              >
                {index !== breakUpValuesList.length - 1 ? (
                  <>
                    <div className="body-1 text-black">
                      {item?.display === "Total MRP"
                        ? "Total Price"
                        : translateDynamicLabel(item?.display, t)}
                    </div>
                    <div
                      className={`${Number(item.value) < 0 ? styles.discount : ""} body-1`}
                    >
                      {priceFormatCurrencySymbol(
                        item?.currency_symbol,
                        item?.value
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="product-heading-text text-black !font-bold">
                      {translateDynamicLabel(item?.display, t)}
                    </div>
                    <div>
                      {priceFormatCurrencySymbol(
                        item?.currency_symbol,
                        item?.value
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </>
        )}

        {/* TODO: make this dynamic and changable */}
        {/* Affirm Payment Info */}
        <div className="pt-[18px] pb-[10px] text-center">
          <p className="small-1 text-black">
            Starting at $32/mo with{" "}
            <span className="font-semibold">affirm</span>.{" "}
            <a href="#" className="underline hover:no-underline">
              Learn more
            </a>
          </p>
        </div>

        {isLoading ? (
          <Skeleton height={38} className={styles.discountLoading} />
        ) : (
          <>
            {showTotalDiscount && totalDiscount > 0 && (
              <div className={styles.discountPreviewContiner}>
                <span className={styles.icon}>{greetingIcon}</span>
                <span className={styles.discountPreviewMessage}>
                  {discountGreetingMessage ||
                    t("resource.common.discount_greeting_message")}
                </span>
                <span className={styles.discountPreviewAmount}>
                  <ForcedLtr
                    text={priceFormatCurrencySymbol(
                      currencySymbol,
                      totalDiscount
                    )}
                  />
                </span>
              </div>
            )}
          </>
        )}

        {/* Mobile: Hide Details button */}
        {isCheckout && isExpanded && (
          <button
            onClick={() => setIsExpanded(false)}
            className="w-full text-right py-3 text-[14px] text-black underline hover:no-underline tablet:hidden"
          >
            Hide Details
          </button>
        )}
      </div>
    </div>
  );
}

export default PriceBreakup;
