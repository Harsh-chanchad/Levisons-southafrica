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

import React from "react";
import styles from "./shipment-tracking.less";
import { convertUTCDateToLocalDate, formatLocale } from "../../helper/utils";
import {
  useNavigate,
  useGlobalStore,
  useFPI,
  useGlobalTranslation,
} from "fdk-core/utils";
import { useMobile } from "../../helper/hooks/useMobile";
import {
  CANCELLED_MILESTONE_MAPPING,
  FORWARD_MILESTONE_MAPPING,
  RTO_MILESTONE_MAPPING,
  RETURN_MILESTONE_MAPPING,
} from "../../helper/constant";

function ShipmentTracking({
  tracking,
  shipmentInfo = {},
  changeinit,
  bagLength = 0,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const navigate = useNavigate();
  const isMobile = useMobile();
  const normalizeStatus = (status) =>
    (status || "")
      .toString()
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const statusMatches = (status, candidate) => {
    const normalizedStatus = normalizeStatus(status);
    const normalizedCandidate = normalizeStatus(candidate);
    return (
      normalizedStatus === normalizedCandidate ||
      normalizedStatus.includes(normalizedCandidate)
    );
  };

  const getTrackingDetailsForFlow = () =>
    Array.isArray(tracking) ? tracking : shipmentInfo?.tracking_details;
  const findMatchingMilestoneIndex = (milestones, statuses = []) => {
    for (let i = 0; i < milestones.length; i++) {
      const milestone = milestones[i];
      const hasMatch = milestone.statuses.some((candidateStatus) =>
        statuses.some((status) => statusMatches(status, candidateStatus))
      );
      if (hasMatch) {
        return i;
      }
    }
    return -1;
  };

  const buildMilestoneState = (milestones, currentMilestoneIndex) =>
    milestones.map((milestone, index) => ({
      ...milestone,
      isCompleted: index <= currentMilestoneIndex,
      isCurrent: index === currentMilestoneIndex,
      isPending: index > currentMilestoneIndex,
    }));

  const getShipmentStatusSignals = () => {
    const statusTitle = normalizeStatus(shipmentInfo?.shipment_status?.title);
    const statusValue = normalizeStatus(shipmentInfo?.shipment_status?.value);
    return [statusTitle, statusValue].filter(Boolean);
  };

  const getTrackingStatusSignals = (details = []) => {
    if (!Array.isArray(details)) {
      return [];
    }
    return details.flatMap((detail) => [
      normalizeStatus(detail?.status),
      normalizeStatus(detail?.value),
      ...getTrackingStatusSignals(detail?.tracking_details),
    ]);
  };

  const getAllStatusSignals = () => {
    const statusSignals = getShipmentStatusSignals();
    const trackingSignals = getTrackingStatusSignals(getTrackingDetailsForFlow());
    return [...statusSignals, ...trackingSignals].filter(Boolean);
  };

  const hasUndeliveredDeliveredNode = (details = []) => {
    if (!Array.isArray(details)) {
      return false;
    }
    return details.some((detail) => {
      // This node signals "delivered" but isn't current or passed, so is considered "undelivered"
      const isDeliveredSignal = normalizeStatus(detail?.status) === "delivered";
      const isUndelivered = detail?.is_current === false && detail?.is_passed === false;
      if (isDeliveredSignal && isUndelivered) {
        return true;
      }
      // Recursively check any nested tracking_details arrays
      return hasUndeliveredDeliveredNode(detail?.tracking_details);
    });
  };

  const getTime = (item) => {
    return convertUTCDateToLocalDate(
      item?.created_ts ? item?.created_ts : item?.time,
      "",
      formatLocale(locale, countryCode, true)
    );
  };

  /**
   * Check if shipment is in return phase based on shipment_status
   * Returns true if shipment_status.title indicates a return/refund status
   */
  const isInReturnPhase = () => {
    const [statusTitle] = getShipmentStatusSignals();
    if (!statusTitle) {
      return false;
    }
    const returnStatusKeywords = ["return", "refund"];
    return returnStatusKeywords.some((keyword) =>
      statusTitle.includes(keyword)
    );
  };

  // This function checks if the shipment is currently in the RTO (Return to Origin) phase.
  // In simple terms:
  // - It first gets the shipment's status as a list of normalized strings.
  // - It looks for any of the common RTO statuses in this list.
  // - If none are found, it returns false (it's NOT in the RTO phase).
  // - If one of these RTO statuses is found, it does an extra check to confirm RTO:
  //   - It checks if there's an "undelivered delivered" node in the tracking details,
  //     which means that the RTO process is actively happening.
  // - If both conditions pass, it returns true (shipment IS in RTO phase).
  const isInRtoPhase = () => {
    const allSignals = getAllStatusSignals();

    const rtoMilestoneStatuses = [
      ...new Set(
        RTO_MILESTONE_MAPPING.flatMap((milestone) =>
          (milestone?.statuses || []).map((status) => normalizeStatus(status)),
        ),
      ),
    ];
    const explicitRtoSignals = rtoMilestoneStatuses.filter((status) =>
      status.includes("rto"),
    );

    const hasExplicitRtoSignal = allSignals.some((status) =>
      explicitRtoSignals.some((candidateStatus) =>
        statusMatches(status, candidateStatus),
      ),
    );

    if (!hasExplicitRtoSignal) {
      return false;
    }

    return allSignals.some((status) =>
      rtoMilestoneStatuses.some((candidateStatus) =>
        statusMatches(status, candidateStatus),
      ),
    );
  };

  const isInCancelledPhase = () => {
    const allSignals = getAllStatusSignals();
    const cancelledMilestoneStatuses =
      CANCELLED_MILESTONE_MAPPING[0]?.statuses || [];

    return allSignals.some(
      (status) =>
        status.includes("cancel") ||
        cancelledMilestoneStatuses.some((candidateStatus) =>
          statusMatches(status, candidateStatus),
        ),
    );
  };

  /**
   * Get return milestones state based on shipment_status
   * Returns 4 milestones: Return Processing, Return Product Picked, Refund Processing, Refund Done
   * Uses status mapping similar to forward flow
   * Maps status titles from shipment_status to milestone labels
   */
  const getReturnMilestoneState = () => {
    const returnMilestones = RETURN_MILESTONE_MAPPING;
    const statusSignals = getShipmentStatusSignals();
    if (statusSignals.length === 0) {
      return returnMilestones.map((milestone) => ({
        ...milestone,
        isCompleted: false,
        isCurrent: false,
        isPending: true,
      }));
    }
    const currentMilestoneIndex = findMatchingMilestoneIndex(
      returnMilestones,
      statusSignals
    );
    return buildMilestoneState(returnMilestones, currentMilestoneIndex);
  };

  const getRtoMilestoneState = () => {
    const rtoMilestones = RTO_MILESTONE_MAPPING;
    const statusSignals = getShipmentStatusSignals();
    if (statusSignals.length === 0) {
      return rtoMilestones.map((milestone) => ({
        ...milestone,
        isCompleted: false,
        isCurrent: false,
        isPending: true,
      }));
    }
    const currentMilestoneIndex = findMatchingMilestoneIndex(
      rtoMilestones,
      statusSignals
    );
    return buildMilestoneState(rtoMilestones, currentMilestoneIndex);
  };

  const getCancelledMilestoneState = () => {
    const cancelledMilestones = CANCELLED_MILESTONE_MAPPING;
    const statusSignals = getAllStatusSignals();

    if (statusSignals.length === 0) {
      return cancelledMilestones.map((milestone) => ({
        ...milestone,
        isCompleted: false,
        isCurrent: false,
        isPending: true,
      }));
    }

    const currentMilestoneIndex = findMatchingMilestoneIndex(
      cancelledMilestones,
      statusSignals
    );

    return buildMilestoneState(cancelledMilestones, currentMilestoneIndex);
  };

  // Get forward milestone state based on tracking data
  const getForwardMilestoneState = () => {
    const milestones = FORWARD_MILESTONE_MAPPING;
    let currentMilestoneIndex = -1;

    if (tracking && tracking.length > 0) {
      for (let i = tracking.length - 1; i >= 0; i--) {
        const item = tracking[i];
        if (item?.is_current || item?.is_passed) {
          const statusLower = (item?.status || item?.value || "")
            .toLowerCase()
            .trim();
          for (let j = 0; j < milestones.length; j++) {
            const milestone = milestones[j];
            if (milestone.statuses.some((s) => statusMatches(statusLower, s))) {
              currentMilestoneIndex = j;
              break;
            }
          }
          if (currentMilestoneIndex >= 0) break;
        }
      }
    }
    return buildMilestoneState(milestones, currentMilestoneIndex);
  };

  const isCancelledPhase = isInCancelledPhase();
  const isRtoPhase = isInRtoPhase();
  const isReturnPhase = isInReturnPhase();
  const milestones = isCancelledPhase
    ? getCancelledMilestoneState()
    : isRtoPhase
      ? getRtoMilestoneState()
      : isReturnPhase
        ? getReturnMilestoneState()
        : getForwardMilestoneState();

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

  /**
   * Check if shipment is cancelled (but not returned) based on tracking_details
   * Returns true only for cancelled status, not for return/refund statuses
   * Uses the same logic and data source as isInReturnPhase for consistency
   */
  const isShipmentCancelled = () => {
    const detailsToCheck = tracking || shipmentInfo?.tracking_details;
    if (!detailsToCheck || !Array.isArray(detailsToCheck)) {
      return false;
    }



    const checkTrackingDetails = (details) => {
      if (!details || !Array.isArray(details)) {
        return false;
      }

      return details.some((detail) => {
        const status = (detail?.status || "").toLowerCase().trim();
        const isCancelled =
          status === "cancelled" &&
          (detail?.is_current === true || detail?.is_passed === true);

        if (
          detail?.tracking_details &&
          checkTrackingDetails(detail.tracking_details)
        ) {
          return true;
        }

        return isCancelled;
      });
    };

    return checkTrackingDetails(detailsToCheck);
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
          {shipmentInfo?.promise && (
            <div className={styles.deliveryDateText}>
              Delivery by{" "}
              {formatDeliveryDate(shipmentInfo?.promise?.timestamp?.max)}
            </div>
          )}
        </div>
      </div>

      {(!isShipmentCancelled() || isReturnPhase || isCancelledPhase) && (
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
                  const topLinePartial = index > 0 && milestones[index - 1]?.isCurrent;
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
                              topLineCompleted ? !topLinePartial ? styles.completed : "" : ""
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
                  const leftLinePartial = index > 0 && milestones[index - 1]?.isCurrent;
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
                              leftLineCompleted ? !leftLinePartial ? styles.completed : "" : ""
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
