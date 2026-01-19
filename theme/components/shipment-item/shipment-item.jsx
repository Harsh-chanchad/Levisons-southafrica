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
 *
 * @returns {JSX.Element} A JSX element representing the shipment item.
 *
 */

import React, { useState, useEffect } from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./shipment-item.less";
import {
  numberWithCommas,
  priceFormatCurrencySymbol,
} from "../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";

function ShipmentItem({
  bag,
  initial,
  selectId,
  selectedIds = [],
  onSelectItem,
  onChangeValue,
  type,
}) {
  const { t } = useGlobalTranslation("translation");
  const [cancelQuantity, setCancelQuantity] = useState(1);

  const getPriceValue = (item) => {
    return numberWithCommas(item);
  };
  const getPriceCurrencyFormat = (symbol, price) => {
    return priceFormatCurrencySymbol(symbol, price);
  };
  const onChange = (id) => {
    onChangeValue(id);
  };

  const handleCheckboxChange = (e) => {
    if (onSelectItem) {
      onSelectItem(bag.id, e.target.checked);
    }
  };

  const isChecked = selectedIds.includes(bag.id);

  const isCancelState =
    !initial && type === "my-orders" && (bag.can_cancel || bag.can_return);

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

  useEffect(() => {
    if (!isChecked) {
      setCancelQuantity(1);
    }
  }, [isChecked]);

  // Generate quantity options
  const quantityOptions = [];
  for (let i = 1; i <= bag.quantity; i++) {
    quantityOptions.push(i);
  }

  return (
    <div
      className={`${styles.bagItem} ${isCancelState ? styles.cancelState : ""} ${isCancelState && isChecked ? styles.selected : ""}`}
      onClick={handleCardClick}
      style={isCancelState ? { cursor: "pointer" } : {}}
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
                    onChange={(e) => setCancelQuantity(Number(e.target.value))}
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
                <span className={`${styles.itemQty}`}>
                  {"QTY: "}
                  {bag?.quantity}
                </span>
              )}
            </div>
          </div>
        </div>

        {bag?.prices?.currency_symbol !== null &&
          bag?.prices?.price_effective !== null && (
            <div className={`${styles.total}`}>
              <div className={styles.priceContainer}>
                <span className={`${styles.effectivePrice}`}>
                  {getPriceCurrencyFormat(
                    bag?.prices?.currency_symbol,
                    getPriceValue(bag?.prices?.price_effective * (bag?.quantity || 1))
                  )}
                </span>
                {bag?.prices?.price_marked &&
                  bag?.prices?.price_marked > bag?.prices?.price_effective && (
                    <span className={`${styles.markedPrice}`}>
                      {getPriceCurrencyFormat(
                        bag?.prices?.currency_symbol,
                        getPriceValue(bag?.prices?.price_marked * (bag?.quantity || 1))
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
