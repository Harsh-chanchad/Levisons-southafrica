/**
 * ShipmentItem component renders a shipment item with various details and allows for interaction.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.bag - The bag object containing details of the shipment item.
 * @param {Object} props.initial - The initial state or configuration for the shipment item.
 * @param {Object} props.shipment - The shipment details associated with the item.
 * @param {Object} props.deliveryAddress - The delivery address for the shipment.
 * @param {string} props.selectId - The identifier for selecting the shipment item.
 * @param {Function} props.onChangeValue - Callback function to handle changes in the shipment item.
 * @param {string} props.type - The type of the shipment item.
 * @param {Function} props.onQuantityChange - Callback function to handle quantity changes for cancellation (bagId, quantity).
 * @returns {JSX.Element} A JSX element representing the shipment item.
 *
 */

import React, { useState, useEffect, useRef } from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./shipment-item.less";
import {
  numberWithCommas,
  priceFormatCurrencySymbol,
} from "../../helper/utils";

function ShipmentItem({
  bag,
  initial,
  selectId,
  selectedIds = [],
  onSelectItem,
  onChangeValue,
  onQuantityChange,
  onWriteReview,
  reviewActionLabel = "WRITE A REVIEW",
  isReviewActionDisabled = false,
  type,
}) {
  const [cancelQuantity, setCancelQuantity] = useState(1);
  const lastNotifiedRef = useRef({ quantity: 1, checked: false });
  const [priceKey, setPriceKey] = useState(0);

  const getPriceValue = (item) => {
    return numberWithCommas(item);
  };
  const getPriceCurrencyFormat = (symbol, price) => {
    return priceFormatCurrencySymbol(symbol, price);
  };

  const handleCheckboxChange = (e) => {
    if (onSelectItem) {
      onSelectItem(bag.id, e.target.checked);
    }
  };

  const isChecked = selectedIds.includes(bag.id);

  const isCancelState =
    !initial && type === "my-orders" && (bag.can_cancel || bag.can_return);
  
  // Check if we're on update page but item cannot be returned/cancelled
  // We show "Non-Returnable item" if can_return is false (on return page)
  // We show "Non-Cancelable item" if can_cancel is false (on cancel page)
  const isUpdatePage = !initial && type === "my-orders";
  
  // Determine if item is non-returnable or non-cancelable
  // Show "Non-Returnable item" if item cannot be returned
  // Show "Non-Cancelable item" if item cannot be cancelled (but can be returned)
  const isNonReturnable = isUpdatePage && !bag.can_return;
  const isNonCancelable = isUpdatePage && !bag.can_cancel && bag.can_return;
  const canWriteReview =
    initial &&
    type === "my-orders" &&
    onWriteReview &&
    bag?.current_status?.status === "delivery_done";
  const shouldShowUpdateCard =
    isCancelState || isNonReturnable || isNonCancelable;
  const quantityForPrice = isCancelState ? cancelQuantity : bag?.quantity || 1;

  const handleCardClick = (e) => {
    if (!isCancelState) return;

    const target = e.target;
    const isCheckbox =
      target.closest(`.${styles.checkboxbtn}`) ||
      target.closest(`input[type="checkbox"]`) ||
      target.closest(`label[for="${bag.id}"]`);
    const isImage = target.closest(`.${styles.bagImg}`) || target.closest("a");
    const isQuantityDropdown =
      target.closest(`select`) || target.closest(`label[for="qty-${bag.id}"]`);

    if (isCheckbox || isImage || isQuantityDropdown) {
      return;
    }

    if (onSelectItem) {
      onSelectItem(bag.id, !isChecked);
    }
  };

  const handleImageClick = (e) => {
    e.stopPropagation();
  };

  const handleWriteReviewClick = (event) => {
    event.stopPropagation();
    onWriteReview?.(bag);
  };

  useEffect(() => {
    if (!isChecked) {
      setCancelQuantity(1);
      lastNotifiedRef.current = { quantity: 1, checked: false };
    }
  }, [isChecked]);

  useEffect(() => {
    if (isChecked && onQuantityChange) {
      const lastNotified = lastNotifiedRef.current;
      if (
        lastNotified.quantity !== cancelQuantity ||
        lastNotified.checked !== isChecked
      ) {
        onQuantityChange(bag.id, cancelQuantity);
        lastNotifiedRef.current = { quantity: cancelQuantity, checked: isChecked };
      }
    } else if (!isChecked && lastNotifiedRef.current.checked) {
      lastNotifiedRef.current = { quantity: 1, checked: false };
    }
  }, [cancelQuantity, isChecked, bag.id, onQuantityChange]);

  // Trigger fade animation when quantity changes
  useEffect(() => {
    if (isCancelState) {
      setPriceKey((prev) => prev + 1);
    }
  }, [cancelQuantity, isCancelState]);

  // Generate quantity options
  const quantityOptions = [];
  for (let i = 1; i <= bag.quantity; i++) {
    quantityOptions.push(i);
  }

  return (
    <div
      className={`${styles.bagItem} ${shouldShowUpdateCard ? styles.cancelState : ""} ${isCancelState && isChecked ? styles.selected : ""}`}
      onClick={handleCardClick}
      style={
        shouldShowUpdateCard
          ? { cursor: isCancelState ? "pointer" : "default" }
          : {}
      }
    >
      <div className={`${styles.label}`}>
        {!initial &&
          type === "my-orders" &&
          (bag.can_cancel || bag.can_return) && (
            <div
              className={`${styles.checkboxbtn}`}
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                value={bag.id}
                onChange={handleCheckboxChange}
                id={bag.id}
                checked={isChecked}
                className={styles.checkboxInput}
              />
              <label htmlFor={bag.id} className={styles.checkboxLabel}></label>
            </div>
          )}
        {/* Invisible spacer for non-returnable/non-cancelable items to maintain layout */}
        {shouldShowUpdateCard && !(bag.can_cancel || bag.can_return) && (
          <div className={styles.checkboxbtn} style={{ visibility: 'hidden', pointerEvents: 'none' }}>
            <div style={{ width: '20px', height: '20px' }}></div>
          </div>
        )}
        {type === "tracking" && (
          <FDKLink className={`${styles.bagImg}`} onClick={handleImageClick}>
            <img src={bag?.item?.image[0]} alt={bag?.item.name} />
          </FDKLink>
        )}
        {type !== "tracking" && (
          <FDKLink
            to={`/product/${bag?.item?.slug_key}`}
            className={`${styles.bagImg}`}
            onClick={handleImageClick}
          >
            <img src={bag?.item?.image[0]} alt={bag?.item?.name} />
          </FDKLink>
        )}
        <div className={`${styles.bagInfo}`}>
          <div className={`${styles.itemName}`}>{bag?.item?.name}</div>

          <div className={`${styles.bagDetails}`}>
            <div className={`${styles.chip} ${styles.regularxxs}`}>
              <span className={`${styles.itemSize}`}>
                {"SIZE: "}
                {bag?.item?.size}
              </span>
              {!initial &&
              type === "my-orders" &&
              (bag.can_cancel || bag.can_return) ? (
                <div className={styles.quantityDropdown}>
                  <label
                    htmlFor={`qty-${bag.id}`}
                    className={styles.quantityLabel}
                  >
                    QTY:
                  </label>
                  <select
                    id={`qty-${bag.id}`}
                    value={cancelQuantity}
                    onChange={(e) => {
                      const newQuantity = Number(e.target.value);
                      setCancelQuantity(newQuantity);
                      if (onQuantityChange) {
                        onQuantityChange(bag.id, newQuantity);
                      }
                    }}                    
                    onClick={(e) => e.stopPropagation()}
                    className={styles.quantitySelect}
                  >
                    {quantityOptions.map((qty) => (
                      <option key={qty} value={qty}>
                        {qty}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <span className={`${styles.itemQty}`}>
                    {"QTY: "}
                    {bag?.quantity}
                  </span>
                  {isNonReturnable && (
                    <span className={styles.nonReturnableLabel}>
                      Non-Returnable item
                    </span>
                  )}
                  {isNonCancelable && (
                    <span className={styles.nonCancelableLabel}>
                      Non-Cancelable item
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {canWriteReview ? (
            <button
              type="button"
              className={styles.writeReviewButton}
              onClick={handleWriteReviewClick}
              disabled={isReviewActionDisabled}
            >
              {reviewActionLabel}
            </button>
          ) : null}
        </div>

        {bag?.prices?.currency_symbol !== null &&
          bag?.prices?.price_effective !== null && (
            <div className={`${styles.total}`}>
              <div className={styles.priceContainer}>
                <span 
                  key={`effective-${priceKey}`}
                  className={`${styles.effectivePrice} ${isCancelState ? styles.fadeIn : ""}`}
                >
                  {getPriceCurrencyFormat(
                    bag?.prices?.currency_symbol,
                    getPriceValue(bag?.prices?.price_effective * quantityForPrice)
                  )}
                </span>
                {bag?.prices?.price_marked &&
                  bag?.prices?.price_marked > bag?.prices?.price_effective && (
                    <span 
                      key={`marked-${priceKey}`}
                      className={`${styles.markedPrice} ${isCancelState ? styles.fadeIn : ""}`}
                    >
                      {getPriceCurrencyFormat(
                        bag?.prices?.currency_symbol,
                        getPriceValue(bag?.prices?.price_marked * quantityForPrice)
                      )}
                    </span>
                  )}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}

export default ShipmentItem;
