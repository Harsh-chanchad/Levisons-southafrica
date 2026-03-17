import React from "react";
import Pixelbin, { transformations } from "@pixelbin/core";
import {
  DEFAULT_CURRENCY_LOCALE,
  DEFAULT_UTC_LOCALE,
  DIRECTION_ADAPTIVE_CSS_PROPERTIES,
  FLOAT_MAP,
  TEXT_ALIGNMENT_MAP,
  getReturnStatusFromTitle,
} from "./constant";

export const debounce = (func, wait) => {
  let timeout;
  const debouncedFunction = (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(function applyFunc() {
      func.apply(this, args);
    }, wait);
  };
  return debouncedFunction;
};

export const getGlobalConfigValue = (globalConfig, id) =>
  globalConfig?.props?.[id] ?? "";

export const getSocialIcon = (title) =>
  title && typeof title === "string" ? `footer-${title.toLowerCase()}` : "";

export function replaceQueryPlaceholders(queryFormat, value1, value2) {
  return queryFormat.replace("{}", value1).replace("{}", value2);
}

export const singleValuesFilters = {
  sortOn: true,
};

export function capitalize(str) {
  if (!str) return str; // Return the string as-is if it's empty or undefined
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export const numberWithCommas = (number = 0) => {
  let num = number;
  if (number?.toString()[0] === "-") {
    num = number?.toString()?.substring(1);
  }

  if (num) {
    let no =
      num?.toString()?.split(".")?.[0]?.length > 3
        ? `${num
            ?.toString()
            ?.substring(0, num?.toString()?.split(".")[0].length - 3)
            ?.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${num
            ?.toString()
            ?.substring(num?.toString()?.split(".")?.[0]?.length - 3)}`
        : num?.toString();

    if (number?.toString()[0] === "-") {
      no = `-${no}`;
    }
    return no;
  }
  return 0;
};
export function isRunningOnClient() {
  if (typeof window !== "undefined") {
    return globalThis === window;
  }

  return false;
}

export const copyToClipboard = (str) => {
  const el = document.createElement("textarea");
  el.value = str;
  el.setAttribute("readonly", "");
  el.style.position = "absolute";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  const selected =
    document.getSelection().rangeCount > 0
      ? document.getSelection().getRangeAt(0)
      : false;
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
  if (selected) {
    document.getSelection().removeAllRanges();
    document.getSelection().addRange(selected);
  }
};

export function convertDate(dateString, locale = "en-US") {
  if (!dateString) return "";

  // Fix for API returning IST time as UTC (e.g. 12:22 IST sent as 12:22 Z)
  // We replace 'Z' with '+05:30' so it's parsed as IST, then converted to SAST.
  let correctedString = dateString;
  if (typeof dateString === "string" && dateString.endsWith("Z")) {
    correctedString = dateString.replace("Z", "+05:30");
  }

  const date = new Date(correctedString);

  const options = {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
    timeZone: "Africa/Johannesburg",
  };

  const formatter = new Intl.DateTimeFormat(locale, options);
  const formattedDate = formatter.format(date);

  return formattedDate;
}

export const convertUTCDateToLocalDate = (date, format, locale = "en-US") => {
  let frm = format;
  if (!frm) {
    frm = {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    };
  }
  const utcDate = new Date(date);
  // Convert the UTC date to the local date using toLocaleString() with specific time zone
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const options = {
    ...frm,
    timeZone: browserTimezone,
  };
  // Convert the UTC date and time to the desired format
  const formattedDate = utcDate
    .toLocaleString(locale, options)
    .replace(" at ", ", ");
  return formattedDate;
};

export function validateName(name) {
  const regexp = /^[a-zA-Z0-9-_'. ]+$/;
  return regexp.test(String(name).toLowerCase().trim());
}

export function validateEmailField(value) {
  const emailPattern =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return emailPattern.test(value);
}

export function validatePhone(phoneNo) {
  const re = /^[0-9]{10}$/;
  return phoneNo && phoneNo.length && re.test(phoneNo.trim());
}

export function validatePasswordField(value) {
  const passwordPattern =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[`~\!@#\$%\^\&\*\(\)\-_\=\+\[\{\}\]\\|;:\'",<.>\/\?€£¥₹§±])[A-Za-z\d`~\!@#\$%\^\&\*\(\)\-_\=\+\[\{\}\]\\|;:\'",<.>\/\?€£¥₹§±]{8,}$/;
  return passwordPattern.test(value);
}

export function checkIfNumber(value) {
  const numberPattern = /^[0-9]+$/;
  return numberPattern.test(value);
}

export function isEmptyOrNull(obj) {
  return (
    obj === null ||
    obj === undefined ||
    (typeof obj === "object" && Object.keys(obj).length === 0)
  );
}

export const transformImage = (url, widthOrKey, heightOrWidth) => {
  let updatedUrl = url;
  const isKeyBased = typeof widthOrKey === "string";
  const width = isKeyBased ? heightOrWidth : widthOrKey;
  const height = isKeyBased ? undefined : heightOrWidth;
  try {
    const obj = Pixelbin.utils.urlToObj(url);
    if (width || height) {
      const pixelbin = new Pixelbin({
        cloudName: obj.cloudName,
        zone: obj.zone || "default",
      });

      const resizeOptions = {
        dpr: 1,
      };

      if (width) {
        resizeOptions.width = width;
      }

      if (height) {
        resizeOptions.height = height;
      }

      const resizeTransformation = transformations.Basic.resize(resizeOptions);

      updatedUrl = pixelbin
        .image(obj.workerPath)
        .setTransformation(resizeTransformation)
        .getUrl();
    }
    return updatedUrl;
  } catch (error) {
    // Pixelbin parsing failed; fall through to CDN resize if possible.
  }

  if (!width) {
    return updatedUrl;
  }

  const sizeKey = isKeyBased ? widthOrKey : getFyndSizeKey(updatedUrl);
  if (sizeKey) {
    const isAlreadyResize =
      typeof sizeKey === "string" && sizeKey.startsWith("resize-");
    if (!isAlreadyResize) {
      updatedUrl = updatedUrl.replace(
        new RegExp(`/${sizeKey}/`),
        `/resize-w:${width}/`,
      );
    }
  }

  try {
    const parsedUrl = new URL(updatedUrl);
    parsedUrl.searchParams.append("dpr", 1);
    return parsedUrl.toString();
  } catch (error) {
    return updatedUrl;
  }
};

export function updateGraphQueryWithValue(mainString, replacements) {
  if (!mainString || !replacements || !Array.isArray(replacements)) {
    return mainString;
  }
  let mStr = mainString;
  // Iterate over the replacements and replace each occurrence in the main string
  replacements.forEach((replacement) => {
    const [search, replaceWith] = replacement;
    if (search && replaceWith) {
      mStr = mainString.split(search).join(replaceWith);
    }
  });
  return mStr;
}

export function throttle(func, wait) {
  let waiting = false;

  function throttleHandler(...args) {
    if (waiting) {
      return;
    }

    waiting = true;
    setTimeout(function executeFunction() {
      func.apply(this, args);
      waiting = false;
    }, wait);
  }

  return throttleHandler;
}

export const detectMobileWidth = () => {
  if (isRunningOnClient()) {
    if (window && window.screen?.width <= 768) {
      return true;
    }
    return false;
  }
};

export function sanitizeHTMLTag(data) {
  return typeof data === "string" ? data.replace(/[<>"]/g, "") : "";
}

export const getProductImgAspectRatio = (
  global_config,
  defaultAspectRatio = 1,
) => {
  const productImgWidth = global_config?.product_img_width;
  const productImgHeight = global_config?.product_img_height;
  if (productImgWidth && productImgHeight) {
    const aspectRatio = Number(productImgWidth / productImgHeight).toFixed(2);
    return aspectRatio >= 0.6 && aspectRatio <= 1
      ? aspectRatio
      : defaultAspectRatio;
  }

  return defaultAspectRatio;
};

export const currencyFormat = (value, currencySymbol, locale = "en-IN") => {
  const formattingLocale = `${locale}-u-nu-latn`;

  if (value != null) {
    const formattedValue = value.toLocaleString(formattingLocale);

    if (currencySymbol && /^[A-Z]+$/.test(currencySymbol)) {
      return `${currencySymbol} ${formattedValue}`;
    }

    if (currencySymbol) {
      return `${currencySymbol}${formattedValue}`;
    }

    return formattedValue;
  }

  return "";
};

export const getReviewRatingData = (customMeta) => {
  const data = {};

  if (customMeta && customMeta.length) {
    customMeta.forEach((item) => {
      if (item.key) {
        data[item.key] = Number(item?.value || "");
      }
    });

    const avgRating = data.rating_sum / data.rating_count;

    data.avg_ratings = Number(Number(avgRating).toFixed(1)) || 0;
  }

  return data;
};
export function removeCookie(name) {
  if (isRunningOnClient()) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
}

export function getCookie(key) {
  if (isRunningOnClient()) {
    const name = `${key}=`;
    const decoded = decodeURIComponent(document.cookie);
    const cArr = decoded.split("; ");
    let res;
    cArr.forEach((val) => {
      if (val.indexOf(name) === 0) res = val.substring(name.length);
    });
    if (!res) {
      return "";
    }
    try {
      return JSON.parse(res);
    } catch (e) {
      return res || null;
    }
  } else {
    return null;
  }
}

export const getValidLocales = (languagesList) => {
  return languagesList.map((lang) => lang.locale);
};

const isValidLocale = (tag) => {
  try {
    new Intl.Locale(tag);
    return true;
  } catch {
    return false;
  }
};

export const formatLocale = (locale, countryCode, isCurrencyLocale = false) => {
  if ((locale === "en" || !locale) && isCurrencyLocale) {
    return DEFAULT_CURRENCY_LOCALE;
  }
  if (locale === "en" || !locale) {
    return DEFAULT_UTC_LOCALE;
  }
  const finalLocale = locale.includes("-")
    ? locale
    : `${locale}${countryCode ? "-" + countryCode : ""}`;
  return isValidLocale(finalLocale) ? finalLocale : DEFAULT_UTC_LOCALE;
};

export const getDirectionAdaptiveValue = (cssProperty, value) => {
  switch (cssProperty) {
    case DIRECTION_ADAPTIVE_CSS_PROPERTIES.TEXT_ALIGNMENT:
      return TEXT_ALIGNMENT_MAP[value];
    case DIRECTION_ADAPTIVE_CSS_PROPERTIES.FLOAT:
      return FLOAT_MAP[value];
    default:
      return value;
  }
};
export function createFieldValidation(field, t) {
  if (!field) return () => {};
  const { slug, display_name, required, validation } = field;
  const { type, regex } = validation || {};
  if (slug === "phone") {
    return (value) => {
      if (required && !value?.mobile?.trim()) {
        return `${display_name} ${t("resource.common.address.is_required")}`;
      }
      if (!value || !value.isValidNumber) {
        return t("resource.common.address.invalid_phone_number");
      }
      return true;
    };
  }
  return (v) => {
    const value = v?.display_name || v;
    if (required && !value) {
      return `${display_name} ${t("resource.common.address.is_required")}.`;
    }

    if ((required || value) && type === "regex" && regex?.value) {
      try {
        const regExp = new RegExp(regex.value);
        if (!regExp.test(value)) {
          return `${t("resource.common.invalid")} ${display_name}`;
        }
      } catch (error) {
        return `${t("resource.common.invalid")} ${display_name}`;
      }
    }
    const { min, max } = regex?.length || {};
    if (
      (required || value) &&
      ((max && value.length > max) || (min && value.length < min))
    ) {
      return `${display_name} ${t("resource.common.validation_length", { min: min || 0, max: max || "∞" })}`;
    }
    return true;
  };
}

export function createLocalitiesPayload(slug, fieldsMap, values) {
  if (!slug) return {};
  const field = fieldsMap?.[slug];
  let result = {};
  if (field?.prev) {
    result = {
      ...result,
      ...createLocalitiesPayload(field?.prev, fieldsMap, values),
    };
  }
  result[slug] = values?.[slug]?.display_name || values?.[slug] || undefined;
  return result;
}

export const resetScrollPosition = () => {
  if (typeof window !== "undefined") {
    window?.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }
};

export const getConfigFromProps = (props) => {
  const getConfigValue = (key) => ({ [key]: props?.[key]?.value });

  return Object.keys(props)?.reduce(
    (acc, curr) => ({ ...getConfigValue(curr), ...acc }),
    {},
  );
};

export function getLocalizedRedirectUrl(path = "", currentLocale) {
  // Ensure path starts with a slash
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // If we have a non-English locale and path doesn't already have it
  if (
    currentLocale &&
    currentLocale !== "en" &&
    !normalizedPath.startsWith(`/${currentLocale}`)
  ) {
    return `/${currentLocale}${normalizedPath}`;
  }

  return normalizedPath;
}

export function spaNavigate(path) {
  // SSR / very old browsers
  if (
    typeof window === "undefined" ||
    !window.history ||
    !window.history.pushState
  ) {
    window.location.href = path;
    return;
  }

  const current = window.location.pathname + window.location.search;
  if (current === path) return; // no-op

  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function translateDynamicLabel(input, t) {
  if (!input) return "";
  const safeInput = input
    .toLowerCase()
    .replace(/\//g, "_") // replace slashes with underscores
    .replace(/[^a-z0-9_\s]/g, "") // remove special characters except underscores and spaces
    .trim()
    .replace(/\s+/g, "_"); // replace spaces with underscores

  const translationKey = `resource.dynamic_label.${safeInput}`;
  const translated = t(translationKey);

  return translated.split(".").pop() === safeInput ? input : translated;
}
export const getAddressStr = (item, isAddressTypeAvailable) => {
  if (!item || typeof item !== "object") {
    return "";
  }
  try {
    const parts = [
      item.address || "",
      item.area || "",
      item.landmark?.length > 0 ? item.landmark : "",
      item.sector || "",
      item.city || "",
      item.state || "",
    ].filter(Boolean);

    if (isAddressTypeAvailable && item.address_type) {
      parts.unshift(item.address_type);
    }
    let addressStr = parts.join(", ");
    if (item.area_code) {
      addressStr += ` ${item.area_code}`;
    }
    if (item.country) {
      addressStr += `, ${item.country}`;
    }
    return addressStr;
  } catch (error) {
    console.error("Error constructing address string:", error);
    return "";
  }
};

export const getAddressFromComponents = (components, name) => {
  const typeToName = Object.fromEntries(
    components.flatMap(({ long_name, short_name, types }) =>
      types.map((type) => [type, { short_name, long_name }]),
    ),
  );

  const address = [
    name,
    typeToName.premise?.long_name || null,
    typeToName.street_number?.long_name || null,
    typeToName.route?.long_name || null,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    address: address || null,
    area: typeToName["sublocality_level_2"]?.long_name || null,
    landmark: typeToName["sublocality_level_1"]?.long_name || null,
    city: typeToName["locality"]?.long_name || null,
    state: typeToName["administrative_area_level_1"]?.long_name || null,
    area_code: typeToName["postal_code"]?.long_name || null,
    country: typeToName["country"]?.long_name || null,
    country_iso_code: typeToName["country"]?.short_name || null,
  };
};

export function getDefaultLocale(locales) {
  const defaultLocaleObj = locales.find((item) => item.is_default === true);
  return defaultLocaleObj ? defaultLocaleObj.locale : null;
}

export function isLocalePresent(locale, localesArray = []) {
  return localesArray.some((item) => item.locale === locale);
}

export function addLocaleToShareCartUrl(url, locale, supportedLocales) {
  try {
    // Extract valid locale codes from supportedLocales.items
    const validLocaleCodes = (supportedLocales?.items || []).map(
      (item) => item.locale,
    );

    if (!locale || locale === "en" || !validLocaleCodes.includes(locale))
      return url;

    const parsedUrl = new URL(url);
    const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);

    // Replace the locale if one is already present
    if (validLocaleCodes.includes(pathSegments[0])) {
      pathSegments[0] = locale;
    } else {
      pathSegments.unshift(locale);
    }

    parsedUrl.pathname = "/" + pathSegments.join("/");
    return parsedUrl.toString();
  } catch (e) {
    console.error("Invalid URL:", e);
    return url;
  }
}

export function getLocaleDirection(fpi) {
  const dir = fpi?.store?.getState()?.custom?.currentLocaleDetails?.direction;
  return dir || "ltr";
}

export function getDiscountPercentage({ markedPrice, effectivePrice }) {
  if (markedPrice === effectivePrice) return;
  return Math.floor(((markedPrice - effectivePrice) / markedPrice) * 100);
}

export function getGroupedShipmentBags(
  bags,
  { includePromoBags = true, isPartialCheck = false } = {},
) {
  if (!bags) {
    return {
      bags: [],
      bundleGroups: {},
      bundleGroupArticles: {},
    };
  }

  const shipmentBags = [];
  const bundleGroups = new Map();
  const bundleGroupArticles = new Map();
  const hasBaseInBag = new Set();
  const bundleGroupRepresentative = new Map(); // Track first item of each bundle group

  for (const bag of bags) {
    const bundleDetails = bag?.bundle_details;
    const bundleGroupId = bundleDetails?.bundle_group_id;
    const isBase = !!bundleDetails?.is_base;
    const isPartialReturn =
      !!bundleDetails?.return_config?.allow_partial_return;

    if (!includePromoBags && Object.keys(bag?.parent_promo_bags)?.length > 0) {
      continue;
    }

    if (bundleGroupId && (!isPartialCheck || !isPartialReturn)) {
      if (isBase && !hasBaseInBag.has(bundleGroupId)) {
        shipmentBags.push(bag);
        hasBaseInBag.add(bundleGroupId);
      } else if (
        !isBase &&
        !hasBaseInBag.has(bundleGroupId) &&
        !bundleGroupRepresentative.has(bundleGroupId)
      ) {
        // If no base item exists yet, use the first child item as representative
        bundleGroupRepresentative.set(bundleGroupId, bag);
      }

      if (!bundleGroups.has(bundleGroupId)) {
        bundleGroups.set(bundleGroupId, []);
        bundleGroupArticles.set(bundleGroupId, new Map());
      }
      bundleGroups.get(bundleGroupId).push(bag);
      bundleGroupArticles
        .get(bundleGroupId)
        .set(bundleDetails?.article_bundle_id, bag);
    } else {
      shipmentBags.push(bag);
    }
  }

  // Add representative items for bundle groups that have no base item
  for (const [bundleGroupId, representativeBag] of bundleGroupRepresentative) {
    if (!hasBaseInBag.has(bundleGroupId)) {
      shipmentBags.push(representativeBag);
    }
  }

  return {
    bags: shipmentBags,
    bundleGroups: Object.fromEntries(bundleGroups),
    bundleGroupArticles: Object.fromEntries(
      [...bundleGroupArticles].map(([id, articles]) => [
        id,
        [...articles.values()],
      ]),
    ),
  };
}

export const areObjectsEqual = (obj1, obj2) => {
  const arraysEqual = (arr1, arr2) => {
    if (arr1.length !== arr2.length) return false;
    const sortedArr1 = arr1.slice().sort();
    const sortedArr2 = arr2.slice().sort();
    return sortedArr1.every((value, index) => value === sortedArr2[index]);
  };

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!arraysEqual(obj1[key], obj2[key])) return false;
  }

  return true;
};

export const getVariantIdsObject = (variants) => {
  const variantIds = {};
  variants?.map((variant) => {
    variantIds[variant?.header] = variant?.items?.map(
      (varientItem) => varientItem?.uid,
    );
  });
  return variantIds;
};

// Track nested body scroll locks to avoid double lock/unlock

let bodyScrollPrevTop = "0px";

export const lockBodyScroll = () => {
  if (!isRunningOnClient() || document.body.style.position === "fixed") return;
  const { scrollY } = window;
  bodyScrollPrevTop = `-${scrollY}px`;
  document.body.style.position = "fixed";
  document.body.style.top = bodyScrollPrevTop;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.overflow = "hidden";
};

export const unlockBodyScroll = () => {
  if (!isRunningOnClient() || document.body.style.position !== "fixed") return;
  const scrollYTop = document.body.style.top || bodyScrollPrevTop || "0px";
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.overflow = "";
  const y = parseInt(scrollYTop || "0", 10) * -1;
  window.scrollTo(0, y);
  bodyScrollPrevTop = "0px";
};

export function priceFormatCurrencySymbol(symbol, price = 0) {
  const hasAlphabeticCurrency = /^[A-Za-z]+$/.test(symbol);
  let sanitizedPrice = price;
  if (typeof price !== "string") {
    let num = price;

    if (!isNaN(price)) num = roundToDecimals(price);
    if (num?.toString()[0] === "-") {
      num = num?.toString()?.substring(1);
    }

    if (num) {
      sanitizedPrice =
        num?.toString()?.split(".")?.[0].length > 3
          ? `${num
              ?.toString()
              ?.substring(0, num?.toString()?.split(".")?.[0]?.length - 3)
              ?.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${num
              ?.toString()
              ?.substring(num?.toString()?.split?.(".")?.[0]?.length - 3)}`
          : num?.toString();
    } else {
      sanitizedPrice = 0;
    }
  }

  return `${price.toString()[0] === "-" ? "-" : ""}${
    hasAlphabeticCurrency
      ? `${symbol} ${sanitizedPrice}`
      : `${symbol}${sanitizedPrice}`
  }`;
}

export function roundToDecimals(number, decimalPlaces = 2) {
  const factor = Math.pow(10, decimalPlaces);
  return Math.round(number * factor) / factor;
}

export function deepEqual(obj1, obj2) {
  // Check if both objects are the same reference
  if (obj1 === obj2) {
    return true;
  }
  console.log(obj1, obj2);
  // Check if both are objects and not null
  if (
    typeof obj1 !== "object" ||
    obj1 === null ||
    typeof obj2 !== "object" ||
    obj2 === null
  ) {
    return false;
  }

  // Get the keys of both objects
  let keys1 = Object.keys(obj1);
  let keys2 = Object.keys(obj2);

  // Check if both objects have the same number of keys
  if (keys1.length !== keys2.length) {
    return false;
  }

  // Check if all keys and their values are the same
  for (let key of keys1) {
    // Recursively check for nested objects
    if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
}

/**
 * Extract user's full name from user object
 * @param {Object} user - User object
 * @returns {string} Full name or empty string
 */
export const getUserFullName = (user) => {
  if (!user) return "";

  const { first_name, last_name } = user;
  if (first_name && last_name) {
    return `${first_name} ${last_name}`.trim();
  }
  return first_name || last_name || "";
};

/**
 * Extract primary phone number from user object
 * @param {Object} user - User object
 * @returns {Object} Phone object with mobile and countryCode or null
 */
export const getUserPrimaryPhone = (user) => {
  if (!user || !user.phone_numbers || !Array.isArray(user.phone_numbers)) {
    return null;
  }

  const primaryPhone = user.phone_numbers.find((phone) => phone.primary);
  if (!primaryPhone) return null;

  const countryCode = primaryPhone.country_code?.toString() || "27";
  const mobile = primaryPhone.phone || "";

  return {
    mobile,
    countryCode,
  };
};

/**
 * Extract primary email from user object
 * @param {Object} user - User object
 * @returns {string} Primary email or empty string
 */
export const getUserPrimaryEmail = (user) => {
  if (!user || !user.emails || !Array.isArray(user.emails)) {
    return "";
  }

  const primaryEmail = user.emails.find((email) => email.primary);
  return primaryEmail?.email || "";
};

/**
 * Extract all user data needed for address form autofill
 * @param {Object} user - User object
 * @param {boolean} isGuestUser - Whether user is guest
 * @returns {Object} Autofill data or empty object
 */
export const getUserAutofillData = (user, isGuestUser = false) => {
  if (!user || isGuestUser) {
    return {};
  }

  return {
    name: getUserFullName(user),
    phone: getUserPrimaryPhone(user),
    email: getUserPrimaryEmail(user),
  };
};

export const translateValidationMessages = (validationObject, t) => {
  const updatedValidation = { ...validationObject };

  Object.keys(updatedValidation).forEach((key) => {
    const rule = updatedValidation[key];

    if (typeof rule === "object" && rule.message) {
      rule.message = translateDynamicLabel(rule.message, t);
    } else if (typeof rule === "string") {
      updatedValidation[key] = translateDynamicLabel(rule, t);
    }
  });

  return updatedValidation;
};

/**
 * Function to parse markdown links and format text
 * @param {string} text - The text to parse
 * @returns {Array} Array of segments with type and content
 */
export const parseFormattedText = (text) => {
  if (!text) return null;

  const segments = [];
  let lastIndex = 0;

  // First, process email/phone links in format: {[link](label)}
  // Display: label (from parentheses), Link href: mailto:link or tel:link (from brackets)
  const emailPhoneLinkRegex = /\{\[([^\]]+)\]\(([^)]+)\)\}/g;
  const emailPhoneMatches = [];
  let emailPhoneMatch;

  while ((emailPhoneMatch = emailPhoneLinkRegex.exec(text)) !== null) {
    const linkValue = emailPhoneMatch[1]; // Value in brackets - used for href
    const displayLabel = emailPhoneMatch[2]; // Label in parentheses - displayed

    // Determine if it's an email (contains @) or phone (starts with + or is a number)
    let linkUrl;
    if (linkValue.includes("@")) {
      // It's an email
      linkUrl = `mailto:${linkValue}`;
    } else {
      // Check if it's a phone number
      const digitsOnly = linkValue.replace(/\D/g, "");
      // If it has digits and no @, treat it as a phone number
      if (digitsOnly.length > 0) {
        // Phone number: clean it for tel: link (remove spaces, dashes, parentheses)
        linkUrl = `tel:${linkValue.replace(/[\s\-()]/g, "")}`;
      } else {
        // No digits found, default to mailto
        linkUrl = `mailto:${linkValue}`;
      }
    }

    emailPhoneMatches.push({
      index: emailPhoneMatch.index,
      length: emailPhoneMatch[0].length,
      text: displayLabel, // Display the label from parentheses
      url: linkUrl, // Link to value from brackets with mailto: or tel: prefix
      type: "emailPhone",
    });
  }

  // Second, process markdown links: [link](label)
  // Display: link (from brackets), Link to: label (from parentheses)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const linkMatches = [];
  let linkMatch;

  while ((linkMatch = linkRegex.exec(text)) !== null) {
    // Skip if this markdown link is inside an email/phone link
    const isInsideEmailPhone = emailPhoneMatches.some(
      (m) => linkMatch.index >= m.index && linkMatch.index < m.index + m.length,
    );
    if (!isInsideEmailPhone) {
      const linkText = linkMatch[1];
      let linkUrl = linkMatch[2];

      // Convert URL to /sections/{url} format if it doesn't start with http or /
      if (
        !linkUrl.startsWith("http") &&
        !linkUrl.startsWith("/") &&
        !linkUrl.startsWith("mailto:") &&
        !linkUrl.startsWith("tel:")
      ) {
        linkUrl = `/sections/${linkUrl.toLowerCase().replace(/\s+/g, "-")}`;
      } else if (
        !linkUrl.startsWith("http") &&
        !linkUrl.startsWith("/sections/") &&
        !linkUrl.startsWith("mailto:") &&
        !linkUrl.startsWith("tel:")
      ) {
        if (linkUrl.startsWith("/")) {
          linkUrl = linkUrl.substring(1);
        }
        linkUrl = `/sections/${linkUrl.toLowerCase().replace(/\s+/g, "-")}`;
      }

      linkMatches.push({
        index: linkMatch.index,
        length: linkMatch[0].length,
        text: linkText,
        url: linkUrl,
        type: "link",
      });
    }
  }

  // Combine and sort all matches by index
  const allMatches = [...emailPhoneMatches, ...linkMatches].sort(
    (a, b) => a.index - b.index,
  );

  // If there are no links, parse the entire text for bold
  if (allMatches.length === 0) {
    const boldSegments = parseBoldText(text);
    return boldSegments.length > 0
      ? boldSegments
      : [{ type: "text", content: text }];
  }

  // Process matches in order
  allMatches.forEach((match) => {
    // Add text before the match
    if (match.index > lastIndex) {
      const beforeText = text.substring(lastIndex, match.index);
      // Parse bold text in the before text
      const boldSegments = parseBoldText(beforeText);
      segments.push(...boldSegments);
    }

    // Add the link
    if (match.type === "emailPhone") {
      segments.push({
        type: "emailPhone",
        text: match.text,
        url: match.url,
      });
    } else {
      segments.push({
        type: "link",
        text: match.text,
        url: match.url,
      });
    }

    lastIndex = match.index + match.length;
  });

  // Add remaining text and parse bold
  if (lastIndex < text.length) {
    const remainingText = text.substring(lastIndex);
    const boldSegments = parseBoldText(remainingText);
    segments.push(...boldSegments);
  }

  return segments.length > 0 ? segments : [{ type: "text", content: text }];
};

/**
 * Parse bold text marked with **text**
 * @param {string} text - Text to parse for bold markers
 * @returns {Array} Array of text segments with bold markers
 */
const parseBoldText = (text) => {
  if (!text) return [{ type: "text", content: "" }];

  const boldRegex = /\*\*([^*]+)\*\*/g;
  const segments = [];
  let lastIndex = 0;
  let match;

  while ((match = boldRegex.exec(text)) !== null) {
    // Add text before the bold
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: text.substring(lastIndex, match.index),
      });
    }

    // Add the bold text
    segments.push({
      type: "bold",
      content: match[1],
    });

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    segments.push({
      type: "text",
      content: text.substring(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: "text", content: text }];
};

/**
 * Function to convert text to URL slug
 * @param {string} text - The text to convert
 * @returns {string} URL slug
 */
export const textToUrl = (text) => {
  return text.toLowerCase().replace(/\s+/g, "-");
};

/**
 * Render parsed segments with React components
 * @param {Array} segments - Parsed segments from parseFormattedText
 * @param {React.Component} LinkComponent - The link component to use (e.g., FDKLink)
 * @param {string} linkClassName - CSS class name for links
 * @param {string} emailPhoneClassName - CSS class name for email/phone links
 * @param {Object} styles - CSS module styles object
 * @returns {Array} Array of React elements

 */
export const renderParsedText = (
  segments,
  LinkComponent,
  linkClassName,
  emailPhoneClassName,
  styles,
) => {
  if (!segments || segments.length === 0) return null;

  return segments.map((segment, index) => {
    if (segment.type === "link") {
      return (
        <LinkComponent
          key={`link-${index}`}
          to={segment.url}
          className={linkClassName}
          onClick={(e) => {
            // Ensure link navigation works
            e.stopPropagation();
          }}
        >
          {segment.text}
        </LinkComponent>
      );
    }
    if (segment.type === "emailPhone") {
      return (
        <a
          key={`emailPhone-${index}`}
          href={segment.url}
          className={emailPhoneClassName || linkClassName}
          onClick={(e) => {
            // Ensure link navigation works
            e.stopPropagation();
          }}
        >
          {segment.text}
        </a>
      );
    }
    if (segment.type === "bold") {
      return (
        <strong key={`bold-${index}`} className={styles?.supportAnswerBold}>
          {segment.content}
        </strong>
      );
    }
    return <span key={`text-${index}`}>{segment.content}</span>;
  });
};

/**
 * Function to render answer with link parsing
 * @param {string} answer - The answer text to render
 * @param {Object} options - Configuration options
 * @param {React.Component} options.LinkComponent - The link component to use
 * @param {Object} options.styles - CSS module styles object
 * @returns {Array} Array of React elements
 */
export const renderAnswer = (answer, options = {}) => {
  if (!answer) return null;

  const { LinkComponent, styles } = options;

  // Check if answer contains HTML anchor tags
  if (answer.includes("<a href=") || answer.includes("<a>")) {
    return <div dangerouslySetInnerHTML={{ __html: answer }} />;
  }

  // Remove literal \n text first, then split by actual newlines
  const cleanedAnswer = answer.replace(/\\n/g, "");
  const lines = cleanedAnswer.split("\n");
  const elements = [];

  lines.forEach((line, idx) => {
    if (!line.trim()) {
      // Empty line - add spacing
      elements.push(
        <div
          key={`space-${idx}`}
          className={styles?.supportAnswerSpacing}
        ></div>,
      );
      return;
    }

    // Check if line contains markdown link, email/phone link format, or bold text
    const hasMarkdownLink = /\[([^\]]+)\]\(([^)]+)\)/.test(line);
    const hasEmailPhoneLink = /\{\[([^\]]+)\]\(([^)]+)\)\}/.test(line);
    const hasBoldText = /\*\*([^*]+)\*\*/.test(line);

    if (hasMarkdownLink || hasEmailPhoneLink || hasBoldText) {
      // Parse the line for links and bold text
      const parsedSegments = parseFormattedText(line);

      if (parsedSegments && parsedSegments.length > 0) {
        elements.push(
          <p key={`p-${idx}`}>
            {renderParsedText(
              parsedSegments,
              LinkComponent,
              styles?.supportAnswerLink || styles?.faqAnswerLink,
              styles?.supportEmailPhoneLink || styles?.faqEmailPhoneLink,
              styles,
            )}
          </p>,
        );
      } else {
        elements.push(<p key={`p-${idx}`}>{line}</p>);
      }
    } else {
      // Plain text line - render as plain text
      elements.push(<p key={`p-${idx}`}>{line}</p>);
    }
  });

  return elements;
};

