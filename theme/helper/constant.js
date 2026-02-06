/* eslint-disable  import/prefer-default-export */
import featureCollection1 from "../assets/images/placeholder/featured-collection-1.jpg";
import featureCollection2 from "../assets/images/placeholder/featured-collection-2.jpg";
import featureCollection3 from "../assets/images/placeholder/featured-collection-3.jpg";
import featureCollection4 from "../assets/images/placeholder/featured-collection-4.jpg";
import featureCollection5 from "../assets/images/placeholder/featured-collection-5.jpg";
import featureCollection6 from "../assets/images/placeholder/featured-collection-6.jpg";
import mediaWithTextHotspot from "../assets/images/placeholder/media-with-text-hotspot.jpg";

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
        url: featureCollection1,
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
        url: featureCollection2,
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
        url: featureCollection3,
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
        url: featureCollection4,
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
        url: featureCollection5,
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
        url: featureCollection6,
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
      url: mediaWithTextHotspot,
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
 * Centralized mapping for shipment status based on shipment_status.title
 * All status mappings use title (not value) for consistency
 * 
 * Each entry maps a status title to:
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
    displayLabel: "Processing Return",
    returnStatus: "Returned",
  },
  {
    title: "Return Bag Picked",
    milestoneKey: "processingReturn",
    displayLabel: "Return on Way",
    returnStatus: "Return on Way",
  },
  {
    title: "Return Product Picked",
    milestoneKey: "processingReturn",
    displayLabel: "Processing Return",
  },
  {
    title: "Return Completed",
    milestoneKey: "processingReturn",
    displayLabel: "Warehouse Processing",
    returnStatus: "Warehouse Processing",
  },
  // Refund Statuses
  {
    title: "Refund Processing",
    milestoneKey: "processingReturn",
    displayLabel: "Refund Processing",
    returnStatus: "Refund Processing",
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
