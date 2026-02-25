/**
 * Checkout API - Simple API calls for shipping service plans
 */

const API_BASE_URL = "https://bobgo.extensions.uat.fyndx1.de";

/**
 * Fetch shipping service plans
 */
export const getServicePlans = async ({
  deliveryAddress,
  items,
  storeId,
  applicationId,
  companyId,
}) => {
  const response = await fetch(`${API_BASE_URL}/api/checkout/getServicePlan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-company-id": String(companyId),
    },
    body: JSON.stringify({
      delivery_address: deliveryAddress,
      items: items,
      storeId: storeId || "",
      applicationId: applicationId || "",
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to fetch shipping options");
  }
  return data;
};

/**
 * Update cart with shipping charge
 */
export const updateCartPrice = async ({
  cartId,
  applicationId,
  servicePlan,
  isAuthenticated,
  companyId,
}) => {
  const response = await fetch(`${API_BASE_URL}/api/checkout/priceadjustment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-company-id": String(companyId),
    },
    body: JSON.stringify({
      cart_id: cartId,
      application_id: applicationId,
      service_plan: {
        name: servicePlan.name || "Shipping Charge",
        rate: Number(servicePlan.rate || servicePlan.price || 0),
        currency: servicePlan.currency || "ZAR",
      },
      is_authenticated: isAuthenticated,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to update shipping charge");
  }
  return data;
};

/**
 * Extract IDs from FPI
 */
export const getCompanyIdFromFpi = (fpi) => {
  if (!fpi) return null;
  try {
    const state = fpi.store?.getState();
    return fpi.getters?.THEME?.(state)?.company_id
      ? String(fpi.getters.THEME(state).company_id)
      : null;
  } catch {
    return null;
  }
};

export const getApplicationIdFromFpi = (fpi) => {
  if (!fpi) return null;
  try {
    const state = fpi.store?.getState();
    return fpi.getters?.CONFIGURATION?.(state)?.application?.id
      ? String(fpi.getters.CONFIGURATION(state).application.id)
      : null;
  } catch {
    return null;
  }
};

export const getStoreIdFromCart = (cartItems, shipments) => {
  if (cartItems?.length > 0) {
    const storeUid = cartItems[0]?.article?.store?.uid;
    if (storeUid) {
      return String(storeUid);
    }
  }
  if (shipments?.length > 0) {
    const storeId =
      shipments[0]?.fulfilling_store?.id || shipments[0]?.fulfillment_id;
    if (storeId) {
      return String(storeId);
    }
  }
  return "";
};
