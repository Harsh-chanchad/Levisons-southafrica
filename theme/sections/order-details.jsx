import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import { BlockRenderer } from "fdk-core/components";
import ShipmentItem from "../components/shipment-item/shipment-item";
import ShipmentTracking from "../components/shipment-tracking/shipment-tracking";
import ShipmentBreakup from "../components/order/shipment-breakup";
import ShipmentAddress from "../components/order/shipment-address";
import PaymentDetailCard from "../components/order/payment-detail-card";
import ShipmentStatusChip from "../components/order/shipment-status-chip";
import FyAccordion from "../page-layouts/orders/Fy-accordian/fy-accordian";
import styles from "../page-layouts/profile/styles/profile-my-order-shipment-page.less";
import useShipmentDetails from "../page-layouts/orders/useShipmentDetails";
import EmptyState from "../components/empty-state/empty-state";
import Loader from "../components/loader/loader";
import {
  useGlobalTranslation,
  useNavigate,
  useGlobalStore,
} from "fdk-core/utils";
import CrossIcon from "../assets/images/cross-black.svg";
import DefaultImage from "../assets/images/default-image.svg";
import SvgWrapper from "../components/core/svgWrapper/SvgWrapper";
import ReviewModal from "../components/reviews-ratings/review-modal";
import {
  convertUTCDateToLocalDate,
  getGroupedShipmentBags,
  priceFormatCurrencySymbol,
  getReturnStatusFromShipmentStatus,
} from "../helper/utils";
import { ORDER_BY_ID } from "../queries/ordersQuery";
import { useSnackbar } from "../helper/hooks";
import useRating from "../helper/hooks/useRatings";
import "@gofynd/theme-template/components/core/modal/modal.css";
import useHeader from "../components/header/useHeader";

const Modal = React.lazy(
  () => import("@gofynd/theme-template/components/core/modal/modal"),
);

// function ShipmentPolling() {
//   const { t } = useGlobalTranslation("translation");
//   return (
//     <EmptyState
//       description={t("resource.order.polling.description")}
//       Icon={<OrderPendingIcon />}
//       title={t("resource.order.polling.pending")}
//       btnLink="/profile/orders"
//       btnTitle={t("resource.common.continue_shopping")}
//     />
//   );
// }