/**
 * Render description text (plain or HTML). Used by store-detail CoachHandbag etc.
 * @param {string} text - Description text
 * @param {Object} options - Optional { LinkComponent, useParagraphMargin }
 * @returns {React.ReactNode}
 */
export const renderDescription = (text, options = {}) => {
  if (!text) return null;
  if (typeof text !== "string") return text;
  if (text.includes("<a ") || text.includes("<p>") || text.includes("<br")) {
    return <span dangerouslySetInnerHTML={{ __html: text }} />;
  }
  return text;
};

/**
 * Get return status from shipment_status.title
 * Maps Return flow statuses to display labels
 * @param {Object} shipmentStatus - Shipment status object with title property
 * @returns {string|null} Mapped return status or null if not a return status
 */
export const getReturnStatusFromShipmentStatus = (shipmentStatus) => {
  if (!shipmentStatus?.title) {
    return null;
  }

  const statusTitle = shipmentStatus.title;

  // First, try to get return status from centralized mapping
  const returnStatus = getReturnStatusFromTitle(statusTitle);
  if (returnStatus) {
    return returnStatus;
  }

  const normalizedTitle = statusTitle.toLowerCase();
  const returnStatusKeywords = ["return", "refund"];

  const isReturnStatus = returnStatusKeywords.some((keyword) =>
    normalizedTitle.includes(keyword),
  );

  if (isReturnStatus) {
    return "Return Initiated";
  }

  return null;
};

