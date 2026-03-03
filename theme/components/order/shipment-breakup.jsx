/**
 * ShipmentBreakup is a React functional component that displays the breakup of a shipment.
 *
 * @param {Object} props - The properties object.
 * @param {Array} props.breakup - An array of objects representing the breakup details of the shipment.
 * * @param {string} [props.type] - Optional type prop. When set to "shipment summary", hides the title div.
 * @param {number} [props.totalTax] - Optional total tax amount to display below the total (e.g. "Including X in taxes").
 *
 * @returns {JSX.Element} A JSX element that renders the shipment breakup details.
 */

import React, { useMemo } from "react";
import styles from "./styles/shipment-breakup.less";
import {
  priceFormatCurrencySymbol,
  translateDynamicLabel,
} from "../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";

function ShipmentBreakup({ breakup, type, totalTax = null }) {
  const { t } = useGlobalTranslation("translation");
  const getPriceFormat = (symbol, price) => {
    return priceFormatCurrencySymbol(symbol, price);
  };

  // Format tax value for display
  const formattedTaxValue = useMemo(() => {
    if (!totalTax || totalTax <= 0) return null;
    const currencySymbol = breakup?.[0]?.currency_symbol;
    return priceFormatCurrencySymbol(currencySymbol, totalTax);
  }, [totalTax, breakup]);

  const result = useMemo(() => {
    if (!Array.isArray(breakup)) {
      return {
        subtotal: null,
        total: null,
        discount: null,
        mrp: null,
        coupon: null,
        promotion: null,
        delivery_charges: null,
        cod_charges: null,
      };
    }

    const map = {};

    for (const item of breakup) {
      const key = item.key || item.name;

      if (
        [
          "discount",
          "coupon",
          "promotion",
          "mrp_total",
          "sub_total",
          "total",
          "delivery_charges",
          "cod_charges",
          "charge",
        ].includes(key)
      ) {
        if (item.value !== 0) {
          map[key] = item;
        }
      }
    }

    const discount = map.discount ?? null;
    const coupon = map.coupon ?? null;
    const promotion = map.promotion ?? null;
    const total = map.total ?? null;

    let totalDiscount = 0;
    let currencySymbol = null;

    if (discount) {
      totalDiscount += Math.abs(discount.value || 0);
      currencySymbol = discount.currency_symbol;
    }
    if (coupon) {
      totalDiscount += Math.abs(coupon.value || 0);
      currencySymbol = coupon.currency_symbol || currencySymbol;
    }
    if (promotion) {
      totalDiscount += Math.abs(promotion.value || 0);
      currencySymbol = promotion.currency_symbol || currencySymbol;
    }

    return {
      mrp: map.mrp_total ?? null,
      subtotal: map.sub_total ?? null,
      discount,
      coupon,
      promotion,
      total,
      delivery_charges: map.delivery_charges ?? null,
      cod_charges: map.cod_charges ?? null,
      charge: map.charge ?? null,
      totalDiscount:
        totalDiscount > 0
          ? { value: totalDiscount, currency_symbol: currencySymbol }
          : null,
    };
  }, [breakup]);

  return (
    <div className={`${styles.billing} `}>
      {type !== "shipment summary" && (
        <div className={`${styles.title}`}>{"Order Summary"}</div>
      )}
      {result.mrp && (
        <div className={`${styles.mrp} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>{"Total Price"}</span>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.mrp.currency_symbol,
              Number(result.mrp.value.toString().replace(/,/g, ""))
            )}
          </span>
        </div>
      )}
      {result.discount && (
        <div className={`${styles.discount} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.discount.display, t) ||
              t("resource.common.discount")}
          </span>
          <span className={`${styles.values} ${styles.discountValue}`}>
            {getPriceFormat(
              result.discount.currency_symbol,
              result.discount.value
            )}
          </span>
        </div>
      )}
      {result.coupon && (
        <div className={`${styles.coupon} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.coupon.display, t) ||
              t("resource.common.coupon")}
          </span>
          <span className={`${styles.values} ${styles.discountValue}`}>
            {getPriceFormat(result.coupon.currency_symbol, result.coupon.value)}
          </span>
        </div>
      )}
      {result.promotion && (
        <div className={`${styles.promotion} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.promotion.display, t) ||
              t("resource.common.promotion")}
          </span>
          <span className={`${styles.values} ${styles.discountValue}`}>
            {getPriceFormat(
              result.promotion.currency_symbol,
              result.promotion.value
            )}
          </span>
        </div>
      )}
      {result.delivery_charges && (
        <div className={`${styles.deliveryCharges} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.delivery_charges.display, t)}
          </span>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.delivery_charges.currency_symbol,
              Number(
                result.delivery_charges.value.toString().replace(/,/g, ""),
              ),
            )}
          </span>
        </div>
      )}
      {result.cod_charges && (
        <div className={`${styles.codCharges} ${styles.lightmd}`}>          
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.cod_charges.display, t)}
          </span>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.cod_charges.currency_symbol,
              Number(result.cod_charges.value.toString().replace(/,/g, "")),
            )}
          </span>
        </div>
      )}
      {result.subtotal && (
        <div className={`${styles.subtotal} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>{"Subtotal"}</span>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.subtotal.currency_symbol,
              Number(result.subtotal.value.toString().replace(/,/g, ""))
            )}
          </span>
        </div>
      )}
      {result.charge && (
        <div className={`${styles.charge} ${styles.lightmd}`}>
          <span className={`${styles.label}`}>
            {translateDynamicLabel(result.charge.display, t)}
          </span>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.charge.currency_symbol,
              Number(result.charge.value.toString().replace(/,/g, "")),
            )}
          </span>
        </div>
      )}
      {result.total && (
        <div
          className={`${styles.total} ${styles.lightmd} ${type === "shipment summary" ? styles.shipmentSummaryTotal : ""}`}
        >
          <div>
            <span className={styles.label}>
              {translateDynamicLabel(result.total.display, t)}
            </span>
            {/* VAT/Tax Information - Display below Total label for Order Summary */}
            {formattedTaxValue && (
              <div className={styles.vatTextValue}>
                Including {formattedTaxValue} in taxes
              </div>
            )}
          </div>
          <span className={`${styles.values}`}>
            {getPriceFormat(
              result.total.currency_symbol,
              Number(result.total.value.toString().replace(/,/g, "")),
            )}
          </span>
        </div>
      )}
      {result.totalDiscount && type !== "shipment summary" && (
        <div className={`${styles.savings} ${styles.lightmd}`}>
          You saved
          <span className={styles.savingsValue}>
            {getPriceFormat(
              result.totalDiscount.currency_symbol,
              result.totalDiscount.value,
            )}
          </span>
        </div>
      )}
    </div>
  );
}

export default ShipmentBreakup;