export function Component({ blocks, globalConfig, fpi }) {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { fulfillment_option } = useGlobalStore(fpi.getters.APP_FEATURES);
  const isLoggedIn = useGlobalStore(fpi.getters.LOGGED_IN);
  const { isLoading, shipmentDetails, orderData } = useShipmentDetails(fpi);
  const { appInfo } = useHeader(fpi);
  const { showSnackbar } = useSnackbar();
  const [initial, setInitial] = useState(true);
  const [show, setShow] = useState(false);
  const [selectId, setSelectId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [goToLink, setGoToLink] = useState("");
  const [selectedShipmentForCancel, setSelectedShipmentForCancel] =
    useState(null);
  const [bagQuantities, setBagQuantities] = useState({});
  const [priceSummaryData, setPriceSummaryData] = useState([]);
  const [shipmentVAT, setShipmentVAT] = useState([]);

  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaLoadError, setMediaLoadError] = useState(false);
  const [selectedReviewProduct, setSelectedReviewProduct] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewEligibilityByBag, setReviewEligibilityByBag] = useState({});
  const [checkingReviewBagId, setCheckingReviewBagId] = useState(null);

  const reviewProductDetails = useMemo(() => {
    return {
      uid: selectedReviewProduct?.uid,
      name: selectedReviewProduct?.name || "",
    };
  }, [selectedReviewProduct]);
  const {
    submitReview,
    isSubmitting: isReviewSubmitting,
    checkReviewEligibility,
  } = useRating(fpi, reviewProductDetails);

  // Get shipments to display - shipmentDetails is now an array
  const shipmentsToDisplay = useMemo(() => {
    const allShipments =
      shipmentDetails && shipmentDetails.length > 0 ? shipmentDetails : [];
    if (!initial && selectedShipmentForCancel) {
      return [selectedShipmentForCancel];
    }
    return allShipments;
  }, [shipmentDetails, initial, selectedShipmentForCancel]);

  const firstShipment = useMemo(() => {
    return shipmentsToDisplay.length > 0 ? shipmentsToDisplay[0] : null;
  }, [shipmentsToDisplay]);

  // Calculate total tax from all shipments' bags
  const totalOrderTax = useMemo(() => {
    return shipmentsToDisplay
      .flatMap((shipment) => shipment?.bags || [])
      .flatMap((bag) => bag?.financial_breakup || [])
      .reduce((sum, breakup) => sum + (breakup?.gst_fee || 0), 0);
  }, [shipmentsToDisplay]);

  const getShopLogo = () =>
    appInfo?.logo?.secure_url?.replace("original", "resize-h:55");

  useEffect(() => {
    if (orderData) {
      setPriceSummaryData(orderData?.breakup_values || []);
      setShipmentVAT(orderData?.shipments || []);
      return;
    }

    if (isLoading || !firstShipment?.order_id) {
      return;
    }

    fpi
      .executeGQL(ORDER_BY_ID, { orderId: firstShipment?.order_id })
      .then((res) => {
        setPriceSummaryData(res?.data?.order?.breakup_values || []);
        setShipmentVAT(res?.data?.order?.shipments || []);
      })
      .catch((err) => console.error("Error fetching order:", err));
  }, [orderData, firstShipment?.order_id, fpi, isLoading]);

  const toggelInit = (item) => {
    setInitial(!initial);
    setGoToLink(item.link);
  };

  const goToReasons = () => {
    // Check if any shipment has bags that allow cancel or return
    const canCancelOrReturn = shipmentsToDisplay.some((shipment) => {
      const { canCancel, canReturn } = checkShipmentBagEligibility(shipment);
      return canCancel || canReturn;
    });
    if (canCancelOrReturn) {
      const querParams = new URLSearchParams(location.search);
      const bagIdToPass = initial
        ? selectId
        : selectedIds.length > 0
          ? selectedIds.join(",")
          : "";
      querParams.set("selectedBagId", bagIdToPass);

      if (!initial && selectedIds.length > 0) {
        const quantitiesToPass = {};
        selectedIds.forEach((bagId) => {
          quantitiesToPass[bagId] = bagQuantities[bagId] || 1;
        });
        querParams.set("bagQuantities", JSON.stringify(quantitiesToPass));
      }

      if (params.shipmentId) {
        querParams.set("shipmentIds", params.shipmentId);
      } else if (
        shipmentDetails &&
        Array.isArray(shipmentDetails) &&
        shipmentDetails.length > 0
      ) {
        const shipmentIds = shipmentDetails
          .map((s) => s.shipment_id)
          .filter(Boolean)
          .join(",");
        if (shipmentIds) {
          querParams.set("shipmentIds", shipmentIds);
        }
      }

      navigate(
        goToLink + (querParams?.toString() ? `?${querParams.toString()}` : "")
      );
    }
  };

  const onselectreason = (id) => {
    setSelectId(id);
  };

  const onSelectItem = (id, checked) => {
    let newSelectedIds;
    if (checked) {
      newSelectedIds = [...selectedIds, id];
      if (!bagQuantities[id]) {
        setBagQuantities((prev) => ({ ...prev, [id]: 1 }));
      }
    } else {
      newSelectedIds = selectedIds.filter((itemId) => itemId !== id);
      setBagQuantities((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    }
    setSelectedIds(newSelectedIds);

    // Check if all eligible items are selected
    if (selectedShipmentForCancel) {
      const { canReturn } = checkShipmentBagEligibility(
        selectedShipmentForCancel
      );
      const { bags } = getGroupedShipmentBags(selectedShipmentForCancel?.bags, {
        isPartialCheck: !!(canReturn && !initial),
      });
      const eligibleBags = bags
        .filter(
          (bag) =>
            (bag.can_cancel || bag.can_return) &&
            bag.current_status?.status !== "cancelled" &&
            bag.current_status?.status !== "CANCELLED"
        )
        .map((bag) => bag.id)
        .filter(Boolean);

      setSelectAll(
        newSelectedIds.length === eligibleBags.length && eligibleBags.length > 0
      );
    }
  };

  const onSelectAll = (checked) => {
    if (checked && selectedShipmentForCancel) {
      const { canReturn } = checkShipmentBagEligibility(
        selectedShipmentForCancel
      );
      const { bags } = getGroupedShipmentBags(selectedShipmentForCancel?.bags, {
        isPartialCheck: !!(canReturn && !initial),
      });
      const eligibleBags = bags
        .filter(
          (bag) =>
            (bag.can_cancel || bag.can_return) &&
            bag.current_status?.status !== "cancelled" &&
            bag.current_status?.status !== "CANCELLED"
        )
        .map((bag) => bag.id)
        .filter(Boolean);
      setSelectedIds(eligibleBags);
      setSelectAll(true);

      const initialQuantities = {};
      eligibleBags.forEach((bagId) => {
        initialQuantities[bagId] = 1;
      });
      setBagQuantities((prev) => ({ ...prev, ...initialQuantities }));

    } else {
      setSelectedIds([]);
      setSelectAll(false);
      setBagQuantities({});
    }
  };

  const onQuantityChange = useCallback((bagId, quantity) => {
    setBagQuantities((prev) => {
      if (prev[bagId] === quantity) {
        return prev;
      }
      return { ...prev, [bagId]: quantity };
    });
  }, []);

  const btndisable = useMemo(() => {
    return initial ? !!selectId : selectedIds.length > 0;
  }, [selectId, selectedIds, initial]);

  const showMore = () => {
    setShow(true);
  };

  const showLess = () => {
    setShow(false);
  };

  const isVideo = (url) => /\.(mp4|webm|ogg|mov|avi|mkv)$/i.test(url);

  const openMediaModal = (media) => {
    setSelectedMedia(media);
    setIsMediaModalOpen(true);
    setMediaLoadError(false);
  };

  const closeMediaModal = () => {
    setSelectedMedia(null);
    setIsMediaModalOpen(false);
    setMediaLoadError(false);
  };

  const handleOpenReviewModal = async (bag) => {
    const item = bag?.item || {};
    const productUid =
      item?.uid || item?.id || item?.item_id || item?.identifier;

    if (!productUid) {
      showSnackbar("Unable to open review for this product.", "error");
      return;
    }

    setCheckingReviewBagId(bag?.id);
    const eligibility = await checkReviewEligibility(productUid);
    setCheckingReviewBagId(null);

    if (!eligibility?.ok) {
      setReviewEligibilityByBag((prev) => ({
        ...prev,
        [bag?.id]: "submitted",
      }));
      return;
    }

    setSelectedReviewProduct({
      uid: productUid,
      bagId: bag?.id,
      name: item?.name || "",
      image: Array.isArray(item?.image)
        ? item.image[0] || ""
        : item?.image || "",
      productUrl: item?.slug_key ? `/product/${item.slug_key}` : "",
    });
    setIsReviewModalOpen(true);
  };

  const handleCloseReviewModal = () => {
    setIsReviewModalOpen(false);
    setSelectedReviewProduct(null);
  };

  const handleMediaError = () => {
    setMediaLoadError(true);
  };

  const getTotalPrice = (breakup_values) => {
    if (!breakup_values || breakup_values.length === 0) {
      // Fallback to priceSummaryData if breakup_values not available
      const totalValue = priceSummaryData.find((item) => item.name === "total");
      if (totalValue) {
        return priceFormatCurrencySymbol(
          totalValue.currency_symbol,
          totalValue.value
        );
      }
      return null;
    }
    const totalValue = breakup_values.find((item) => item.name === "total");
    if (totalValue) {
      return priceFormatCurrencySymbol(
        totalValue.currency_symbol,
        totalValue.value
      );
    }
    return null;
  };

  /**
   * Check if any bag in the shipment has can_cancel or can_return set to true
   * This is needed because shipments can have multiple bags with different return/cancel eligibility
   */
  const checkShipmentBagEligibility = (shipment) => {
    if (!shipment?.bags || !Array.isArray(shipment.bags)) {
      return { canCancel: false, canReturn: false };
    }

    const hasCanCancel = shipment.bags.some(
      (bag) =>
        bag.can_cancel &&
        bag.current_status?.status !== "cancelled" &&
        bag.current_status?.status !== "CANCELLED"
    );

    const hasCanReturn = shipment.bags.some(
      (bag) =>
        bag.can_return &&
        bag.current_status?.status !== "cancelled" &&
        bag.current_status?.status !== "CANCELLED"
    );

    return { canCancel: hasCanCancel, canReturn: hasCanReturn };
  };

  /**
   * Check if any shipment in the order can be returned or cancelled.
   * Returns the first eligible shipment and eligibility status.
   */
  const checkOrderLevelEligibility = () => {
    if (!shipmentsToDisplay || shipmentsToDisplay.length === 0) {
      return { canCancel: false, canReturn: false, eligibleShipment: null };
    }

    for (const shipment of shipmentsToDisplay) {
      const { canCancel, canReturn } = checkShipmentBagEligibility(shipment);
      if (canCancel || canReturn) {
        return { canCancel, canReturn, eligibleShipment: shipment };
      }
    }

    return { canCancel: false, canReturn: false, eligibleShipment: null };
  };

  // Check if shipment is cancelled or returned based on tracking_details
  const isShipmentCancelled = (trackingDetails) => {
    if (!trackingDetails || !Array.isArray(trackingDetails)) {
      return false;
    }
        
    const returnStatuses = [
      "return processing",
      "return product picked",
      "refund processing",
    ];

    const checkTrackingDetails = (details) => {
      if (!details || !Array.isArray(details)) {
        return false;
      }

      return details.some((detail) => {
        const status = detail?.status?.toLowerCase() || "";
        const isCancelled =
          status === "cancelled" && detail?.is_current === true;
        const isReturn = returnStatuses.some(
          (returnStatus) => status === returnStatus
        );

        // Check nested tracking_details recursively
        const hasNestedReturn = detail?.tracking_details
          ? checkTrackingDetails(detail.tracking_details)
          : false;

        return isCancelled || isReturn || hasNestedReturn;
      });
    };

    return checkTrackingDetails(trackingDetails);
  };

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className={styles.orderDetailsContainer}>
          {!firstShipment && !isLoading && (
            <div className={`${styles.error}`}>
              <EmptyState
                title={t("resource.section.order.empty_state_title")}
                description={t("resource.section.order.empty_state_desc")}
                btnLink="/profile/orders"
                btnTitle={t("resource.section.order.emptybtn_title")}
              />
            </div>
          )}

          <div>
            {firstShipment && (
              <div className={`${styles.shipmentWrapper}`}>
                {/* Order Header - shown once */}
                {blocks?.some((block) => block.type === "order_header") && (
                  <>
                    <div className={`${styles.orderHeader}`}>
                      <div className={`${styles.title} ${styles.boldmd}`}>
                        {initial
                          ? "Order Details"
                          : (() => {
                              const { canCancel } = checkShipmentBagEligibility(
                                firstShipment
                              );
                              return canCancel
                                ? "Cancel this item?"
                                : "Return this item?";
                            })()}
                      </div>
                    </div>
                    {initial && (
                      <>
                        <div className={`${styles.orderTotal}`}>
                          <div className={styles.orderTotalDetails}>
                            <span className={`${styles.boldsm} `}>
                              {"Order Total"}
                            </span>
                            <span>
                              {getTotalPrice(
                                priceSummaryData.length > 0
                                  ? priceSummaryData
                                  : firstShipment?.breakup_values
                              )}
                            </span>
                          </div>
                          {getShopLogo() && (
                            <div className={styles.orderTotalLogo}>
                              <img src={getShopLogo()} alt="Logo" />
                            </div>
                          )}
                        </div>
                        <div className={styles.shipmentHeaderRow}>
                          <div className={`${styles.shipmentHeader}`}>
                            <div
                              className={`flex-column flexOne ${styles.orderDetails}`}
                            >
                              <div className={styles.orderDetailRow}>
                                <span className={styles.orderDetailLabel}>
                                  {"ORDER NUMBER:"}
                                </span>
                                <p className={styles.orderId}>
                                  {firstShipment?.order_id}
                                </p>
                              </div>
                              <div className="flex-row">
                                <span className={styles.orderDetailLabel}>
                                  {"ORDER DATE:"}
                                </span>
                                <p className={styles.orderDate}>
                                  {convertUTCDateToLocalDate(
                                    orderData?.order_created_ts,
                                    {
                                      year: "numeric",
                                      month: "short",
                                      day: "numeric",
                                    },
                                    "en-GB",
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                          {(() => {
                            const { canCancel, canReturn, eligibleShipment } =
                              checkOrderLevelEligibility();
                            return canReturn ? (
                              <div className={styles.returnButtonContainer}>
                                <button
                                  type="button"
                                  className={styles.startReturnButton}
                                  onClick={() => {
                                    if (eligibleShipment) {
                                      setSelectedShipmentForCancel(
                                        eligibleShipment,
                                      );
                                      setInitial(false);
                                      const returnLink = `/profile/orders/shipment/update/${eligibleShipment.shipment_id}/return`;
                                      setGoToLink(returnLink);
                                    }
                                  }}
                                >
                                  {"START A RETURN"}
                                </button>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* Shipment Address - shown once at top */}
                {initial &&
                  isLoggedIn &&
                  blocks?.some((block) => block.type === "shipment_address") &&
                  firstShipment?.delivery_address && (
                    <div
                      className={`${styles.shipment} ${styles.shipmentAddress}`}
                    >
                      <ShipmentAddress
                        address={firstShipment?.delivery_address}
                        shipmentMethod={
                          firstShipment?.fulfillment_option?.name ?? "N/A"
                        }
                      />
                    </div>
                  )}

                {/* For each shipment: Tracking + Items + Medias */}
                {shipmentsToDisplay.map((shipment, shipmentIndex) => {
                  const { canReturn } = checkShipmentBagEligibility(shipment);
                  const {
                    bags: currentShipmentBags,
                    bundleGroups: currentBundleGroups,
                    bundleGroupArticles: currentBundleGroupArticles,
                  } = getGroupedShipmentBags(shipment?.bags, {
                    isPartialCheck: !!(canReturn && !initial),
                  });

                  const getSlicedBags = () => {
                    return currentShipmentBags.slice(
                      0,
                      show ? currentShipmentBags.length : 1 * 2
                    );
                  };

                  const isLastShipment =
                    shipmentIndex === shipmentsToDisplay.length - 1;
                  return (
                    <div
                      key={`shipment-${shipmentIndex}`}
                      className={`${styles.shipmentContainer} ${!initial ? styles.cancelState : ""} ${isLastShipment ? styles.lastShipment : ""}`}
                    >
                      {shipmentIndex > 0 && (
                        <div className={styles.shipmentSeparatorWrapper}>
                          <div className={styles.shipmentSeparator}></div>
                        </div>
                      )}

                      {/* Shipment Tracking */}
                      {initial &&
                        blocks?.some(
                          (block) => block.type === "shipment_tracking"
                        ) && (
                          <div
                            className={`${styles.shipment} ${styles.shipmentTracking} ${!isLoggedIn && styles.loggedOut}`}
                          >
                            <div className={`${styles.shipmentTitleContainer}`}>
                              <span className={`${styles.shipmentTitle}`}>
                                {"Items for delivery"}
                                <span className={styles.shipmentNumber}>
                                  (Shipment {shipmentIndex + 1} of{" "}
                                  {shipmentsToDisplay.length})
                                </span>
                              </span>

                              <div className={styles.shipmentTitleButtons}>
                                {isShipmentCancelled(
                                  shipment?.tracking_details
                                ) &&
                                shipment?.shipment_status &&
                                (() => {
                                  const returnStatus =
                                    getReturnStatusFromShipmentStatus(
                                      shipment?.shipment_status
                                    );
                                  const statusToDisplay = returnStatus
                                    ? {
                                        ...shipment.shipment_status,
                                        title: returnStatus,
                                      }
                                    : shipment.shipment_status;
                                  return (                                    
                                  <ShipmentStatusChip
                                    shipmentStatus={statusToDisplay}
                                  />
                                );
                              })()}                       
                              {(() => {
                                  const { canCancel } =
                                    checkShipmentBagEligibility(shipment);
                                  return canCancel ? (
                                    <button
                                      type="button"
                                      className={styles.cancelItemButton}
                                      onClick={() => {
                                        setSelectedShipmentForCancel(shipment);
                                        setInitial(false);
                                        const cancelLink = `/profile/orders/shipment/update/${shipment.shipment_id}/cancel`;
                                        setGoToLink(cancelLink);
                                      }}
                                    >
                                      {"CANCEL ITEM"}
                                    </button>
                                  ) : null;
                                })()}
                              </div>
                            </div>

                            <ShipmentTracking
                              tracking={shipment?.tracking_details}
                              shipmentInfo={shipment}
                              changeinit={toggelInit}
                              bagLength={currentShipmentBags?.length}
                              availableFOCount={fulfillment_option?.count || 1}
                              hideCancelReturn={true}
                            ></ShipmentTracking>
                          </div>
                        )}

                      {/* Shipment Items - below tracking */}
                      {blocks?.some(
                        (block) => block.type === "shipment_items"
                      ) && ( 
                        <div
                          className={`${styles.shipmentBagItem} ${!initial ? styles.cancelState : ""} ${isLastShipment && currentShipmentBags.length <= 2 ? styles.lastShipment : ""}`}
                        >
                          {!initial && (
                            <div className={styles.selectAllContainer}>
                              <div className={styles.checkboxWrapper}>
                                <input
                                  type="checkbox"
                                  id="selectAll"
                                  checked={selectAll}
                                  onChange={(e) =>
                                    onSelectAll(e.target.checked)
                                  }
                                  className={styles.checkboxInput}
                                />
                                <label
                                  htmlFor="selectAll"
                                  className={styles.checkboxLabel}
                                ></label>
                                <span
                                  className={styles.selectAllText}
                                  onClick={() => onSelectAll(!selectAll)}
                                >
                                  Select all eligible items
                                </span>
                              </div>
                            </div>
                          )}
                          {getSlicedBags()?.map((item, index) => {
                            // Don't show cancelled items or apply disabled styles
                            const isCancelled =
                              item.current_status?.status === "cancelled" ||
                              item.current_status?.status === "CANCELLED";

                            if (isCancelled) {
                              return null;
                            }

                            return (
                              <>
                                <div key={item.item.brand.name + index}>
                                  <ShipmentItem
                                    key={item.item.brand.name + index}
                                    bag={item}
                                    bundleGroups={currentBundleGroups}
                                    bundleGroupArticles={
                                      currentBundleGroupArticles
                                    }
                                    initial={initial}
                                    onChangeValue={onselectreason}
                                    onSelectItem={onSelectItem}
                                    onQuantityChange={onQuantityChange}
                                    shipment={{
                                      traking_no: shipment?.traking_no,
                                      track_url: shipment?.track_url,
                                    }}
                                    deliveryAddress={shipment?.delivery_address}
                                    selectId={selectId}
                                    selectedIds={selectedIds}
                                    type="my-orders"
                                    globalConfig={globalConfig}
                                    onWriteReview={handleOpenReviewModal}
                                    reviewActionLabel={
                                      reviewEligibilityByBag[item.id] ===
                                      "submitted"
                                        ? "REVIEW ALREADY SUBMITTED"
                                        : checkingReviewBagId === item.id
                                          ? "CHECKING..."
                                          : "WRITE A REVIEW"
                                    }
                                    isReviewActionDisabled={
                                      reviewEligibilityByBag[item.id] ===
                                        "submitted" ||
                                      checkingReviewBagId === item.id
                                    }
                                  ></ShipmentItem>
                                </div>
                                {index < getSlicedBags().length - 1 && (
                                  <div
                                    className={`${styles.separator} ${!initial ? styles.cancelState : ""}`}
                                  ></div>
                                )}
                              </>
                            );
                          })}
                          {initial && shipment?.breakup_values && (
                            <div
                              className={`${!initial ? styles.cancelState : ""}`}
                            >
                              <FyAccordion
                                isOpen={false}
                                customClass="shipment-summary-accordion"
                              >
                                {[
                                  <div className={styles.accordionTitle}>
                                    {"Summary"}
                                  </div>,
                                  <ShipmentBreakup
                                    breakup={shipment.breakup_values}
                                    type="shipment summary"
                                  />,
                                ]}
                              </FyAccordion>
                            </div>
                          )}
                          <div
                            className={`${styles.downloadInvoiceContainer} ${!initial ? styles.cancelState : ""}`}
                          >
                            <button
                              className={styles.downloadInvoiceButton}
                              onClick={() => {
                                if (shipment?.invoice?.invoice_url) {
                                  const link = document.createElement("a");
                                  link.href = shipment.invoice.invoice_url;
                                  link.download = "Invoice";
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                } else {
                                  showSnackbar("No invoice available", "error");
                                }
                              }}
                              disabled={!shipment?.invoice?.invoice_url}
                            >
                              {"DOWNLOAD INVOICE"}
                            </button>
                          </div>
                        </div>
                      )}
                      {currentShipmentBags.length > 2 &&
                        blocks?.some(
                          (block) => block.type === "shipment_items"
                        ) && (
                          <div>
                            {!show && (
                              <div
                                className={`${styles.viewMore} ${!initial ? styles.cancelState : ""} ${isLastShipment ? styles.lastShipment : ""}`}
                                onClick={showMore}
                              >
                                {`+ ${currentShipmentBags.length - 2} ${t("resource.facets.view_more_lower")}`}
                              </div>
                            )}
                            {show && (
                              <div
                                className={`${styles.showLess} ${!initial ? styles.cancelState : ""} ${isLastShipment ? styles.lastShipment : ""}`}
                                onClick={showLess}
                              >
                                {t("resource.facets.view_less")}
                              </div>
                            )}
                          </div>
                        )}

                      {/* Shipment Medias */}
                      {blocks?.some(
                        (block) => block.type === "shipment_medias"
                      ) &&
                        !!shipment?.return_meta?.images?.length && (
                          <div className={styles.shipment}>
                            <div className={styles.mediaPreview}>
                              <div className={styles.previewTitle}>
                                {t("resource.order.uploaded_media")}
                              </div>
                              <ul className={styles.fileList}>
                                {shipment.return_meta.images.map(
                                  (file, index) => (
                                    <li key={index} className={styles.fileItem}>
                                      {isVideo(file.url) ? (
                                        <div className={styles.videoContainer}>
                                          <video
                                            className={styles.uploadedImage}
                                            src={file.url}
                                            preload="metadata"
                                            onClick={() => openMediaModal(file)}
                                            onError={(e) => {
                                              e.target.style.display = "none";
                                              const img =
                                                document.createElement("img");
                                              img.src = DefaultImage;
                                              img.className =
                                                styles.uploadedImage;
                                              img.style.cursor = "pointer";
                                              img.onclick = () =>
                                                openMediaModal(file);
                                              e.target.parentNode.appendChild(
                                                img
                                              );
                                            }}
                                            disablePictureInPicture
                                            aria-label={
                                              file.desc || `Video ${index + 1}`
                                            }
                                          >
                                            <source
                                              src={file.url}
                                              type="video/mp4"
                                            />
                                            <source
                                              src={file.url}
                                              type="video/webm"
                                            />
                                            <source
                                              src={file.url}
                                              type="video/ogg"
                                            />
                                          </video>
                                          <div className={styles.videoPlayIcon}>
                                            <SvgWrapper
                                              svgSrc="video-play-large"
                                              className={styles.playIcon}
                                            />
                                          </div>
                                        </div>
                                      ) : (
                                        <img
                                          className={styles.uploadedImage}
                                          src={file.url}
                                          alt={
                                            file.desc || `Image ${index + 1}`
                                          }
                                          onClick={() => openMediaModal(file)}
                                          onError={(e) => {
                                            e.target.src = DefaultImage;
                                          }}
                                          style={{ cursor: "pointer" }}
                                          loading="lazy"
                                        />
                                      )}
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })}

                {/* Payment Details Card - shown once */}
                {initial &&
                  isLoggedIn &&
                  blocks?.some(
                    (block) => block.type === "payment_details_card"
                  ) &&
                  firstShipment?.payment_info?.length > 0 && (
                    <div className={`${styles.paymentDetails}`}>
                      <PaymentDetailCard
                        paymentInfo={firstShipment?.payment_info}
                        billingAddress={firstShipment?.billing_address}
                        deliveryAddress={firstShipment?.delivery_address}
                      />
                    </div>
                  )}

                {/* Shipment Breakup - shown once */}
                {initial &&
                  blocks?.some(
                    (block) => block.type === "shipment_breakup"
                  ) && (
                    <div
                      className={`${styles.shipmentBreakup} ${!isLoggedIn && styles.loggedOut}`}
                    >
                      <ShipmentBreakup
                        fpi={fpi}
                        breakup={
                          priceSummaryData.length > 0
                            ? priceSummaryData
                            : firstShipment?.breakup_values
                        }
                        shipmentInfo={firstShipment}
                        totalTax={totalOrderTax}
                      />
                    </div>
                  )}

                {/* Render any other blocks that don't match above cases */}
                {blocks
                  ?.filter(
                    (block) =>
                      ![
                        "order_header",
                        "shipment_items",
                        "shipment_medias",
                        "shipment_tracking",
                        "shipment_address",
                        "payment_details_card",
                        "shipment_breakup",
                      ].includes(block.type)
                  )
                  .map((block, index) => (
                    <BlockRenderer
                      key={`${block.type}_${index}`}
                      block={block}
                    />
                  ))}
              </div>
            )}
          </div>

          {!initial && (
            <div className={`${styles.btndiv}`}>
              <div className={`${styles.updateBtns}`}>
                <button
                  type="button"
                  className={`${styles.commonBtn} ${styles.cancelBtn}`}
                  onClick={() => {
                    setInitial(true);
                    setSelectedShipmentForCancel(null);
                    setSelectId("");
                    setSelectedIds([]);
                    setSelectAll(false);
                    setBagQuantities({});
                  }}
                >
                  No
                </button>
                <button
                  type="button"
                  className={`${styles.commonBtn} ${styles.btn}`}
                  disabled={!btndisable}
                  onClick={goToReasons}
                >
                  Yes
                </button>
              </div>
            </div>
          )}

          {/* Image/Video preview Modal */}
          {isMediaModalOpen && selectedMedia && (
            <Modal
              hideHeader={true}
              isOpen={isMediaModalOpen}
              closeDialog={closeMediaModal}
              bodyClassName={styles.mediaModalBody}
              containerClassName={styles.mediaModalContainer}
              modalType="center-modal"
            >
              <div className={styles.mediaModalContent}>
                <h4 className={styles.mediaModalTitle}>
                  {isVideo(selectedMedia.url)
                    ? t("resource.order.video_preview")
                    : t("resource.order.image_preview")}
                  <span onClick={closeMediaModal} className={styles.closeIcon}>
                    <CrossIcon />
                  </span>
                </h4>

                <div className={styles.mediaContent}>
                  {(() => {
                    if (mediaLoadError) {
                      return (
                        <div className={styles.mediaErrorContainer}>
                          <DefaultImage className={styles.modalImage} />
                        </div>
                      );
                    }
                    if (isVideo(selectedMedia.url)) {
                      return (
                        <video
                          className={styles.modalVideo}
                          src={selectedMedia.url}
                          controls
                          autoPlay
                          disablePictureInPicture
                          onError={handleMediaError}
                        >
                          <source src={selectedMedia.url} type="video/mp4" />
                          <source src={selectedMedia.url} type="video/webm" />
                          <source src={selectedMedia.url} type="video/ogg" />
                        </video>
                      );
                    }
                    return (
                      <div className={styles.imageContainer}>
                        <img
                          className={styles.modalImage}
                          src={selectedMedia.url}
                          alt={selectedMedia.desc || "image"}
                          onError={handleMediaError}
                        />
                      </div>
                    );
                  })()}
                </div>
              </div>
            </Modal>
          )}
        </div>
      )}

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={handleCloseReviewModal}
        onSubmit={async (formData) => {
          await submitReview(formData);
          if (selectedReviewProduct?.bagId) {
            setReviewEligibilityByBag((prev) => ({
              ...prev,
              [selectedReviewProduct.bagId]: "submitted",
            }));
          }
          handleCloseReviewModal();
        }}
        isSubmitting={isReviewSubmitting}
        productName={selectedReviewProduct?.name || ""}
        productImage={selectedReviewProduct?.image || ""}
        productUrl={selectedReviewProduct?.productUrl || ""}
      />
    </>
  );
}

export const settings = {
  label: "t:resource.sections.order_details.order_details",
  props: [],
  blocks: [
    {
      type: "order_header",
      name: "t:resource.sections.order_details.order_header",
      props: [],
    },
    {
      type: "shipment_items",
      name: "t:resource.sections.order_details.shipment_items",
      props: [],
    },
    {
      type: "shipment_medias",
      name: "t:resource.sections.order_details.shipment_medias",
      props: [],
    },
    {
      type: "shipment_medias",
      name: "Shipment Medias",
      props: [],
    },
    {
      type: "shipment_tracking",
      name: "t:resource.sections.order_details.shipment_tracking",
      props: [],
    },
    {
      type: "shipment_address",
      name: "t:resource.sections.order_details.shipment_address",
      props: [],
    },
    {
      type: "payment_details_card",
      name: "t:resource.sections.order_details.payment_details_card",
      props: [],
    },
    {
      type: "shipment_breakup",
      name: "t:resource.sections.order_details.shipment_breakup",
      props: [],
    },
  ],
  preset: {
    blocks: [
      {
        name: "t:resource.sections.order_details.order_header",
      },
      {
        name: "t:resource.sections.order_details.shipment_items",
      },
      {
        name: "t:resource.sections.order_details.shipment_medias",
      },
      {
        name: "t:resource.sections.order_details.shipment_tracking",
      },
      {
        name: "t:resource.sections.order_details.shipment_address",
      },
      {
        name: "t:resource.sections.order_details.payment_details_card",
      },
      {
        name: "t:resource.sections.order_details.shipment_breakup",
      },
    ],
  },
};

export default Component;