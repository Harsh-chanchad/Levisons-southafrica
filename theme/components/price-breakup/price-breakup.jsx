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
  breakUpValues = [],
  showItemsCount = true,
  cartItemCount = 0,
  currencySymbol = "₹",
  showTotalDiscount = true,
  includeZeroValues = false,
  discountGreetingMessage,
  greetingIcon = <SvgWrapper svgSrc="celebration" className={styles.svgIcon} />,
  cardBorderRadius = "8px",
  customClassName,
  isLoading = false,
  isCheckout = false,
  onEditBag = () => { },
  cartItems = [],
  breakUpRawValues,
  isShippingApplied = false,
}) {
  const { t } = useGlobalTranslation("translation");
  const [isExpanded, setIsExpanded] = useState(false);
  const appliedVatTax =
    breakUpRawValues?.gst_charges > 0 &&
    priceFormatCurrencySymbol(
      breakUpValues?.[0]?.currency_symbol || currencySymbol,
      breakUpRawValues.gst_charges,
    );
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

    // Find shipping charges to exclude from total when not on checkout
    const shippingCharges = breakUpValues.filter((f) =>
      f?.display?.toLowerCase().includes("shipping"),
    );
    const totalShippingValue = shippingCharges.reduce(
      (sum, item) => sum + item.value,
      0,
    );

    const totalVal = breakUpValues.filter(
      (f) => f?.key === "total" || f?.name === "total",
    );

    // On checkout: only show shipping when the shipping plan was successfully applied
    const shouldShowShipping = isCheckout && isShippingApplied;

    // Adjust total value by subtracting shipping charges when shipping is not shown
    const adjustedTotalVal =
      !shouldShowShipping && totalShippingValue !== 0
        ? totalVal.map((item) => ({
          ...item,
          value: item.value - totalShippingValue,
        }))
        : totalVal;

    const restVal = breakUpValues.filter(
      (f) =>
        f?.key !== "total" &&
        f?.name !== "total" &&
        (includeZeroValues || f?.value !== 0) &&
        (shouldShowShipping || !f?.display?.toLowerCase().includes("shipping")),
    );

    // TODO: Added static do dynamic later after shipping implementation
    const shippingItem = {
      key: "shipping_info",
      name: "shipping_info",
      display: "Shipping Fee",
      value: "Calculated at checkout",
      currency_symbol: breakUpValues?.[0]?.currency_symbol || currencySymbol,
      isShippingInfo: true,
    };

    // Find subtotal index and insert shipping before it
    const subtotalIndex = restVal.findIndex((f) => f?.key === "subtotal");
    let result = [...restVal];
    if (subtotalIndex !== -1 && !isCheckout) {
      // Insert shipping before subtotal
      result.splice(subtotalIndex, 0, shippingItem);
    }
    return [...result, ...adjustedTotalVal];
  }, [
    includeZeroValues,
    breakUpValues,
    currencySymbol,
    isCheckout,
    isShippingApplied,
  ]);

  // Get total value for mobile collapsed view
  const totalValue = useMemo(() => {
    const totalItem = breakUpValues?.find(
      (f) => f?.key === "total" || f?.name === "total",
    );

    if (!totalItem) return "";

    // Subtract shipping charges when shipping is not visible
    if (!isCheckout || !isShippingApplied) {
      const shippingCharges = breakUpValues?.filter(
        (f) =>
          f?.display?.toLowerCase().includes("shipping") &&
          typeof f?.value === "number",
      );
      const totalShippingValue = shippingCharges?.reduce(
        (sum, item) => sum + item.value,
        0,
      );
      const adjustedValue = totalItem.value - totalShippingValue;
      return priceFormatCurrencySymbol(
        totalItem?.currency_symbol,
        adjustedValue,
      );
    }

    return priceFormatCurrencySymbol(
      totalItem?.currency_symbol,
      totalItem?.value,
    );
  }, [breakUpValues, isCheckout, isShippingApplied]);

  return (
    <div
      className={`${styles.priceSummaryContainer} ${isCheckout ? styles.checkoutVariant : styles.defaultVariant}`}
      style={cssVar}
      id="price-breakup-container-id"
    >
      {/* Header Section */}
      <div
        className={`fontBody ${styles.priceSummaryHeading} ${customClassName} ${styles.fullWidth}`}
      >
        {isCheckout ? (
          <>
            {/* Mobile: Collapsible Header with Total and Chevron */}
            <div className={styles.checkoutHeaderMobile}>
              <span className={styles.checkoutHeading}>Order Summary</span>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className={styles.expandToggle}
              >
                <span className={styles.mobileBagCount}>
                  Bag({cartItemCount})
                </span>
                <span className={styles.mobileTotalValue}>{totalValue}</span>
                <SvgWrapper
                  svgSrc="chevron-down"
                  className={`${styles.chevronIcon} ${isExpanded ? styles.chevronIconOpen : ""}`}
                />
              </button>
            </div>

            {/* Desktop: Show Title and Bag Info */}
            <div className={styles.checkoutHeaderDesktop}>
              <span className={styles.checkoutHeading}>Order Summary</span>
              {isLoading ? (
                <Skeleton width={66} height={15} />
              ) : (
                showItemsCount && (
                  <div className={styles.desktopBagRow}>
                    <span className={styles.desktopBagCount}>
                      Bag (
                      {cartItems?.reduce(
                        (total, item) => total + (item?.quantity || 0),
                        0,
                      ) || 0}
                      )
                    </span>
                    <button
                      type="button"
                      onClick={onEditBag}
                      className={styles.editBagButton}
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
        className={`${isCheckout ? styles.checkoutContent : ""} ${isCheckout && !isExpanded ? styles.collapsedOnMobile : ""}`}
      >
        {/* Mobile: Edit Bag button when expanded */}
        {isCheckout && isExpanded && (
          <div className={styles.mobileEditBagRow}>
            <span className={styles.mobileBagCount}>Bag ({cartItemCount})</span>
            <button
              type="button"
              onClick={onEditBag}
              className={styles.editBagButton}
            >
              Edit Bag
            </button>
          </div>
        )}

        {/* Product List for Checkout */}
        {isCheckout && cartItems && cartItems.length > 0 && (
          <div className={styles.checkoutProductList}>
            {cartItems.map((item, index) => {
              const checkSizes =
                item?.availability?.available_sizes?.length > 1 &&
                item?.article?.size;
              return (
                <div key={index} className={styles.checkoutProductItem}>
                  {/* Product Image */}
                  <div className={styles.checkoutProductImage}>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className={styles.checkoutProductImageTag}
                      />
                    )}
                  </div>

                  {/* Product Details */}
                  <div className={styles.checkoutProductContent}>
                    <div>
                      <h4 className={styles.checkoutProductName}>
                        {item.name}
                      </h4>
                      {checkSizes ? (
                        <p className={styles.checkoutProductMeta}>
                          SIZE: {item?.article?.size}
                        </p>
                      ) : null}
                      <p className={styles.checkoutProductMeta}>
                        QTY: {item.quantity}
                      </p>
                    </div>

                    {/* Price */}
                    <div className={styles.checkoutProductPriceRow}>
                      <span className={styles.checkoutEffectivePrice}>
                        {priceFormatCurrencySymbol(
                          currencySymbol,
                          item.effectivePrice,
                        )}
                      </span>
                      {item.markedPrice &&
                        item.markedPrice !== item.effectivePrice && (
                          <span className={styles.checkoutMarkedPrice}>
                            {priceFormatCurrencySymbol(
                              currencySymbol,
                              item.markedPrice,
                            )}
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Info Message */}
            <div className={styles.checkoutInfoMessage}>
              <SvgWrapper svgSrc="info-icon" />
              <p className={styles.checkoutInfoText}>
                Items in the bag are not held and may sell out
              </p>
            </div>
          </div>
        )}

        {isLoading ? (
          <>
            {priceBreakupLoaderWidth.map((width, index) => (
              <div
                key={`price-breakup-loader-${width}-${index}`}
                className={`${index !== priceBreakupLoaderWidth.length - 1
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
                className={`fontBody ${index !== breakUpValuesList.length - 1
                  ? styles.priceSummaryItem
                  : styles.priceSummaryItemTotal
                  } ${customClassName}`}
                key={item?.key}
              >
                {index !== breakUpValuesList.length - 1 ? (
                  <>
                    <div className={styles.breakupItemLabel}>
                      {item?.display === "Total MRP"
                        ? "Total Price"
                        : translateDynamicLabel(item?.display, t)}
                    </div>
                    <div
                      className={`${Number(item.value) < 0 ? styles.discount : ""} ${styles.breakupItemValue}`}
                    >
                      {item?.isShippingInfo ? (
                        <span>{item?.value}</span>
                      ) : (
                        priceFormatCurrencySymbol(
                          item?.currency_symbol,
                          item?.value,
                        )
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className={styles.breakupTotalLabel}>
                        {translateDynamicLabel(item?.display, t)}
                      </div>
                      {/* VAT/Tax Information - Display below Total label */}
                      {!isLoading && appliedVatTax && (
                        <div className={styles.vatTextValue}>
                          Including {appliedVatTax} in taxes
                        </div>
                      )}
                    </div>
                    <div>
                      {priceFormatCurrencySymbol(
                        item?.currency_symbol,
                        item?.value,
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </>
        )}

        {isLoading ? (
          <Skeleton height={38} className={styles.discountLoading} />
        ) : (
          <>
            {showTotalDiscount && totalDiscount > 0 && (
              <div className={styles.discountPreviewContiner}>
                <span className={styles.icon}>{greetingIcon}</span>
                <span className={styles.discountPreviewMessage}>
                  {discountGreetingMessage || "You've saved"}
                </span>
                <span className={styles.discountPreviewAmount}>
                  <ForcedLtr
                    text={priceFormatCurrencySymbol(
                      currencySymbol,
                      totalDiscount,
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
            type="button"
            onClick={() => setIsExpanded(false)}
            className={styles.hideDetailsBtn}
          >
            Hide Details
          </button>
        )}
      </div>
    </div>
  );
}

export default PriceBreakup;
