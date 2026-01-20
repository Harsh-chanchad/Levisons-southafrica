import React from "react";
import styles from "./styles/shipment-status-chip.less";
import {
  getMilestoneKeyFromTitle,
  getDisplayLabelFromTitle,
} from "../../helper/constant";

/**
 * ShipmentStatusChip component displays the shipment status as a chip with colored border and background.
 * Uses centralized status mapping from constant.js based on shipment_status.title
 * @param {Object} props - The properties object.
 * @param {Object} props.shipmentStatus - The shipment status object containing:
 *   - hex_code: The hex color code for the status
 *   - title: The display title of the status (e.g., "Placed", "Delivered") - used for mapping
 *   - value: The status value (deprecated, title is used instead)
 */
function ShipmentStatusChip({ shipmentStatus }) {
  if (!shipmentStatus || !shipmentStatus.title) {
    return null;
  }

  const statusTitle = shipmentStatus.title;
  const milestoneKey = getMilestoneKeyFromTitle(statusTitle);
  const displayLabel = getDisplayLabelFromTitle(statusTitle) || statusTitle;

  // Color mapping based on milestone key
  let borderColor, backgroundColor, textColor;
  if (milestoneKey === "delivered") {
    borderColor = "#008F2D";
    backgroundColor = "#008F2D1A";
    textColor = "#008F2D";
  } else if (milestoneKey === "cancelled") {
    borderColor = "#DC3545";
    backgroundColor = "#DC35451A";
    textColor = "#DC3545";
  } else if (milestoneKey === "refunded") {
    borderColor = "#008F2D";
    backgroundColor = "#008F2D1A";
    textColor = "#008F2D";
  } else if (
    milestoneKey === "processingReturn" ||
    milestoneKey === "rtoInitiated" ||
    milestoneKey === "rtoDelivered"
  ) {
    borderColor = "#FFA723";
    backgroundColor = "#FFA7231A";
    textColor = "#FFA723";
  }
  else {
    borderColor = "#FFA723";
    backgroundColor = "#FFA7231A";
    textColor = "#FFA723";
  }

  return (
    <div
      className={styles.shipmentStatusChip}
      style={{
        borderColor,
        backgroundColor,
        color: textColor,
      }}
    >
      {displayLabel}
    </div>
  );
}

export default ShipmentStatusChip;
