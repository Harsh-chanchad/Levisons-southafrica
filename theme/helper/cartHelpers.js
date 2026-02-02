import { ADD_TO_CART, FULFILLMENT_OPTIONS } from "../queries/pdpQuery";
import { fetchCartDetails } from "../page-layouts/cart/useCart";
import { translateDynamicLabel } from "./utils";

export const HARD_CODED_MAX_QTY = 5;
export const MAX_QTY_MESSAGE =
  "The maximum quantity of this item is already in your cart.";

export const getProductQuantityFromCartData = (cartData, productUid) => {
  const items = cartData?.cart_items?.items || cartData?.items || [];
  return items.reduce((total, item) => {
    if (item?.product?.uid === productUid) {
      return total + (item?.quantity || 0);
    }
    return total;
  }, 0);
};

export const getProductQuantityFromCartItems = (cartItems, productUid) => {
  return Object.values(cartItems || {}).reduce((total, item) => {
    if (item?.product?.uid === productUid) {
      return total + (item?.quantity || 0);
    }

    return total;
  }, 0);
};

export const isProductQuantityLimitReached = ({
  cartData,
  cartItems,
  productUid,
  maxQty = HARD_CODED_MAX_QTY,
}) => {
  if (!productUid) return false;
  console.log('cartData', cartData)
  const quantity = cartData
    ? getProductQuantityFromCartData(cartData, productUid)
    : getProductQuantityFromCartItems(cartItems, productUid);
    console.log('isProductQuantityLimitReached quantity', quantity)
  return quantity >= maxQty;
};

export const getMaxQtyMessage = (t) => {
  const translated = t ? t("resource.product.max_quantity_reached") : "";
  if (translated && translated !== "resource.product.max_quantity_reached") {
    return translated;
  }
  return MAX_QTY_MESSAGE;
};

export const getMoqQuantity = (moq, availableQty, fallbackQuantity) => {
  if (!moq) return fallbackQuantity;
  if (availableQty > moq?.increment_unit) {
    return moq?.increment_unit;
  }
  return moq?.minimum ?? 1;
};

export const getMoqLimits = (moq, availableQty) => ({
  incrementDecrementUnit: moq?.increment_unit ?? 1,
  minCartQuantity: moq?.minimum || 1,
  maxCartQuantity: Math.min(
    moq?.maximum || Number.POSITIVE_INFINITY,
    availableQty || 0,
  ),
});

export const postAddToCartSuccess = async (fpi, buyNow = false) => {
  if (!buyNow) {
    fetchCartDetails(fpi);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("itemAddedToCart"));
    }
  }
};

export const executeAddToCart = (fpi, payload) =>
  fpi.executeGQL(ADD_TO_CART, payload);

export const handleAddToCartResponse = async ({
  fpi,
  payload,
  t,
  showSnackbar,
  navigate,
  buyNow = false,
  showSuccess = true,
  showError = true,
  onSuccess,
}) => {

  const outRes = await executeAddToCart(fpi, payload);

  if (outRes?.data?.addItemsToCart?.success) {
    if (onSuccess) {
      await onSuccess(outRes);
    }
    if (showSuccess) {
      showSnackbar(
        translateDynamicLabel(outRes?.data?.addItemsToCart?.message, t) ||
          t("resource.common.add_to_cart_success"),
        "success",
      );
    }
    if (buyNow && navigate) {
      navigate(
        `/cart/checkout/?buy_now=true&id=${outRes?.data?.addItemsToCart?.cart?.id}`,
      );
    }
  } else {
    const errorMessage =
      translateDynamicLabel(outRes?.data?.addItemsToCart?.message, t) ||
      translateDynamicLabel(outRes?.errors?.[0]?.message, t) ||
      t("resource.common.add_cart_failure");
    if (showError) {
      showSnackbar(errorMessage, "error");
    }
  }

  return outRes;
};

export const buildAddToCartPayload = ({
  buyNow = false,
  areaCode = "",
  productUid,
  size,
  quantity = "",
  productPrice = {},
  fulfillmentOptionSlug = "",
}) => ({
  buyNow,
  areaCode: areaCode?.toString() || "",
  addCartRequestInput: {
    items: [
      {
        article_assignment: {
          level: `${productPrice?.article_assignment?.level}`,
          strategy: `${productPrice?.article_assignment?.strategy}`,
        },
        article_id: productPrice?.article_id?.toString(),
        item_id: productUid,
        item_size: size?.toString(),
        quantity,
        seller_id: productPrice?.seller?.uid,
        store_id: productPrice?.store?.uid,
        fulfillment_option_slug: fulfillmentOptionSlug || "",
      },
    ],
  },
});
