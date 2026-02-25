/**
 * Checkout Data Transformation Utilities
 *
 * Provides functions to transform Fynd address and cart item formats
 * to the API format required by the checkout service plan endpoints.
 */

/**
 * Country name to ISO code mapping
 * Add more countries as needed
 */
const COUNTRY_CODE_MAP = {
  "south africa": "ZA",
  southafrica: "ZA",
  za: "ZA",
  india: "IN",
  in: "IN",
  "united states": "US",
  usa: "US",
  us: "US",
  "united kingdom": "GB",
  uk: "GB",
  gb: "GB",
};

/**
 * Zone/State name to abbreviation mapping (by country)
 * Currently supports South Africa zones
 */
const ZONE_ABBREVIATION_MAP = {
  ZA: {
    gauteng: "GP",
    "western cape": "WC",
    "kwazulu-natal": "KZN",
    kzn: "KZN",
    "eastern cape": "EC",
    limpopo: "LP",
    mpumalanga: "MP",
    "north west": "NW",
    "free state": "FS",
    "northern cape": "NC",
  },
  IN: {
    maharashtra: "MH",
    delhi: "DL",
    karnataka: "KA",
    "tamil nadu": "TN",
    telangana: "TG",
    gujarat: "GJ",
    rajasthan: "RJ",
    "uttar pradesh": "UP",
    "west bengal": "WB",
    kerala: "KL",
  },
};

/**
 * Normalize country code from name or code
 *
 * @param {string} country - Country name or code
 * @returns {string} Normalized ISO country code (uppercase)
 */
export const normalizeCountryCode = (country) => {
  if (!country) return "";

  const countryLower = String(country).toLowerCase().trim();

  // Check if it's in the mapping
  if (COUNTRY_CODE_MAP[countryLower]) {
    return COUNTRY_CODE_MAP[countryLower];
  }

  // If it's already a 2-letter code, uppercase it
  if (countryLower.length === 2) {
    return countryLower.toUpperCase();
  }

  // If it's a 3-letter code, try to find the 2-letter equivalent
  // For now, just return as-is in uppercase
  return country.toUpperCase();
};

/**
 * Normalize zone/state code from name or code
 *
 * @param {string} zone - Zone/state name or code
 * @param {string} country - Country code (to determine zone mapping)
 * @returns {string} Normalized zone abbreviation (uppercase)
 */
export const normalizeZoneCode = (zone, country) => {
  if (!zone) return "";

  const normalizedCountry = normalizeCountryCode(country);
  const zoneLower = String(zone).toLowerCase().trim();

  // Check country-specific zone mapping
  const countryZoneMap = ZONE_ABBREVIATION_MAP[normalizedCountry];
  if (countryZoneMap && countryZoneMap[zoneLower]) {
    return countryZoneMap[zoneLower];
  }

  // If it's already an abbreviation (3 chars or less), uppercase it
  if (zoneLower.length <= 3) {
    return zoneLower.toUpperCase();
  }

  // Return as-is
  return zone;
};

/**
 * Transform Fynd address format to API format
 *
 * @param {Object} fyndAddress - Fynd address object
 * @returns {Object} Transformed address for API
 */
export const transformDeliveryAddress = (fyndAddress) => {
  if (!fyndAddress) return null;

  // Extract country code first (needed for zone normalization)
  const rawCountry =
    fyndAddress.country_iso_code ||
    fyndAddress.country_code ||
    fyndAddress.country ||
    "";
  const country = normalizeCountryCode(rawCountry);

  // Extract and normalize zone/state
  const rawZone =
    fyndAddress.state || fyndAddress.zone || fyndAddress.province || "";
  const zone = normalizeZoneCode(rawZone, country);

  // Extract postal code from various possible fields
  const code = String(
    fyndAddress.area_code ||
      fyndAddress.pincode ||
      fyndAddress.postal_code ||
      fyndAddress.zip ||
      fyndAddress.code ||
      "",
  );

  // Extract street address
  const streetAddress =
    fyndAddress.address ||
    fyndAddress.address1 ||
    fyndAddress.street_address ||
    "";

  // Extract local area (apartment, suite, etc.)
  const localArea =
    fyndAddress.area ||
    fyndAddress.address2 ||
    fyndAddress.local_area ||
    fyndAddress.locality ||
    "";

  // Extract city
  const city = fyndAddress.city || "";

  // Build the transformed address
  return {
    street_address: streetAddress,
    local_area: localArea,
    city: city,
    zone: zone,
    country: country,
    code: code,
  };
};