export const sanitizeAddressForApi = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  const out = { ...obj };
  Object.keys(out).forEach((key) => {
    const val = out[key];
    if (val != null && typeof val === "object" && !Array.isArray(val)) {
      // Don't treat phone as dropdown: it has .mobile/.countryCode, not .key/.display
      if (key === "phone" && ("mobile" in val || "countryCode" in val)) return;
      // Dropdowns return { key, display }; normalize to string
      if (
        typeof val.key !== "undefined" ||
        typeof val.display !== "undefined"
      ) {
        out[key] =
          val.key != null ? String(val.key) : String(val.display ?? "");
      }
    }
  });
  delete out.firstName;
  delete out.lastName;
  return out;
};

export function generateStoreSlug(storeName) {
  if (!storeName) return "";

  return (
    storeName
      .toLowerCase()
      .trim()
      // Replace spaces, hyphens, and special characters with hyphens
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, "")
  );
}

export function findStoreBySlug(stores, slug) {
  if (!stores || !Array.isArray(stores) || !slug) return null;

  return (
    stores.find((store) => {
      const storeSlug = generateStoreSlug(store.store_name);
      return storeSlug === slug;
    }) || null
  );
}

export function parseColorHexMapping(colorHexMappingStr) {
  try {
    return JSON.parse(colorHexMappingStr || "{}");
  } catch {
    return {};
  }
}

export function getHexForColor(colorHexMap, colorName, fallbackHex = "") {
  if (!colorName) return fallbackHex;
  return colorHexMap[colorName] || fallbackHex;
}

