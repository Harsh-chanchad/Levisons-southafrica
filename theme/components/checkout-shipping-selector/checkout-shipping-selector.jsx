import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import styles from "./checkout-shipping-selector.less";
import { priceFormatCurrencySymbol } from "../../helper/utils";
import { useSnackbar } from "../../helper/hooks";
import FyAccordion from "../../page-layouts/orders/Fy-accordian/fy-accordian";
import {
  getServicePlans,
  updateCartPrice,
  getStoreIdFromCart,
} from "../../helper/checkout-api";
import {
  transformDeliveryAddress,
  transformCartItems,
} from "../../helper/checkout-transformers";
import { CHECKOUT_LANDING } from "../../queries/checkoutQuery";
import { fetchCartDetails } from "../../page-layouts/cart/useCart";

function CheckoutShippingSelector({
  fpi,
  deliveryAddress,
  cartShipmentDetails = null,
  isAuthenticated = false,
  buyNow = false,
  onServicePlanSelected,
  onShippingError = () => {},
  onShippingLoading = () => {},
  shouldFetch = false,
  showShipment = false,
  showPayment = false,
}) {
  const { showSnackbar } = useSnackbar();
  const state = fpi.store?.getState();

  const applicationId = fpi.getters?.CONFIGURATION?.(state)?.application?.id
    ? String(fpi.getters.CONFIGURATION(state).application.id)
    : null;

  const companyId = fpi.getters?.THEME?.(state)?.company_id
    ? String(fpi.getters.THEME(state).company_id)
    : null;

  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [pendingAutoApply, setPendingAutoApply] = useState(null);
  const autoAppliedRef = useRef(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);

  useEffect(() => {
    onShippingLoading(loading || updating);
  }, [loading, updating]);

  // Extract data from cartShipmentDetails (single source of truth)
  const cartItems = useMemo(() => {
    return cartShipmentDetails?.shipments?.[0]?.items || [];
  }, [cartShipmentDetails]);

  const shipments = useMemo(() => {
    return cartShipmentDetails?.shipments || [];
  }, [cartShipmentDetails]);

  const cartId = useMemo(() => {
    return cartShipmentDetails?.id;
  }, [cartShipmentDetails]);

  const currencySymbol = useMemo(() => {
    return cartShipmentDetails?.currency?.symbol || "R";
  }, [cartShipmentDetails]);

  // Compute effective storeId from cartShipmentDetails
  const effectiveStoreId = useMemo(() => {
    // Try fulfillment_id first (most reliable)
    const fulfillmentId = cartShipmentDetails?.shipments?.[0]?.fulfillment_id;
    if (fulfillmentId) return String(fulfillmentId);

    // Fallback: extract from cart items or shipments
    const extractedStoreId = getStoreIdFromCart(cartItems, shipments);
    return extractedStoreId || "";
  }, [cartShipmentDetails, cartItems, shipments]);

  // Create stable key from all relevant address fields so any form correction re-triggers fetch
  const addressKey = deliveryAddress
    ? [
        deliveryAddress.id || "",
        deliveryAddress.address || "",
        deliveryAddress.address1 || "",
        deliveryAddress.address2 || "",
        deliveryAddress.area || "",
        deliveryAddress.local_area || "",
        deliveryAddress.locality || "",
        deliveryAddress.city || "",
        deliveryAddress.state || "",
        deliveryAddress.zone || "",
        deliveryAddress.province || "",
        deliveryAddress.area_code || "",
        deliveryAddress.pincode || "",
        deliveryAddress.postal_code || "",
        deliveryAddress.zip || "",
        deliveryAddress.code || "",
        deliveryAddress.country_iso_code || "",
        deliveryAddress.country_code || "",
        deliveryAddress.country || "",
      ].join("|")
    : null;

  // Reset state when address changes or component unmounts
  useEffect(() => {
    // Reset state when address changes (runs on every addressKey change)
    setHasFetched(false);
    setPlans([]);
    setSelectedPlanId(null);
    setError(null);
    setPendingAutoApply(null);
    autoAppliedRef.current = false;

    // Cleanup function runs when component unmounts
    return () => {
      setHasFetched(false);
      setPlans([]);
      setSelectedPlanId(null);
      setError(null);
      setPendingAutoApply(null);
      autoAppliedRef.current = false;
    };
  }, [addressKey, shouldFetch]);

  // Auto-apply function for default plan selection
  const applyPlanAutomatically = useCallback(
    async (plan) => {
      if (!plan || !cartId || !applicationId || !companyId || updating) return;

      setUpdating(true);
      setError(null);

      try {
        await updateCartPrice({
          cartId,
          applicationId,
          servicePlan: plan,
          isAuthenticated: Boolean(isAuthenticated),
          companyId,
        });

        // Refresh cart data to show updated total
        await fetchCartDetails(fpi, { buyNow });
        await fpi.executeGQL(CHECKOUT_LANDING, {
          buyNow,
          includeAllItems: true,
          includeBreakup: true,
        });

        showSnackbar("Shipping charge updated successfully", "success");
        onShippingError(false);
        if (onServicePlanSelected) onServicePlanSelected(plan);
      } catch (err) {
        setPlans([]);
        setSelectedPlanId(null);
        setError(err.message || "Failed to update shipping charge");
        showSnackbar(
          err.message || "Failed to update shipping charge",
          "error",
        );
        onShippingError(true);
      } finally {
        setUpdating(false);
      }
    },
    [
      cartId,
      applicationId,
      companyId,
      isAuthenticated,
      fpi,
      buyNow,
      onServicePlanSelected,
      onShippingError,
      showSnackbar,
      updating,
    ],
  );

  // Fetch plans only when address changes (not when cartItems change after price adjustment)
  useEffect(() => {
    // Wait for required data before making API call
    // Note: effectiveStoreId can be empty initially, effect will re-run when it becomes available
    if (
      !shouldFetch ||
      !deliveryAddress ||
      !cartItems?.length ||
      !companyId ||
      hasFetched
    ) {
      return;
    }

    // If storeId is still not available, wait for next render
    if (!effectiveStoreId) {
      return;
    }

    const fetchPlans = async () => {
      setLoading(true);
      setError(null);
      try {
        const transformedAddress = transformDeliveryAddress(deliveryAddress);
        const transformedItems = transformCartItems(cartItems);

        const response = await getServicePlans({
          deliveryAddress: transformedAddress,
          items: transformedItems,
          storeId: effectiveStoreId,
          applicationId,
          companyId,
          cartId: cartId || "",
        });

        const rates = response.data?.rates || [];
        if (rates.length > 0) {
          const formattedPlans = rates.map((rate) => {
            let deliveryDate = null;
            if (rate.min_delivery_date && rate.max_delivery_date) {
              const min = new Date(rate.min_delivery_date).toLocaleDateString(
                "en-GB",
                { day: "2-digit", month: "2-digit", year: "numeric" },
              );
              const max = new Date(rate.max_delivery_date).toLocaleDateString(
                "en-GB",
                { day: "2-digit", month: "2-digit", year: "numeric" },
              );
              deliveryDate = `${min} - ${max}`;
            } else if (rate.min_delivery_date) {
              deliveryDate = new Date(
                rate.min_delivery_date,
              ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              });
            }

            return {
              id: rate.id,
              name: rate.service_name || "Standard Shipping",
              description: rate.description,
              rate: rate.total_price || rate.base_rate || 0,
              currency: rate.currency || "ZAR",
              estimated_delivery: deliveryDate,
              service_type: rate.type || "door",
            };
          });
          setPlans(formattedPlans);

          // Auto-select "Standard shipping" if available, otherwise select first plan
          let selectedPlan = null;
          const standardShipping = formattedPlans.find((plan) =>
            plan.name.toLowerCase().includes("standard"),
          );

          if (standardShipping) {
            selectedPlan = standardShipping;
          } else if (formattedPlans.length > 0) {
            selectedPlan = formattedPlans[0];
          }

          setPlans(formattedPlans);

          if (selectedPlan) {
            setSelectedPlanId(selectedPlan.id);
            setPendingAutoApply(selectedPlan);
          }

          setHasFetched(true);
        } else {
          setError("No shipping options available");
          showSnackbar(
            "No shipping options available for this address",
            "error",
          );
          setHasFetched(true);
          onShippingError(true);
        }
      } catch (err) {
        const errorMessage = err.message || "Failed to load shipping options";
        setError(errorMessage);
        showSnackbar(errorMessage, "error");
        setHasFetched(true);
        onShippingError(true); // Notify parent that shipping API failed
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, [
    shouldFetch,
    addressKey,
    companyId,
    applicationId,
    effectiveStoreId,
    hasFetched,
  ]);

  // Reset auto-apply ref when address changes
  useEffect(() => {
    autoAppliedRef.current = false;
    setPendingAutoApply(null);
  }, [addressKey]);

  // Auto-apply pending plan when all conditions are met
  useEffect(() => {
    if (
      pendingAutoApply &&
      !autoAppliedRef.current &&
      !updating &&
      cartId &&
      applicationId &&
      companyId &&
      hasFetched
    ) {
      autoAppliedRef.current = true;
      applyPlanAutomatically(pendingAutoApply);
      setPendingAutoApply(null);
    }
  }, [
    pendingAutoApply,
    hasFetched,
    cartId,
    applicationId,
    companyId,
    updating,
    applyPlanAutomatically,
  ]);

  // Handle plan selection - only update cart, don't re-fetch service plans
  const handleSelectPlan = useCallback(
    async (plan) => {
      if (!cartId || !applicationId || !companyId) {
        showSnackbar(
          "Missing required information. Please refresh the page.",
          "error",
        );
        return;
      }

      setSelectedPlanId(plan.id);
      setUpdating(true);
      setError(null);

      try {
        // Only call price adjustment API - no need to re-fetch service plans
        // Ensure isAuthenticated is a boolean
        await updateCartPrice({
          cartId,
          applicationId,
          servicePlan: plan,
          isAuthenticated: Boolean(isAuthenticated),
          companyId,
        });

        // Refresh cart data to show updated total
        await fetchCartDetails(fpi, { buyNow });
        await fpi.executeGQL(CHECKOUT_LANDING, {
          buyNow,
          includeAllItems: true,
          includeBreakup: true,
        });

        showSnackbar("Shipping charge updated successfully", "success");
        onShippingError(false);
        if (onServicePlanSelected) onServicePlanSelected(plan);
      } catch (err) {
        setPlans([]);
        setSelectedPlanId(null);
        setError(err.message || "Failed to update shipping charge");
        showSnackbar(
          err.message || "Failed to update shipping charge",
          "error",
        );
        onShippingError(true);
      } finally {
        setUpdating(false);
      }
    },
    [
      cartId,
      applicationId,
      companyId,
      isAuthenticated,
      fpi,
      buyNow,
      showSnackbar,
      onShippingError,
      onServicePlanSelected,
    ],
  );

  // Determine current state — when shouldFetch is false, always show placeholder
  const hasPlans = shouldFetch && plans.length > 0;
  const showPlaceholder =
    !shouldFetch ||
    !deliveryAddress ||
    (!hasFetched && !hasPlans) ||
    ((loading || updating) && !hasPlans);
  const showError = shouldFetch && error && !plans.length && hasFetched;
  const showEmpty = shouldFetch && !plans.length && hasFetched && !error;

  // Find selected plan for accordion header
  const selectedPlan = hasPlans
    ? plans.find((plan) => plan.id === selectedPlanId)
    : null;

  // Accordion Header - always shows "Select a shipping method"
  const accordionHeader = (
    <div className={styles.shippingSummary}>
      <div className={styles.summaryContent}>
        {isAccordionOpen ? (
          <div className={styles.summaryHeading}>
            <div className={styles.headerRow}>
              <div className={styles.headerStepNumber}>2</div>
              <p className={styles.headerTitle}>Shipping method</p>
            </div>
          </div>
        ) : (
          <>
            <div className={styles.summaryHeading}>
              <div className={styles.headerRow}>
                <div className={styles.headerStepNumber}>2</div>
                <p className={styles.headerTitle}>Shipping method</p>
              </div>
            </div>
            {selectedPlan && (
              <div className={styles.selectedPlanSummary}>
                <div className={styles.selectedPlanName}>
                  {selectedPlan.name}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  // Accordion Content - changes based on state
  const accordionContent = (
    <div className={styles.accordionContentContainer}>
      {showShipment && (loading || updating) && (
        <div className={styles.updatingOverlay}>
          <div className={styles.loaderWrapper}>
            <div className={styles.spinner}></div>
          </div>
        </div>
      )}
      {/* Placeholder: no address selected yet */}
      {showPlaceholder && (
        <div className={styles.accordionPlaceholder}>
          <p className={styles.placeholderText}>
            Enter your shipping address to view available shipping methods.
          </p>
        </div>
      )}

      {/* Error state */}
      {showError && (
        <div className={styles.accordionPlaceholder}>
          <p className={styles.errorText}>
            {error || "Unable to load shipping options. Please try again."}
          </p>
        </div>
      )}

      {/* Empty state */}
      {showEmpty && (
        <div className={styles.accordionPlaceholder}>
          <p className={styles.placeholderText}>
            No shipping options available for this address.
          </p>
        </div>
      )}

      {/* Plans loaded */}
      {hasPlans && (
        <div className={styles.plansList}>
          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const isUpdating = updating && isSelected;

            return (
              <div
                key={plan.id}
                className={`${styles.planItem} ${isSelected ? styles.selected : ""} ${isUpdating ? styles.disabled : ""}`}
                onClick={() =>
                  !updating && !isSelected && handleSelectPlan(plan)
                }
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyPress={(e) => {
                  if (
                    (e.key === "Enter" || e.key === " ") &&
                    !updating &&
                    !isSelected
                  ) {
                    e.preventDefault();
                    handleSelectPlan(plan);
                  }
                }}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() =>
                    !updating && !isSelected && handleSelectPlan(plan)
                  }
                  disabled={updating}
                  className={styles.customCheckbox}
                  onClick={(e) => e.stopPropagation()}
                />

                <div className={styles.planDetails}>
                  <div className={styles.planName}>{plan.name}</div>
                  {plan.description && (
                    <div className={styles.planDescription}>
                      {plan.description}
                    </div>
                  )}
                </div>

                <div className={styles.planPrice}>
                  {plan.rate === 0
                    ? "FREE"
                    : priceFormatCurrencySymbol(currencySymbol, plan.rate)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`${styles.checkoutShippingContainer} ${!showShipment && !showPayment ? styles.disabledShippingState : ""}`}
    >
      <FyAccordion
        isOpen={true}
        buttonClassName={styles.shippingSummaryBox}
        className={`${styles.accordionContainer} ${isAccordionOpen ? styles.selectAccordionContainer : ""}`}
        customClass="shipping-selector-accordion"
        setIsAccordionOpen={setIsAccordionOpen}
      >
        {[accordionHeader, accordionContent]}
      </FyAccordion>
    </div>
  );
}

export default CheckoutShippingSelector;
