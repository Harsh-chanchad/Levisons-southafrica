/**
 * AddressItem Component
 *
 * This component represents a single address item that can be selected, edited, or displayed. It supports the display of various address details,
 * the selection of the address via a checkbox, and additional custom content in specified slots.
 *
 * Props:
 * @param {string} selectedAddressId - The ID of the currently selected address, used for determining which address is selected.
 * @param {object} addressItem - The address object containing details like area, landmark, city, etc.
 * @param {function} onAddressSelect - Callback function to handle the selection of an address. Called when the address is clicked.
 * @param {component} headerRightSlot - Custom React component to render additional content to the right of the header (e.g., edit or delete buttons).
 * @param {component} belowNameSlot - Custom React component to render additional content below the name field.
 * @param {component} belowAddressSlot - Custom React component to render additional content below the address fields.
 * @param {string} containerClassName - Custom class to apply external styling to the container.
 *
 * Default Props:
 * selectedAddressId = "",
 * addressItem = {
 *   area: "",
 *   landmark: "",
 *   city: "",
 *   area_code: "",
 *   country_phone_code: "91",
 *   phone: "",
 *   name: "",
 *   address_type: "",
 *   sector: "",
 * },
 * onAddressSelect = () => {},
 * headerRightSlot = <></>,
 * belowNameSlot = <></>,
 * belowAddressSlot = <></>,
 * containerClassName = "",
 *
 * Example usage:
 * <AddressItem
 *   selectedAddressId={selectedAddressId}
 *   addressItem={address}
 *   onAddressSelect={handleAddressSelect}
 *   headerRightSlot={<EditButton />}
 *   belowNameSlot={<AdditionalInfo />}
 *   belowAddressSlot={<MapLink />}
 *   containerClassName={customClass}
 * />
 *
 */

import React, { useMemo } from "react";
import styles from "./address-item-checkout.less";
import { useGlobalTranslation } from "fdk-core/utils";
import ForcedLtr from "../forced-ltr/forced-ltr";

const AddressType = {
  area: "",
  landmark: "",
  city: "",
  area_code: "",
  country_phone_code: "27",
  phone: "",
  name: "",
  address_type: "",
  sector: "",
};

function AddressItem({
  selectedAddressId = "",
  addressItem = AddressType,
  onAddressSelect = () => { },
  headerRightSlot = <></>,
  belowNameSlot = <></>,
  belowAddressSlot = <></>,
  containerClassName = "",
  billingAddress = null,
  editBillingAddress = () => { },
  ...restProps
}) {
  const isDefault = addressItem?.is_default_address;
  const isSelected = selectedAddressId === addressItem?.id;

  return (
    <div
      className={`${containerClassName} ${styles.addressItemContainer}`}
      onClick={() => onAddressSelect(addressItem?.id)}
      {...restProps}
    >
      <div
        className={
          billingAddress && isDefault
            ? styles.deliveryAddressSectionWithBilling
            : styles.deliveryAddressSection
        }
      >
        <div className={styles?.otherAddresses}>
          <div className={styles?.otherAddressesContent}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onAddressSelect(addressItem?.id)}
              className={styles.customCheckbox}
              onClick={(e) => e.stopPropagation()}
            />

            <div className={styles?.addressParagraph}>
              <p className={styles?.addressText}>
                {[
                  addressItem?.address,
                  addressItem?.area,
                  addressItem?.city,
                  addressItem?.state,
                  addressItem?.area_code,
                  addressItem?.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              {addressItem?.phone && (
                <p className={styles?.addressText}>
                  <ForcedLtr
                    text={
                      addressItem.country_phone_code + "-" + addressItem.phone
                    }
                  />
                </p>
              )}
            </div>
          </div>
          <div className={styles.headerRow}>
            <div className={styles.headerRightSlot}>{headerRightSlot}</div>
          </div>
        </div>
      </div>

      {billingAddress && isDefault && (
        <div>
          <div className={styles.headerRow}>
            <div className={styles.headerTitle}>Billing Address</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                editBillingAddress(billingAddress);
              }}
              className={styles.billingEditButton}
            >
              Edit
            </button>
          </div>

          <div className={styles.billingAddressStack}>
            <p className={styles?.addressText}>
              {[
                billingAddress?.address,
                billingAddress?.area,
                billingAddress?.city,
                billingAddress?.state,
                billingAddress?.area_code,
                billingAddress?.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>

            {/* Billing Phone - On separate line */}
            {billingAddress?.phone && (
              <p className={styles.billingPhone}>
                <ForcedLtr
                  text={
                    billingAddress.country_phone_code +
                    "-" +
                    billingAddress.phone
                  }
                />
              </p>
            )}
          </div>
        </div>
      )}
      <>{belowNameSlot}</>
      <div>{belowAddressSlot}</div>
    </div>
  );
}

export default AddressItem;
