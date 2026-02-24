export const SINGLE_FILTER_VALUES = {
  page_no: true,
};

export const ALL_PROFILE_MENU = [
  {
    key: "orders",
    icon: "orders",
    display: "My Orders",
    link: "/profile/orders",
    disabled_cart: false,
  },
  // {
  //   key: "phone",
  //   icon: "call",
  //   display: "Phone Number",
  //   link: "/profile/phone",
  //   disabled_cart: true,
  // },
  // {
  //   key: "email",
  //   icon: "email",
  //   display: "Email Address",
  //   link: "/profile/email",
  //   staff: false,
  //   disabled_cart: true,
  // },
  {
    key: "address",
    icon: "address",
    display: "My Address Book",
    link: "/profile/address",
    disabled_cart: false,
  },
  {
    key: "card",
    icon: "card",
    display: "My Cards",
    link: "/profile/my-cards",
    disabled_cart: false,
  },
  // {
  //   key: "reward_points",
  //   icon: "refernearn",
  //   display: "Refer and Earn",
  //   link: "/profile/refer-earn",
  //   disabled_cart: false,
  // },
];

export const GENDER_OPTIONS = [
  {
    value: "male",
    display: "Male",
  },
  {
    value: "female",
    display: "Female",
  },
  {
    value: "unisex",
    display: "Other",
  },
];

export const DATE_FILTERS = [
  {
    display: "Last 30 days",
    value: 30,
    is_selected: false,
  },
  {
    display: "Last 6 months",
    value: 180,
    is_selected: false,
  },
  {
    display: "Last 12 months",
    value: 365,
    is_selected: false,
  },
  {
    display: "Last 24 months",
    value: 730,
    is_selected: true,
  },
];

export const LANGUAGE_ISO_CODE = [
  {
    label: "Arabic",
    "iso-code": "ar",
  },
  {
    label: "English",
    "iso-code": "en",
  },
  {
    label: "Hindi",
    "iso-code": "hi_IN",
  },
];

export const DEFAULT_UTC_LOCALE = "en-US";
export const DEFAULT_CURRENCY_LOCALE = "en-IN";

export const DIRECTION_ADAPTIVE_CSS_PROPERTIES = {
  TEXT_ALIGNMENT: "text-align",
  FLOAT: "float",
};

export const TEXT_ALIGNMENT_MAP = {
  left: "start",
  right: "end",
  center: "center",
};

