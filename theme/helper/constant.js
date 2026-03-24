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
      "return product picked",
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
      (mapping) =>
        mapping.title.toLowerCase() === normalizedTitle.toLowerCase(),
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

export const defaultFormSchema = [
  {
    group: "addressInfo", // Group identifier
    groupLabel: "Address Information", // Label for the group
    fields: [
      {
        key: "email",
        display: "resource.common.email",
        type: "email",
        fullWidth: false,
        required: true,
        validation: {
          required: "Email is required",
          pattern: {
            value: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/,
            message: "resource.common.invalid_email_address",
          },
          maxLength: {
            value: 50,
            message: "resource.common.email_cannot_exceed_50_characters",
          },
        },
      },
      {
        key: "address",
        display: "resource.common.house_flat_number",
        type: "text",
        required: true,
        maxLength: 80,
        fullWidth: false,
        validation: {
          required: "resource.common.house_number_required",
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.house_no_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "area",
        display: "resource.common.building_name_street",
        type: "text",
        required: true,
        maxLength: 80,
        fullWidth: false,
        validation: {
          required: "resource.common.building_name_street_required",
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.address_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "landmark",
        display: "resource.common.locality_landmark",
        type: "text",
        required: false,
        fullWidth: false,
        maxLength: 80,
        validation: {
          pattern: {
            value: /^[A-Za-z0-9,./\s-]+$/,
            message: "resource.common.address_validation_msg",
          },
          maxLength: {
            value: 80,
            message: "resource.common.cannot_exceed_80_characters",
          },
        },
      },
      {
        key: "area_code",
        display: "resource.common.pincode",
        type: "text",
        required: true,
        maxLength: 6,
        fullWidth: false,
        validation: {
          required: "resource.common.pincode_is_required",
          pattern: {
            value: /^[1-9][0-9]{5}$/,
            message: "resource.common.invalid_pincode",
          },
          maxLength: {
            value: 6,
            message: "resource.common.cannot_exceed_6_digits",
          },
        },
      },
      {
        key: "city",
        display: "resource.common.city",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "resource.common.city_is_required",
          pattern: {
            value: /^[A-Za-z\s_]+$/,
            message: "resource.common.city_can_only_contain_letters",
          },
          maxLength: {
            value: 50,
            message: "resource.common.city_cannot_exceed_50_characters",
          },
        },
      },
      {
        key: "state",
        display: "resource.common.state",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "resource.common.state_is_required",
          pattern: {
            value: /^[A-Za-z\s_]+$/,
            message: "resource.common.state_can_only_contain_letters",
          },
          maxLength: {
            value: 50,
            message: "resource.common.state_cannot_exceed_50_characters",
          },
        },
      },
      { key: "country", display: "", type: "hidden", required: false },
    ],
  },

  {
    group: "contactInfo",
    groupLabel: "Contact Information", // Label for the group
    fields: [
      {
        key: "firstName",
        display: "First Name",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "First name is required",
          pattern: {
            value: /^[A-Za-z\s]+$/,
            message: "First name can only contain letters",
          },
          maxLength: {
            value: 25,
            message: "First name cannot exceed 25 characters",
          },
        },
      },
      {
        key: "lastName",
        display: "Last Name",
        type: "text",
        required: true,
        fullWidth: false,
        validation: {
          required: "Last name is required",
          pattern: {
            value: /^[A-Za-z\s]+$/,
            message: "Last name can only contain letters",
          },
          maxLength: {
            value: 25,
            message: "Last name cannot exceed 25 characters",
          },
        },
      },
      {
        key: "phone",
        display: "resource.common.mobile_number",
        type: "mobile",
        required: true,
        fullWidth: false,
        validation: {
          required: "Mobile number is required",
          validate: (value) => {
            if (!value) return "Mobile number is required";

            // Always expect an object from MobileNumber component
            if (typeof value === "object") {
              // Trust the component's validation if available
              if (value.isValidNumber === true) return true;

              // If no validation flag, validate the mobile number
              if (value.mobile) {
                const mobileNumber = value.mobile
                  .toString()
                  .replace(/[\s\-+]/g, "");
                if (mobileNumber.length !== 10)
                  return "Mobile number must be 10 digits";
                return (
                  /^[6-9]\d{9}$/.test(mobileNumber) ||
                  "Invalid mobile number format"
                );
              }
              return "Invalid mobile number";
            }

            // Convert any string input to proper format
            const mobileNumber = value.toString().replace(/[\s\-+]/g, "");
            if (mobileNumber.length !== 10)
              return "Mobile number must be 10 digits";
            return (
              /^[6-9]\d{9}$/.test(mobileNumber) ||
              "Invalid mobile number format"
            );
          },
        },
      },
    ],
  },
];

export const JUSPAY_TXNS_API_URL = "https://api.juspay.in/txns";

export const CONTACT_US_API_URL =
  "https://asia-south1.workflow.boltic.app/e9675bc9-592c-44ef-8b5c-baf53064286d";

export const API_KEY = "1ab885e6-a256-4c65-9b51-cca226e99e08";

