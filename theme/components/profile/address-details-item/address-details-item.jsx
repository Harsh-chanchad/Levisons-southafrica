import React from "react";
import styles from "./address-details-item.less";
import ForcedLtr from "../../forced-ltr/forced-ltr";

function AddressDetailsItem({
  addressItem,
  onEditClick,
  onRemoveClick,
  onMakePrimaryClick,
  headerRightSlot,
}) {
  const isDefault = addressItem?.is_default_address;

  // Build address string with each value on a new line
  const getAddressLines = () => {
    const lines = [];
    if (addressItem.address) lines.push(addressItem.address);
    if (addressItem.area) lines.push(addressItem.area);
    if (addressItem.landmark) lines.push(addressItem.landmark);
    if (addressItem.sector) lines.push(addressItem.sector);

    // Combine city, state, and area_code on a single line
    const cityStateAreaCode = [
      addressItem.city,
      addressItem.state,
      addressItem.area_code,
    ]
      .filter(Boolean)
      .join(", ");
    if (cityStateAreaCode) lines.push(cityStateAreaCode);

    if (addressItem.country) lines.push(addressItem.country);
    return lines;
  };

  const addressLines = getAddressLines();

  const handleCardClick = (e) => {
    // Don't trigger edit if clicking on buttons
    if (
      e.target.closest("button") ||
      e.target.closest(`.${styles.cardFooter}`)
    ) {
      return;
    }
    onEditClick(addressItem?.id);
  };

  const handleRemoveClick = (e) => {
    e.stopPropagation();
    onRemoveClick?.(addressItem?.id);
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    onEditClick(addressItem?.id);
  };

  const handleMakePrimaryClick = (e) => {
    e.stopPropagation();
    onMakePrimaryClick?.(addressItem?.id);
  };

  return (
    <div className={styles.detailsCard} onClick={handleCardClick}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          {addressItem.address_type || "Address"}
        </div>
        {headerRightSlot && (
          <div className={styles.cardHeaderRight}>{headerRightSlot}</div>
        )}
      </div>
      <div className={styles.cardContent}>
        <div className={styles.detailValue}>{addressItem.name || "-"}</div>
        {addressLines.length > 0 ? (
          <div className={styles.detailValue}>
            {addressLines.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
        ) : (
          <div className={styles.detailValue}>{"-"}</div>
        )}
        {addressItem.phone && (
          <div className={styles.detailValue}>
            <ForcedLtr
              text={`${(() => {
                const code = addressItem.country_phone_code || "";
                // Remove all leading '+' and add a single one
                return code ? `+${code.replace(/^\+*/g, "")}` : "";
              })()}${addressItem.phone || ""}`}
            />
          </div>
        )}
      </div>
      <div className={styles.cardFooter} onClick={(e) => e.stopPropagation()}>
        {!isDefault && (
          <>
            <button
              type="button"
              className={styles.actionButton}
              onClick={handleMakePrimaryClick}
            >
              {"Make Primary"}
            </button>
            <span className={styles.pipeSeparator}>{"|"}</span>
          </>
        )}
        <button
          type="button"
          className={styles.actionButton}
          onClick={handleEditClick}
        >
          {"Edit"}
        </button>
        <span className={styles.pipeSeparator}>{"|"}</span>
        <button
          type="button"
          className={styles.actionButton}
          onClick={handleRemoveClick}
        >
          {"Remove"}
        </button>
      </div>
    </div>
  );
}

export default AddressDetailsItem;
