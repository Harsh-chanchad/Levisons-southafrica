import React from "react";
import styles from "./styles/shipment-status-chip.less";

/**
 * ShipmentStatusChip component displays the shipment status as a chip with colored border and background.
 * Uses the same milestone mapping as shipment-tracking component.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.shipmentStatus - The shipment status object containing:
 *   - hex_code: The hex color code for the status
 *   - title: The display title of the status (e.g., "Placed", "Delivered")
 *   - value: The status value (e.g., "processing", "delivered", "cancelled")
 */
function ShipmentStatusChip({ shipmentStatus }) {
  if (!shipmentStatus || !shipmentStatus.title) {
    return null;
  }

  // Same milestone mapping as shipment-tracking.jsx
  const milestones = [
    {
      key: "rtoInitiated",
      label: "RTO Initiated",
      statuses: ["rto initiated"],
    },
    {
      key: "rtoDelivered",
      label: "RTO Delivered",
      statuses: ["rto delivered"],
    },
    {
      key: "refunded",
      label: "Refunded",
      statuses: ["refunded"],
    },
    {
      key: "processingReturn",
      label: "Processing Return",
      statuses: [
        "processing return",
        "return processing",
        "return product picked",
        "refund processing",
      ],
    },
    { key: "delivered", label: "Delivered", statuses: ["delivered"] },
    {
      key: "cancelled",
      label: "Cancelled",
      statuses: ["cancelled", "canceled"],
    },
    {
      key: "inTransit",
      label: "Shipped",
      statuses: [
        "in transit",
        "in_transit",
        "in-transit",
        "out for delivery",
        "out_for_delivery",
        "out-for-delivery",
      ],
    },
    {
      key: "inProgress",
      label: "In progress",
      statuses: ["confirmed", "dp assigned", "dp_assigned", "dp-assigned"],
    },
    { key: "orderPlaced", label: "Order placed", statuses: ["processing"] },
  ];

  const statusValue = shipmentStatus.value?.toLowerCase() || "";

  // Find which milestone this status belongs to
  let matchedMilestone = null;
  for (const milestone of milestones) {
    if (
      milestone.statuses.some((s) => {
        const searchTerm = s.toLowerCase();
        return statusValue === searchTerm || statusValue.includes(searchTerm);
      })
    ) {
      matchedMilestone = milestone;
      break;
    }
  }

  const displayLabel = matchedMilestone?.label || shipmentStatus.title;

  // Color mapping based on milestone key
  let borderColor, backgroundColor, textColor;
  if (matchedMilestone?.key === "delivered") {
    borderColor = "#008F2D";
    backgroundColor = "#008F2D1A";
    textColor = "#008F2D";
  } else if (matchedMilestone?.key === "cancelled") {
    borderColor = "#DC3545";
    backgroundColor = "#DC35451A";
    textColor = "#DC3545";
  } else if (matchedMilestone?.key === "refunded") {
    borderColor = "#008F2D";
    backgroundColor = "#008F2D1A";
    textColor = "#008F2D";
  } else if (
    matchedMilestone?.key === "processingReturn" ||
    matchedMilestone?.key === "rtoInitiated" ||
    matchedMilestone?.key === "rtoDelivered"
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
