import { useEffect, useState, useRef } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import {
  GET_SHIPMENT_DETAILS,
  SHIPMENT_REASONS,
  SHIPMENT_INVOICE,
  UPDATE_SHIPMENT_STATUS,
  UPDATE_DEFAULT_BENEFICIARY,
} from "../../queries/shipmentQuery";
import { ORDER_BY_ID } from "../../queries/ordersQuery";
import { useSnackbar } from "../../helper/hooks";
import { useGlobalTranslation } from "fdk-core/utils";

/**
 * Custom hook to manage shipment details, order data, and related operations.
 * Handles fetching shipment details, order information, and updating shipment status.
 * Optimized to prevent redundant API calls by using navigation state and ref-based tracking.
 *
 * @param {Object} fpi - Fynd Platform Interface instance
 * @returns {Object} Shipment details, order data, loading state, and utility functions
 */
const useShipmentDetails = (fpi) => {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { showSnackbar } = useSnackbar();
  const [shipmentDetails, setShipmentDetails] = useState([]);
  const [invoiceDetails, setInvoiceDetails] = useState({});
  const [reasonsList, setReasonsList] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentShipment, setCurrentShipment] = useState({});
  const [orderData, setOrderData] = useState(null);
  const hasProcessedNavigationState = useRef(false);
  const lastProcessedPath = useRef("");
  const lastProcessedState = useRef(null);
  const isProcessingRef = useRef(false);

  /**
   * Main effect to fetch shipment details and order data.
   * Handles navigation state optimization to avoid redundant API calls.
   * Fetches shipment details first, then order data, and uses order response
   * to populate shipment details to ensure data consistency.
   */
  useEffect(() => {
    if (isProcessingRef.current) {
      return;
    }

    try {
      const currentPath = location.pathname + location.search;
      const navigationState = location.state;

      if (navigationState?.orderData && navigationState?.shipments) {
        const orderShipments = navigationState.shipments || [];
        const isNewNavigationState =
          lastProcessedState.current !== navigationState;

        if (orderShipments.length > 0 && isNewNavigationState) {
          isProcessingRef.current = true;
          lastProcessedState.current = navigationState;
          lastProcessedPath.current = currentPath;
          hasProcessedNavigationState.current = true;
          setShipmentDetails([...orderShipments]);
          setOrderData(navigationState.orderData);
          setIsLoading(false);
          isProcessingRef.current = false;
          setTimeout(() => {
            navigate(currentPath, {
              replace: true,
              state: null,
            });
          }, 0);
          return;
        }
      }

      if (
        hasProcessedNavigationState.current &&
        lastProcessedPath.current === currentPath &&
        !navigationState
      ) {
        return;
      }

      if (lastProcessedPath.current !== currentPath) {
        hasProcessedNavigationState.current = false;
        lastProcessedPath.current = currentPath;
        lastProcessedState.current = null;
      }

      isProcessingRef.current = true;
      setIsLoading(true);

      let shipmentIds = params.shipmentId?.split(",") || [];

      if (shipmentIds.length === 0) {
        const queryParams = new URLSearchParams(location.search);
        const shipmentIdsFromQuery = queryParams.get("shipmentIds");
        if (shipmentIdsFromQuery) {
          shipmentIds = shipmentIdsFromQuery.split(",");
        } else {
          const pathMatch = location.pathname.match(
            /\/profile\/orders\/shipment\/([^\/]+)/
          );
          if (pathMatch && pathMatch[1]) {
            shipmentIds = pathMatch[1].split(",");
          }
        }
      }

      if (shipmentIds.length === 0) {
        setIsLoading(false);
        return;
      }

      const firstShipmentId = shipmentIds[0].trim();
      fpi
        .executeGQL(GET_SHIPMENT_DETAILS, { shipmentId: firstShipmentId })
        .then((firstResponse) => {
          const firstShipment = firstResponse?.data?.shipment?.detail;
          const orderId = firstShipment?.order_id;

          if (orderId) {
            return fpi
              .executeGQL(ORDER_BY_ID, { orderId })
              .then((orderResponse) => {
                const orderShipments =
                  orderResponse?.data?.order?.shipments || [];
                setOrderData(orderResponse?.data?.order || null);

                if (orderShipments.length > 0) {
                  setShipmentDetails([...orderShipments]);
                } else {
                  const promises = shipmentIds.map((id) => {
                    const values = { shipmentId: id.trim() };
                    return fpi.executeGQL(GET_SHIPMENT_DETAILS, values);
                  });

                  return Promise.all(promises).then((responses) => {
                    const combinedData = responses
                      .filter((res) => res?.data?.shipment?.detail)
                      .map((res) => res?.data?.shipment?.detail);
                    setShipmentDetails(combinedData);
                  });
                }
              });
          } else {
            const promises = shipmentIds.map((id) => {
              const values = { shipmentId: id.trim() };
              return fpi.executeGQL(GET_SHIPMENT_DETAILS, values);
            });

            return Promise.all(promises).then((responses) => {
              const combinedData = responses
                .filter((res) => res?.data?.shipment?.detail)
                .map((res) => res?.data?.shipment?.detail);
              setShipmentDetails(combinedData);
            });
          }
        })
        .catch((error) => {
          console.log({ error });
        })
        .finally(() => {
          setIsLoading(false);
          isProcessingRef.current = false;
        });
    } catch (error) {
      console.log({ error });
      setIsLoading(false);
      isProcessingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.shipmentId, location.search, location.pathname, fpi, navigate]);

  /**
   * Fetches cancellation/return reasons for a specific shipment bag.
   *
   * @param {Object} bagObj - Bag object containing shipmentId and bagId
   */
  function getBagReasons(bagObj) {
    setIsLoading(true);
    try {
      fpi
        .executeGQL(SHIPMENT_REASONS, bagObj)
        .then((res) => {
          if (res?.data?.shipment) {
            const data = res?.data?.shipment?.shipment_bag_reasons;
            setReasonsList(data);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } catch (error) {
      console.log({ error });
      setIsLoading(false);
    }
  }

  /**
   * Fetches invoice details for a specific shipment.
   *
   * @param {Object} bagObj - Bag object containing shipmentId
   */
  function getInvoice(bagObj) {
    setIsLoading(true);
    try {
      fpi
        .executeGQL(SHIPMENT_INVOICE, bagObj)
        .then((res) => {
          if (res?.data?.shipment) {
            const data = res?.data?.shipment?.invoice_detail;
            setInvoiceDetails(data);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } catch (error) {
      setIsLoading(false);
      console.log({ error });
    }
  }

  /**
   * Fetches order details with retry logic until multiple shipments are available.
   * Used after cancellation/return to ensure updated order data is available.
   *
   * @param {string} orderId - The order ID to fetch
   * @param {number} maxAttempts - Maximum number of retry attempts (default: 5)
   * @param {number} delay - Delay between retries in milliseconds (default: 2000)
   * @returns {Promise<Object|null>} Object containing shipments array and full order response, or null if failed
   */
  const fetchOrderWithRetry = async (
    orderId,
    maxAttempts = 5,
    delay = 2000
  ) => {
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const res = await fpi.executeGQL(ORDER_BY_ID, {
          orderId: String(orderId),
        });
        const shipments = res?.data?.order?.shipments || [];

        if (shipments.length > 1) {
          return { shipments, orderResponse: res?.data?.order };
        }
      } catch (err) {
        console.error("Error fetching order:", err);
      }

      attempts++;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    return null;
  };

  /**
   * Updates shipment status (cancel/return) with optional beneficiary update.
   * First updates default beneficiary if provided, then proceeds with shipment status update.
   *
   * @param {Object} payload - Update payload containing shipmentId, order_id, and update configuration
   * @param {string} type - Update type: "cancel" or "return"
   */
  function updateShipment(payload, type) {
    setIsLoading(true);
    try {
      if (payload.beneficiary_id) {
        const beneficiaryPayload = {
          setDefaultBeneficiaryRequestInput: {
            beneficiary_id: payload.beneficiary_id,
            order_id: payload.order_id,
            shipment_id: payload.shipmentId,
          },
        };

        fpi
          .executeGQL(UPDATE_DEFAULT_BENEFICIARY, beneficiaryPayload)
          .then((beneficiaryRes) => {
            if (!beneficiaryRes?.data?.updateDefaultBeneficiary?.success) {
              const errorMessage =
                beneficiaryRes?.errors?.[0]?.message ||
                "Failed to update default beneficiary";
              showSnackbar(errorMessage, "error");
              setIsLoading(false);
              return;
            }
            proceedWithShipmentUpdate(payload, type);
          })
          .catch((beneficiaryError) => {
            const errorMessage =
              beneficiaryError?.message ||
              "Failed to update default beneficiary";
            showSnackbar(errorMessage, "error");
            setIsLoading(false);
          });
      } else {
        proceedWithShipmentUpdate(payload, type);
      }
    } catch (error) {
      setIsLoading(false);
      console.log({ error });
    }
  }

  /**
   * Proceeds with shipment status update after beneficiary update (if applicable).
   * Executes UPDATE_SHIPMENT_STATUS mutation, then fetches updated order data
   * and navigates to order details page with navigation state to avoid redundant API calls.
   *
   * @param {Object} payload - Update payload containing shipmentId, order_id, and update configuration
   * @param {string} type - Update type: "cancel" or "return"
   */
  const proceedWithShipmentUpdate = async (payload, type) => {
    try {
      const res = await fpi.executeGQL(UPDATE_SHIPMENT_STATUS, payload);

      if (
        res?.data?.updateShipmentStatus?.statuses[0]?.shipments[0]?.status ===
        200
      ) {
        const newShipmentId =
          res?.data?.updateShipmentStatus?.statuses[0]?.shipments[0]
            ?.final_state?.shipment_id;

        if (type === "return") {
          showSnackbar(t("resource.order.return_accepted"), "success");
        }

        if (newShipmentId) {
          const orderData = await fetchOrderWithRetry(payload?.order_id);

          if (
            orderData &&
            orderData.shipments &&
            orderData.shipments.length > 1
          ) {
            const shipmentIds = orderData.shipments
              .map((item) => item.shipment_id)
              .filter(Boolean)
              .join(",");
            setIsLoading(false);
            navigate(`/profile/orders/shipment/${shipmentIds}`, {
              state: {
                orderData: orderData.orderResponse,
                shipments: orderData.shipments,
              },
            });
          } else {
            setIsLoading(false);
            navigate(`/profile/orders/shipment/${newShipmentId}`);
          }

          fpi.custom.setValue("quantity", "");
        } else {
          setIsLoading(false);
        }
      }
    } catch (err) {
      console.error("Error updating shipment:", err);
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    shipmentDetails,
    invoiceDetails,
    reasonsList,
    getBagReasons,
    getInvoice,
    updateShipment,
    currentShipment,
    setCurrentShipment,
    orderData,
  };
};

export default useShipmentDetails;