/**
 * Safely parse a numeric value from various formats
 *
 * @param {any} value - Value to parse
 * @param {number} defaultValue - Default value if parsing fails
 * @returns {number} Parsed number or default
 */
const safeParseNumber = (value, defaultValue = 0) => {
  if (value === null || value === undefined) return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : Math.max(0, parsed);
};

/**
 * Extract dimension value from item's article metadata
 *
 * @param {Object} item - Cart item
 * @param {string} key - Dimension key to extract
 * @returns {number} Dimension value or 0
 */
const extractDimension = (item, key) => {
  const article = item.article || {};
  const meta = article.meta || article._custom_json || {};

  // Try direct key
  if (meta[key] !== undefined && meta[key] !== null) {
    return safeParseNumber(meta[key]);
  }

  // Try product-level attributes
  const product = item.product || {};
  const attributes = product.attributes || {};
  if (attributes[key] !== undefined && attributes[key] !== null) {
    return safeParseNumber(attributes[key]);
  }

  return 0;
};

/**
 * Transform a single Fynd cart item to API format
 *
 * Backend API expects:
 * - description: string
 * - price: number (Required)
 * - quantity: number (Default: 1)
 * - weight_kg: number (Required)
 * - length_cm: number (Optional)
 * - width_cm: number (Optional)
 * - height_cm: number (Optional)
 *
 * @param {Object} item - Fynd cart item
 * @returns {Object} Transformed item for API
 */
export const transformCartItem = (item) => {
  const article = item.article || {};
  const product = item.product || {};

  // Extract product identifier for sku and code
  const identifier = article.identifier || product.item_code || "";
  const sku =
    typeof identifier === "object"
      ? identifier.upc || identifier.code || Object.values(identifier)[0] || ""
      : String(identifier);

  // Extract price (Required)
  const price =
    item.price_per_unit?.base?.effective ||
    item.price_per_unit?.converted?.effective ||
    0;

  // Extract quantity (Default: 1)
  const quantity = item.quantity || 1;

  // Extract product description/name
  const description = product.name || "";

  // Extract dimensions from article meta
  const lengthCm = extractDimension(item, "length_cm");
  const widthCm = extractDimension(item, "width_cm");
  const heightCm = extractDimension(item, "height_cm");
  const weightKg = extractDimension(item, "weight_kg");

  // Return fields as per backend API requirements
  return {
    sku: sku,
    code: sku,
    description: description,
    price: safeParseNumber(price),
    quantity: quantity,
    weight_kg: weightKg,
    length_cm: lengthCm,
    width_cm: widthCm,
    height_cm: heightCm,
  };
};

/**
 * Transform Fynd cart items array to API format
 *
 * @param {Array} fyndItems - Array of Fynd cart items
 * @returns {Array} Transformed items array for API
 */
export const transformCartItems = (fyndItems) => {
  if (!fyndItems || !Array.isArray(fyndItems)) {
    return [];
  }

  return fyndItems.map(transformCartItem);
};

/**
 * Validate transformed address has required fields
 *
 * @param {Object} address - Transformed address object
 * @returns {Object} Validation result { valid: boolean, errors: string[] }
 */
export const validateTransformedAddress = (address) => {
  const errors = [];

  if (!address) {
    return { valid: false, errors: ["Address is required"] };
  }

  if (!address.street_address) {
    errors.push("Street address is required");
  }

  if (!address.city) {
    errors.push("City is required");
  }

  if (!address.code) {
    errors.push("Postal code is required");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Validate transformed items array
 *
 * @param {Array} items - Transformed items array
 * @returns {Object} Validation result { valid: boolean, errors: string[] }
 */
export const validateTransformedItems = (items) => {
  const errors = [];

  if (!items || !Array.isArray(items)) {
    return { valid: false, errors: ["Items array is required"] };
  }

  if (items.length === 0) {
    return { valid: false, errors: ["At least one item is required"] };
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export default {
  normalizeCountryCode,
  normalizeZoneCode,
  transformDeliveryAddress,
  transformCartItem,
  transformCartItems,
  validateTransformedAddress,
  validateTransformedItems,
};
