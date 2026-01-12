/**
 * ShipmentTracking is a React component that provides tracking information and actions for a shipment.
 * It displays links for tracking, canceling, returning, or downloading the invoice of a shipment.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.tracking - The tracking information for the shipment.
 * @param {Object} props.shipmentInfo - Contains details about the shipment, such as whether it can be canceled or returned.
 * @param {Function} props.changeinit - A function to handle changes in the shipment status.
 * @param {Object} props.invoiceDetails - Contains details about the invoice, including a presigned URL for downloading.
 *
 * @returns {JSX.Element} A React component that renders the shipment tracking interface.
 *
 */

import React, { Fragment } from "react";
import styles from "./shipment-tracking.less";
import { convertUTCDateToLocalDate, formatLocale } from "../../helper/utils";
import {
  useNavigate,
  useGlobalStore,
  useFPI,
  useGlobalTranslation,
} from "fdk-core/utils";
import { useMobile } from "../../helper/hooks/useMobile";

function ShipmentTracking({
  tracking,
  shipmentInfo = {},
  changeinit,
  availableFOCount,
  bagLength = 0,
  hideCancelReturn = false,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const navigate = useNavigate();
  const isMobile = useMobile();
  const getTime = (item) => {
    return convertUTCDateToLocalDate(
      item?.created_ts ? item?.created_ts : item?.time,
      "",
      formatLocale(locale, countryCode, true)
    );
  };

  // Get milestone state based on tracking data
  const getMilestoneState = () => {
    const milestones = [
      { key: "orderPlaced", label: "Order placed", statuses: ["processing"] },
      {
        key: "inProgress",
        label: "In progress",
        statuses: ["confirmed", "dp assigned", "dp_assigned", "dp-assigned"],
      },
      {
        key: "inTransit",
        label: "Shipped",
        statuses: [
          "in transit",
          "in_transit",
          "in-transit",
          "out for delivery",
          "out_for_delivery",
          "out-for-delivery",
        ],
      },
      { key: "delivered", label: "Delivered", statuses: ["delivered"] },
    ];

    // Find the highest completed milestone
    let currentMilestoneIndex = -1;

    if (tracking && tracking.length > 0) {
      // Find the most recent current or passed status
      for (let i = tracking.length - 1; i >= 0; i--) {
        const item = tracking[i];
        if (item?.is_current || item?.is_passed) {
          const statusLower = (item?.status || item?.value || "")
            .toLowerCase()
            .trim();

          // Check which milestone this status belongs to
          for (let j = 0; j < milestones.length; j++) {
            const milestone = milestones[j];
            if (
              milestone.statuses.some((s) => {
                const searchTerm = s.toLowerCase();
                // Check for exact match or if status contains the search term
                return (
                  statusLower === searchTerm || statusLower.includes(searchTerm)
                );
              })
            ) {
              currentMilestoneIndex = j;
              break;
            }
          }
          if (currentMilestoneIndex >= 0) break;
        }
      }
    }

    return milestones.map((milestone, index) => ({
      ...milestone,
      isCompleted: index <= currentMilestoneIndex,
      isCurrent: index === currentMilestoneIndex,
      isPending: index > currentMilestoneIndex,
    }));
  };

  const milestones = getMilestoneState();

  const getLinks = () => {
    const arrLinks = [];
    if (shipmentInfo?.can_cancel || shipmentInfo?.can_return) {
      arrLinks.push({
        type: "internal",
        text: updateType(),
        link: `/profile/orders/shipment/${shipmentInfo?.shipment_id}`,
      });
    }
    if (shipmentInfo?.track_url) {
      arrLinks.push({
        text: t("resource.common.track"),
        link: shipmentInfo?.track_url ? shipmentInfo?.track_url : "",
      });
    }
    return arrLinks;
  };

  const updateType = () => {
    return shipmentInfo?.can_return ? "RETURN" : "CANCEL";
  };

  const update = (item) => {
    if (["CANCEL", "RETURN"].includes(item?.text)) {
      if (bagLength === 1) {
        const bagId = shipmentInfo?.bags?.[0]?.id;
        const querParams = new URLSearchParams();
        if (bagId) {
          querParams.set("selectedBagId", bagId);
        }
        const finalLink = `/profile/orders/shipment/update/${shipmentInfo?.shipment_id}/${updateType()?.toLowerCase()}`;
        navigate(
          finalLink +
            (querParams?.toString() ? `?${querParams.toString()}` : "")
        );
      } else {
        changeinit({
          ...item,
          link: `/profile/orders/shipment/update/${shipmentInfo?.shipment_id}/${updateType()?.toLowerCase()}`,
        });
      }
      window.scrollTo(0, 0);
    } else {
      navigate(item?.link);
    }
  };

  const formatDeliveryDate = (deliveryDate) => {
    if (!deliveryDate) return null;
    try {
      const formatted = convertUTCDateToLocalDate(
        deliveryDate,
        {
          weekday: "short",
          day: "numeric",
          month: "short",
        },
        formatLocale(locale, countryCode, true)
      );
      return formatted;
    } catch (error) {
      console.error("Error formatting delivery date:", error);
      return deliveryDate;
    }
  };

  // Check if shipment is cancelled based on tracking_details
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
    <div className={`${styles.shipmentTracking}`}>
      <div className={`${styles.status}`}>
        <div className={styles.shipmentInfoContainer}>
          <div>
            {shipmentInfo?.awb_no && (
              <div
                className={`${styles.title} ${styles.shipmentTitle} ${styles.boldsm}`}
              >
                Tracking Id:{" "}
                {shipmentInfo?.track_url ? (
                  <a
                    href={shipmentInfo.track_url}
                    className={styles.awbLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{shipmentInfo.awb_no}</span>
                  </a>
                ) : (
                  <span>{shipmentInfo.awb_no}</span>
                )}
              </div>
            )}
            <div
              className={`${styles.title} ${styles.shipmentTitle} ${styles.boldsm}`}
            >
              <div>
                {t("resource.common.shipment")} Id:{" "}
                <span>{shipmentInfo?.shipment_id}</span>
              </div>
              {/* {availableFOCount > 1 &&
                shipmentInfo.fulfillment_option?.name && (
                  <div className={styles.foName}>
                    {shipmentInfo.fulfillment_option?.name}
                  </div>
                )} */}
            </div>
          </div>
          {shipmentInfo?.delivery_date && (
            <div className={styles.deliveryDateText}>
              Delivery by {formatDeliveryDate(shipmentInfo.delivery_date)}
            </div>
          )}
        </div>
      </div>

      {!isShipmentCancelled(shipmentInfo?.tracking_details) && (
        <>
          {isMobile ? (
            <div className={styles.trackingItemContainerMobile}>
              <div className={styles.progressLineMobile}>
                {milestones.map((milestone, index) => {
                  const isFirst = index === 0;
                  const isLast = index === milestones.length - 1;
                  const showTopLine = !isFirst;
                  const showBottomLine = !isLast;
                  const topLineCompleted =
                    index > 0 && milestones[index - 1]?.isCompleted;
                  const bottomLineCompleted = milestone.isCompleted;

                  return (
                    <div
                      key={milestone.key}
                      className={styles.milestoneWrapperMobile}
                    >
                      <div className={styles.dotContainerMobile}>
                        {showTopLine && (
                          <div
                            className={`${styles.progressLineSegmentMobile} ${styles.topLine} ${
                              topLineCompleted ? styles.completed : ""
                            }`}
                          />
                        )}
                        <div
                          className={`${styles.milestoneDot} ${
                            milestone.isCompleted ? styles.completed : ""
                          } ${milestone.isCurrent ? styles.current : ""} ${
                            milestone.isPending ? styles.pending : ""
                          } ${isFirst ? styles.firstDotMobile : ""} ${
                            isLast ? styles.lastDotMobile : ""
                          } ${!isFirst && !isLast ? styles.middleDotMobile : ""}`}
                        />
                        {showBottomLine && (
                          <div
                            className={`${styles.progressLineSegmentMobile} ${styles.bottomLine} ${
                              bottomLineCompleted ? styles.completed : ""
                            }`}
                          />
                        )}
                      </div>
                      <div
                        className={`${styles.milestoneLabelMobile} ${
                          milestone.isCompleted || milestone.isCurrent
                            ? styles.activeLabel
                            : styles.inactiveLabel
                        } ${isFirst ? styles.firstLabelMobile : ""} ${
                          isLast ? styles.lastLabelMobile : ""
                        }`}
                      >
                        {milestone.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={styles.trackingItemContainer}>
              <div className={styles.progressLine}>
                {milestones.map((milestone, index) => {
                  const isFirst = index === 0;
                  const isLast = index === milestones.length - 1;
                  const showLeftLine = !isFirst;
                  const showRightLine = !isLast;
                  const leftLineCompleted =
                    index > 0 && milestones[index - 1]?.isCompleted;
                  const rightLineCompleted = milestone.isCompleted;
                  return (
                    <div
                      key={milestone.key}
                      className={`${styles.milestoneWrapper} ${
                        isFirst ? styles.firstMilestone : ""
                      } ${isLast ? styles.lastMilestone : ""}`}
                    >
                      <div
                        className={`${styles.milestoneLabel} ${
                          milestone.isCompleted || milestone.isCurrent
                            ? styles.activeLabel
                            : styles.inactiveLabel
                        } ${isFirst ? styles.firstLabel : ""} ${
                          isLast ? styles.lastLabel : ""
                        }`}
                      >
                        {milestone.label}
                      </div>
                      <div className={styles.dotContainer}>
                        {showLeftLine && (
                          <div
                            className={`${styles.progressLineSegment} ${styles.leftLine} ${
                              leftLineCompleted ? styles.completed : ""
                            }`}
                          />
                        )}
                        <div
                          className={`${styles.milestoneDot} ${
                            milestone.isCompleted ? styles.completed : ""
                          } ${milestone.isCurrent ? styles.current : ""} ${
                            milestone.isPending ? styles.pending : ""
                          }`}
                        />
                        {showRightLine && (
                          <div
                            className={`${styles.progressLineSegment} ${styles.rightLine} ${
                              rightLineCompleted ? styles.completed : ""
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* <div className={`${styles.links}`}>
            {getLinks()
              ?.filter((item) => {
                // Hide cancel/return links if hideCancelReturn is true
                if (
                  hideCancelReturn &&
                  item?.type === "internal" &&
                  (item?.text === "CANCEL" || item?.text === "RETURN")
                ) {
                  return false;
                }
                return true;
              })
              .map((item, index) => (
                <Fragment key={`${item?.text}_${index}`}>
                  {item?.type === "internal" ? (
                    <div
                      key={index}
                      onClick={() => update(item)}
                      className={`${styles.regularsm}`}
                    >
                      {item?.text === "RETURN"
                        ? t("resource.facets.return_caps")
                        : item?.text === "CANCEL"
                          ? t("resource.facets.cancel_caps")
                          : item?.text}
                    </div>
                  ) : (
                    <a
                      key={index}
                      href={`${item?.link}`}
                      className={`${styles.regularsm}`}
                    >
                      {item?.text === "RETURN"
                        ? t("resource.facets.return_caps")
                        : item?.text === "CANCEL"
                          ? t("resource.facets.cancel_caps")
                          : item?.text}
                    </a>
                  )}
                </Fragment>
              ))}
          </div> */}
        </>
      )}
    </div>
  );
}

export default ShipmentTracking;
