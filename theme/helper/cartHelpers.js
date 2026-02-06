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