export const FLOAT_MAP = {
  left: "start",
  right: "end",
};
export const FEATURED_COLLECTION_PLACEHOLDER_PRODUCTS = [
  {
    uid: 1,
    slug: "",
    media: [
      {
        alt: "The watering Can",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The watering Can",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  {
    uid: 2,
    slug: "",
    media: [
      {
        alt: "The Boots",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The Boots",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  {
    uid: 3,
    slug: "",
    media: [
      {
        alt: "The Cute Planter",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The Cute Planter",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  {
    uid: 4,
    slug: "",
    media: [
      {
        alt: "The Tools",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The Tools",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  {
    uid: 5,
    slug: "",
    media: [
      {
        alt: "The Hanging planter",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The Hanging planter",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  {
    uid: 6,
    slug: "",
    media: [
      {
        alt: "The Watering Can",
        type: "image",
        url: "",
      },
    ],
    teaser_tag: null,
    sellable: true,
    discount: "",
    name: "The Watering Can",
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
];

export const MEDIA_WITH_TEXT_HOTSPOT_PLACEHOLDER_PRODUCT = {
  uid: 1,
  media: [
    {
      alt: "The Wheel Baroww",
      type: "image",
      url: "",
    },
  ],
  sizes: {
    discount: "",
    sellable: true,
    price: {
      effective: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
      marked: {
        currency_code: "INR",
        currency_symbol: "₹",
        max: 20.12,
        min: 20.12,
      },
    },
  },
  name: "The Wheel Barrow",
  brand: {
    name: "Bloom",
  },
  slug: "",
  type: "product",
  variants: [],
  action: null,
};
/**
 * Mapping for shipment status based on shipment_status.title
 * Each entry maps a status title to:
 * - title: The shipment_status.title to look up
 * - milestoneKey: Key used to identify the milestone/state for styling and logic
 * - displayLabel: Label to display in the status chip
 * - returnStatus: Optional return flow status label (used in getReturnStatusFromShipmentStatus)
 */
export const SHIPMENT_STATUS_MAPPING = [
  // RTO Statuses
  {
    title: "RTO Initiated",
    milestoneKey: "rtoInitiated",
    displayLabel: "RTO Initiated",
  },
  {
    title: "RTO Delivered",
    milestoneKey: "rtoDelivered",
    displayLabel: "RTO Delivered",
  },
  {
    title: "RTO Accepted",
    milestoneKey: "rtoAccepted",
    displayLabel: "Refund Initiated",
  },
  // Return Flow Statuses
  {
    title: "Return Initiated",
    milestoneKey: "processingReturn",
    displayLabel: "Return Initiated",
    returnStatus: "Return Initiated",
  },
  {
    title: "Return DP Assigned",
    milestoneKey: "processingReturn",
    displayLabel: "Return Initiated",
    returnStatus: "Return Initiated",
  },
  {
    title: "Return Processing",
    milestoneKey: "processingReturn",
    displayLabel: "Return Initiated",
    returnStatus: "Return Initiated",
  },
  {
    title: "Return Accepted",
    milestoneKey: "processingReturn",
    displayLabel: "Refund Initiated",
    returnStatus: "Refund Initiated",
  },
  {
    title: "Return Bag Picked",
    milestoneKey: "processingReturn",
    displayLabel: "Returned",
    returnStatus: "Returned",
  },
  {
    title: "Return Product Picked",
    milestoneKey: "processingReturn",
    displayLabel: "Returned",
  },
  {
    title: "Return Completed",
    milestoneKey: "processingReturn",
    displayLabel: "Returned",
    returnStatus: "Returned",
  },
  // Refund Statuses
  {
    title: "Refund Processing",
    milestoneKey: "processingReturn",
    displayLabel: "Refund Initiated",
    returnStatus: "Refund Initiated",
  },
  {
    title: "Refunded",
    milestoneKey: "refunded",
    displayLabel: "Refunded",
    returnStatus: "Refunded",
  },
  {
    title: "Refund Completed",
    milestoneKey: "refunded",
    displayLabel: "Refunded",
    returnStatus: "Refunded",
  },
  // Forward Flow Statuses
  {
    title: "Processing",
    milestoneKey: "orderPlaced",
    displayLabel: "Order placed",
  },
  {
    title: "Placed",
    milestoneKey: "orderPlaced",
    displayLabel: "Order placed",
  },
  {
    title: "Confirmed",
    milestoneKey: "inProgress",
    displayLabel: "In progress",
  },
  {
    title: "DP Assigned",
    milestoneKey: "inProgress",
    displayLabel: "In progress",
  },
  {
    title: "DP_ASSIGNED",
    milestoneKey: "inProgress",
    displayLabel: "In progress",
  },
  {
    title: "In Transit",
    milestoneKey: "inTransit",
    displayLabel: "Shipped",
  },
  {
    title: "IN_TRANSIT",
    milestoneKey: "inTransit",
    displayLabel: "Shipped",
  },
  {
    title: "Out for Delivery",
    milestoneKey: "inTransit",
    displayLabel: "Shipped",
  },
  {
    title: "OUT_FOR_DELIVERY",
    milestoneKey: "inTransit",
    displayLabel: "Shipped",
  },
  {
    title: "Delivered",
    milestoneKey: "delivered",
    displayLabel: "Delivered",
  },
  {
    title: "Cancelled",
    milestoneKey: "cancelled",
    displayLabel: "Cancelled",
  },
  {
    title: "Cancelled by customer",
    milestoneKey: "cancelled",
    displayLabel: "Cancelled",
  },
  {
    title: "Cancelled by Fynd",
    milestoneKey: "cancelled",
    displayLabel: "Cancelled",
  },
  {
    title: "Cancelled at Fynd",
    milestoneKey: "cancelled",
    displayLabel: "Cancelled",
  },
];

/**
 * Mapping for return milestones based on shipment_status.title
 * Each entry maps a status title to:
 * - key: Key used to identify the milestone/state for styling and logic
 * - label: Label to display in the shipment tracking UI
 * - statuses: Array of FYND shipment status titles that belong to the milestone
 */
export const RETURN_MILESTONE_MAPPING = [
  {
    key: "returnProcessing",
    label: "Return Processing",
    statuses: ["return initiated", "return dp assigned", "return processing"],
  },
  {
    key: "returnProductDelivered",
    label: "Returned",
    statuses: [
      "rto bag delivered",
      "returned",
      "return bag picked",
      "return on way",
    ],
  },
  {
    key: "refundProcessing",
    label: "Refund Initiated",
    statuses: [
      "refund processing",
      "return completed",
      "warehouse processing",
      "refund initiated",
      "return accepted",
    ],
  },
  {
    key: "refundDone",
    label: "Refunded",
    statuses: ["refunded", "refund completed"],
  },
];

/**
 * Mapping for RTO milestones based on shipment_status.title / shipment_status.value
 * Each entry maps status title to:
 * - key: Key used to identify the milestone/state for styling and logic
 * - label: Label to display in the shipment tracking UI
 * - statuses: Array of FYND shipment status titles that belong to the milestone
 */
export const RTO_MILESTONE_MAPPING = [
  {
    key: "rto",
    label: "Returned",
    statuses: [
      "rto initiated",
      "rto delivered",
      "rto bag delivered",
      "rto_bag_delivered",
    ],
  },
  {
    key: "refundInitiated",
    label: "Refund initiated",
    statuses: [
      "refund initiated",
      "refund processing",
      "rto accepted",
      "rto bag accepted",
      "rto_bag_accepted",
    ],
  },
  {
    key: "refunded",
    label: "Refunded",
    statuses: ["refunded", "refund completed", "refund_completed"],
  },
];

/**
 * Mapping for cancelled milestones based on shipment_status.title / shipment_status.value
 * Each entry maps status title to:
 * - key: Key used to identify the milestone/state for styling and logic
 * - label: Label to display in the shipment tracking UI
 * - statuses: Array of FYND shipment status titles that belong to the milestone
 */
export const CANCELLED_MILESTONE_MAPPING = [
  {
    key: "cancelled",
    label: "Cancelled",
    statuses: [
      "cancelled",
      "canceled",
      "cancelled by customer",
      "cancelled by fynd",
      "cancelled at fynd",
    ],
  },
  {
    key: "refundInitiated",
    label: "Refund initiated",
    statuses: ["refund initiated", "refund processing"],
  },
  {
    key: "refunded",
    label: "Refunded",
    statuses: ["refunded", "refund completed", "refund_completed"],
  },
];

/**
 * Mapping for forward milestones based on shipment_status.title
 * Each entry maps a status title to:
 * - key: Key used to identify the milestone/state for styling and logic
 * - label: Label to display in the shipment tracking UI
 * - statuses: Array of FYND shipment status titles that belong to the milestone
 */
export const FORWARD_MILESTONE_MAPPING = [
  {
    key: "orderPlaced",
    label: "Order placed",
    statuses: ["processing"],
  },
  {
    key: "inProgress",
    label: "In progress",
    statuses: ["confirmed", "dp assigned", "dp_assigned", "dp-assigned"],
  },
  {
    key: "inTransit",
    label: "Shipped",
    statuses: ["in transit", "in_transit", "in-transit"],
  },
  {
    key: "outForDelivery",
    label: "Out for Delivery",
    statuses: ["out for delivery", "out_for_delivery", "out-for-delivery"],
  },
  { key: "delivered", label: "Delivered", statuses: ["delivered"] },
];

/**
 * Helper function to get shipment status mapping by title
 * @param {string} title - The shipment_status.title to look up
 * @returns {Object|null} The status mapping object or null if not found
 */
export const getShipmentStatusByTitle = (title) => {
  if (!title || typeof title !== "string") {
    return null;
  }
  
  const normalizedTitle = title.trim();
  return (
    SHIPMENT_STATUS_MAPPING.find(
      (mapping) => mapping.title.toLowerCase() === normalizedTitle.toLowerCase()
    ) || null
  );
};

/**
 * Helper function to get milestone key from status title
 * @param {string} title - The shipment_status.title
 * @returns {string|null} The milestone key or null if not found
 */
export const getMilestoneKeyFromTitle = (title) => {
  const mapping = getShipmentStatusByTitle(title);
  return mapping?.milestoneKey || null;
};

/**
 * Helper function to get display label from status title
 * @param {string} title - The shipment_status.title
 * @returns {string|null} The display label or null if not found
 */
export const getDisplayLabelFromTitle = (title) => {
  const mapping = getShipmentStatusByTitle(title);
  return mapping?.displayLabel || null;
};

/**
 * Helper function to get return status from status title
 * @param {string} title - The shipment_status.title
 * @returns {string|null} The return status label or null if not a return status
 */
export const getReturnStatusFromTitle = (title) => {
  const mapping = getShipmentStatusByTitle(title);
  return mapping?.returnStatus || null;
};

const newsletter_base =
  "https://newsletter.extensions.fynd.com/application/send";

export const newsletter_email = () => {
  if (typeof window !== "undefined" && globalThis === window) {
    return window.location.origin;
  }
  return newsletter_base;
};
