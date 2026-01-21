/**
 * AddressItem Component
 *
 * This component represents a single address item that can be selected, edited, or displayed. It supports the display of various address details,
 * the selection of the address via a checkbox, and additional custom content in specified slots.
 *
 * Props:
 * @param {boolean} showAddressSelectionCheckbox - Flag to show or hide the checkbox for selecting the address.
 * @param {boolean} showAddressType - Flag to show or hide the address type (e.g., Home, Work).
 * @param {string} selectedAddressId - The ID of the currently selected address, used for determining which address is selected.
 * @param {object} addressItem - The address object containing details like area, landmark, city, etc.
 * @param {function} onAddressSelect - Callback function to handle the selection of an address. Called when the address is clicked.
 * @param {component} headerRightSlot - Custom React component to render additional content to the right of the header (e.g., edit or delete buttons).
 * @param {component} belowNameSlot - Custom React component to render additional content below the name field.
 * @param {component} belowAddressSlot - Custom React component to render additional content below the address fields.
 * @param {string} containerClassName - Custom class to apply external styling to the container.
 *
 * Default Props:
 * showAddressSelectionCheckbox = false,
 * showAddressType = true,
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
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import styles from "./address-item-checkout.less";
import { getAddressStr, translateDynamicLabel } from "../../helper/utils";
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
  showAddressSelectionCheckbox = false,
  showAddressType = true,
  selectedAddressId = "",
  addressItem = AddressType,
  onAddressSelect = () => { },
  onSetAsDefault = () => { },
  headerRightSlot = <></>,
  belowNameSlot = <></>,
  belowAddressSlot = <></>,
  containerClassName = "",
  billingAddress = null,
  editBillingAddress = () => { },
  ...restProps
}) {
  const { t } = useGlobalTranslation("translation");
  // const getAddress = useMemo(
  //   () => getAddressStr(addressItem, false),
  //   [addressItem]
  // );

  const isDefault = addressItem?.is_default_address;
  const isSelected = selectedAddressId === addressItem?.id;

  return (
    <div
      className={`${containerClassName} p-4 rounded-lg cursor-pointer relative ${isSelected ? "border border-brand-color" : "border border-[#F0F0F0]"
        }`}
      style={{ boxShadow: "0px 0px 31px 0px rgba(216, 216, 216, 0.1)" }}
      onClick={() => onAddressSelect(addressItem?.id)}
      {...restProps}
    >
      {/* DEFAULT Badge */}
      {isDefault && (
        <div className="bg-brand-color w-fit text-white px-2 py-1 text-[10px] font-normal rounded mb-3">
          PRIMARY
        </div>
      )}

      {/* Delivery Address Section - Show first */}
      <div
        className={
          billingAddress && isDefault
            ? "mb-6 pb-6 border-b border-[#E1E1E1] relative"
            : "relative"
        }
      >
        {/* Address Type and Set as Default - Top Row */}
        <div className="flex justify-between items-center mb-[10px]">
          {showAddressType && (
            <div className="text-[14px] font-bold text-black uppercase">
              {billingAddress && isDefault
                ? "Delivery Address"
                : translateDynamicLabel(addressItem.address_type, t)}
            </div>
          )}
          {/* {!isDefault && (
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSetAsDefault(addressItem);
              }}
            >
              <input
                type="radio"
                checked={false}
                onChange={() => {}}
                className="w-5 h-5 cursor-pointer"
              />
              <span className="text-sm text-[#575757] whitespace-nowrap">
                Set as Primary
              </span>
            </div>
          )} */}
        </div>

        <div className="space-y-[10px]">
          {/* Delivery Name */}
          {addressItem?.name && (
            <p className="text-sm text-[#666] font-medium">
              {addressItem.name}
            </p>
          )}
          {/* Full Address - Following hierarchy: Street, Suburb, City, State, Postal Code, Country */}
          <p className="text-sm text-[#666]">
            {addressItem?.address && <div>{addressItem.address}</div>}
            {addressItem?.area && <div>{addressItem.area}</div>}
            {(addressItem?.city ||
              addressItem?.state ||
              addressItem?.area_code) && (
                <div>
                  {[addressItem?.city, addressItem?.state, addressItem?.area_code]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
            {addressItem?.country && <div>{addressItem.country}</div>}
          </p>

          {/* Email */}
          {addressItem?.email && (
            <p className="text-sm text-[#666] tablet:w-full w-[60%]">
              {addressItem.email}
            </p>
          )}

          {/* Phone */}
          {addressItem?.phone && (
            <p className="text-sm text-[#666]">
              <ForcedLtr
                text={addressItem.country_phone_code + "-" + addressItem.phone}
              />
            </p>
          )}
        </div>

        {/* Edit Button for Delivery Address - Bottom Right of Delivery Section */}
        <div className="flex absolute right-0 bottom-4 gap-2 mt-4">
          {headerRightSlot}
        </div>
      </div>

      {/* Billing Address Section - Show below delivery address */}
      {billingAddress && isDefault && (
        <div>
          <div className="flex justify-between items-start mb-3">
            <div className="text-[14px] font-bold text-black uppercase">
              Billing Address
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                editBillingAddress(billingAddress);
              }}
              className="w-[70px] py-[6px] bg-[#3333331F] text-[#333333] border-none rounded text-sm font-normal cursor-pointer hover:bg-[#3333331F] transition-colors absolute bottom-4 right-4"
            >
              Edit
            </button>
          </div>

          <div className="space-y-[10px]">
            {/* Billing Name */}
            {billingAddress?.name && (
              <p className="text-sm text-[#666] font-medium">
                {billingAddress.name}
              </p>
            )}

            {/* Billing Full Address - Following hierarchy: Street, Suburb, City, State, Postal Code, Country */}
            <p className="text-sm text-[#666]">
              {billingAddress?.address && <div>{billingAddress.address}</div>}
              {billingAddress?.area && <div>{billingAddress.area}</div>}
              {(billingAddress?.city ||
                billingAddress?.state ||
                billingAddress?.area_code) && (
                  <div>
                    {[
                      billingAddress?.city,
                      billingAddress?.state,
                      billingAddress?.area_code,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
              {billingAddress?.country && <div>{billingAddress.country}</div>}
            </p>

            {/* Billing Email */}
            {billingAddress?.email && (
              <p className="text-sm text-[#666]">{billingAddress.email}</p>
            )}

            {/* Billing Phone */}
            {billingAddress?.phone && (
              <p className="text-sm text-[#666]">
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
      {/* <div
        className={styles.addressMid}
        style={{ marginInlineStart: showAddressSelectionCheckbox ? "25px" : 0 }}
      >
        {getAddress}
      </div> */}
      {/* <div
        className={styles.phEnd}
        style={{ marginInlineStart: showAddressSelectionCheckbox ? "25px" : 0 }}
      >
        <ForcedLtr
          text={addressItem.country_phone_code + "-" + addressItem.phone}
        />
      </div> */}

      <>{belowNameSlot}</>

      <div>{belowAddressSlot}</div>
    </div>
  );
}

export default AddressItem;