export const CTA_position_STYLES = {
  "top-left": { justifyContent: "flex-start", alignItems: "flex-start" },
  "top-center": { justifyContent: "flex-start", alignItems: "center" },
  "top-right": { justifyContent: "flex-start", alignItems: "flex-end" },
  "middle-left": { justifyContent: "center", alignItems: "flex-start" },
  "middle-center": { justifyContent: "center", alignItems: "center" },
  "middle-right": { justifyContent: "center", alignItems: "flex-end" },
  "bottom-left": { justifyContent: "flex-end", alignItems: "flex-start" },
  "bottom-center": { justifyContent: "flex-end", alignItems: "center" },
  "bottom-right": { justifyContent: "flex-end", alignItems: "flex-end" },
};

export const DEFAULT_COLOR_HEX_MAP = {
  BLACK: "000000",
  "DARK NAVY": "000033",
  NAVY: "000080",
  "DARK BLUE": "00008B",
  "MEDIUM BLUE": "0000CD",
  BLUE: "0000FF",
  "NAVY BLUE": "001F6E",
  ROYAL: "002366",
  "GREEN/BLACK": "003300",
  COBALT: "0047AB",
  "DARK TEAL": "005F5F",
  PETROL: "005F6A",
  "DARK GREEN": "006400",
  "ROYAL NAVY": "0066CC",
  "SEA BLUE": "006994",
  OCEAN: "0077BE",
  GREEN: "008000",
  TEAL: "008080",
  "DK. AQUA": "008B8B",
  "PEACOCK GREEN": "00A693",
  RAMA: "00B7A8",
  "AQUA BLUE": "00BFFF",
  LIME: "00FF00",
  "OPEN GREEN": "00FF7F",
  AQUA: "00FFFF",
  "DARK BLACK": "0A0A0A",
  DENIM: "1560BD",
  "BLACK-BROWN": "1A1103",
  "NEON BLUE": "1F51FF",
  "MEDIUM TEAL": "20B2AA",
  "BLACK CHARCOAL": "232B2B",
  "INK BLUE": "264348",
  "DENIM BLUE": "274E6A",
  "ANTHRA MELANGE": "2C2C2C",
  "SEA GREEN": "2E8B57",
  "DARK PURPLE": "301934",
  TURQ: "30D5C8",
  "LIME GREEN": "32CD32",
  "JET BLACK": "343434",
  CHARCOAL: "36454F",
  GRAPHITE: "383838",
  "NEON GREEN": "39FF14",
  "M.GREEN": "3CB043",
  "BLACK MELANGE": "3D3D3D",
  "INDIGO BLUE": "3F00FF",
  "BLUE MELANGE": "4040A6",
  "TURQ BLUE": "40E0D0",
  "ROYAL BLUE": "4169E1",
  TAUPE: "483C32",
  TURQUIOSE: "48D1CC",
  "DARK MAROON": "4A0100",
  "DARK MELANGE": "4A4A4A",
  INDIGO: "4B0082",
  "DK. MULTI": "4F4F4F",
  "DARK GREY": "505050",
  AVOCAT: "568203",
  "DARK ASSORTED": "5A5A5A",
  "DK. BROWN": "654321",
  "BLOOD RED": "660000",
  "PACK1 ASSORTED": "666666",
  "DUSTY BLUE": "6699A1",
  COFFEE: "6F4E37",
  "DULL BLUE": "6F8FAF",
  "OLIVE GREEN": "708238",
  WINE: "722F37",
  "ICE BLUE": "739BD0",
  "PACK2 ASSORTED": "777777",
  "DARK FUSCHIA": "7A005C",
  "CHOCOLATE BROWN": "7B3F00",
  "ASSORTED PRE-PA": "7D7D7D",
  "BLUE ORANGE": "7F527F",
  "MEDIUM GREY": "7F7F7F",
  "PISTA GREEN": "7FEFCF",
  MAROON: "800000",
  BURGANDY: "800020",
  PURPLE: "800080",
  OLIVE: "808000",
  GREY: "808080",
  "MED. GREY": "828282",
  "SKY BLUE": "87CEEB",
  SKY: "87CEFA",
  "PACK3 ASSORTED": "888888",
  "GREEN MELANGE": "8AA282",
  "DARK RED": "8B0000",
  "DARK MAJENTA": "8B008B",
  "DARK RUST": "8B310E",
  "OPEN BROWN": "8B4513",
  ASSORTED: "8C8C8C",
  "GREEN APPLE": "8DB600",
  PLUM: "8E4585",
  VIOLET: "8F00FF",
  MELANGE: "8F8F8F",
  "LT. GREEN": "90EE90",
  "OPEN PURPLE": "9370DB",
  "MINT GREEN": "98FF98",
  "M.BROWN": "996515",
  MULTI: "999999",
  "DARK KHAKI": "9B8F55",
  "BRT. MULTI": "9F9F9F",
  "RED MELANGE": "A05F5F",
  "ECRU MELANGE": "A19980",
  BROWN: "A52A2A",
  "OPEN GREY": "A9A9A9",
  MULTI1: "AAAAAA",
  MINT: "AAF0D1",
  STONE: "ADA587",
  "LT. BLUE": "ADD8E6",
  "LIGHT TURQUOISE": "AFEEEE",
  "GREY MELANGE": "B0B0B0",
  "TINT BLUE": "B0E0E6",
  "Brown Light": "B5651D",
  RUST: "B7410E",
  "ROSE GOLD": "B76E79",
  COPPER: "B87333",
  "DARK YELLOW": "B8860B",
  PATTERNED: "B8B8B8",
  PISTA: "B8E2B0",
  "BEIGE MELANGE": "BABAAE",
  MULTI2: "BBBBBB",
  "LT OLIVE": "BDB76B",
  "PEACH MELANGE": "BFAD9C",
  SILVER: "C0C0C0",
  "LIGHT BROWN": "C19A6B",
  "ROSE RED": "C21E56",
  ECRU: "C2B280",
  KHAKI: "C3B091",
  "LT. BROWN": "C4A484",
  "DARK PINK": "C71585",
  LILAC: "C8A2C8",
  "LT. PURPLE": "CBC3E3",
  MULTI3: "CCCCCC",
  "TINT GREEN": "CCFFCC",
  "LT. AQUA": "CCFFFF",
  BRONZE: "CD7F32",
  "LT.BROWN": "CD853F",
  "LIME YELLOW": "D0FE1D",
  CHOCOLATE: "D2691E",
  TAN: "D2B48C",
  "LT. GREY": "D3D3D3",
  "PINK MELANGE": "D8A6AC",
  "LIGHT PURPLE": "D8BFD8",
  GOLDEN: "DAA520",
  "LT GREY": "DCDCDC",
  MULTI4: "DDDDDD",
  "RANI PINK": "E00080",
  MAUVE: "E0B0FF",
  SAND: "E4CDA1",
  LAVENDER: "E6E6FA",
  ROSE: "E8ADAA",
  "124 AMBER": "EAAA00",
  CARROT: "ED9121",
  NATURAL: "EDE6D6",
  "LT. MULTI": "EEEEEE",
  TINT: "EFEFEF",
  "LT. MUSTARD": "F0E68C",
  "BABY PINK": "F4C2C2",
  "ALMOND BLOSSOM": "F5BEC7",
  "LT. KHAKI": "F5DEB3",
  BEIGE: "F5F5DC",
  "LIGHT BEIGE": "F5F5E6",
  "LT. WHITE": "F5F5F5",
  "OPEN YELLOW": "F7FF3C",
  "OFF WHITE": "FAF9F6",
  "APRICOT ICE": "FBBE99",
  "PINK OVERFLOW": "FC0FC0",
  "402 PINK FLAMINGOS": "FC8EAC",
  "OPEN WHITE": "FDFCFC",
  CLEAR: "FDFFFF",
  RED: "FF0000",
  "M09 BRIGHT PINK": "FF007F",
  FUSCHIA: "FF00AA",
  MAGENTA: "FF00FF",
  "NEON RED": "FF073A",
  "FUSCHIA-PINK": "FF1493",
  "OPEN RED": "FF3030",
  "MAGNTA/FUSHA": "FF33CC",
  "RED ORANGE": "FF5349",
  "TOMATO RED": "FF6347",
  "LIGHT RED": "FF6666",
  "HOT PINK": "FF69B4",
  "NEON PINK": "FF6EC7",
  "CORAL ORANGE": "FF6F61",
  CORAL: "FF7F50",
  "DARK ORANGE": "FF8C00",
  "OPEN ORANGE": "FF8F00",
  "LT. MAJENTA": "FF99FF",
  ORANGE: "FFA500",
  "LT. PINK": "FFB6C0",
  "LT PINK": "FFB6C1",
  PINK: "FFC0CB",
  "LT. ORANGE": "FFCC99",
  "LT. PEACH": "FFD1B3",
  "LIGHT/PASTEL PI": "FFD1DC",
  GOLD: "FFD700",
  "MED.YELLOW": "FFD800",
  "LIGHT ORANGE": "FFD8B2",
  MUSTARD: "FFDB58",
  SKIN: "FFE0BD",
  PEACH: "FFE5B4",
  NUDE: "FFEBCD",
  "LEMON YELLOW": "FFF44F",
  "LT. BEIGE": "FFF8DC",
  "LT. YELLOW": "FFFACD",
  "LIGHT WHITE": "FFFAFA",
  CREAM: "FFFDD0",
  YELLOW: "FFFF00",
  "LIGHT YELLOW": "FFFFE0",
  IVORY: "FFFFF0",
  WHITE: "FFFFFF",
};

// export const BOBOGO_PROD_URL = "https://bobgo.extensions.fynd.com";
export const BOBOGO_PROD_URL = "https://bobgo.extensions.uat.fyndx1.de";
export const BOBOGO_UAT_URL = "https://bobgo.extensions.uat.fyndx1.de";
export const PROD_COMPANY_ID = "13465";
export const UAT_COMPANY_ID = "11874";