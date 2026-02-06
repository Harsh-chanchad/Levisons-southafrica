/**
 * OrderShipment component is responsible for displaying and managing the shipment details of an order.
 * It provides functionalities to navigate to shipment details, toggle shipment visibility, and display product names and quantities.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.orderInfo - Contains information about the order, including shipments.
 * @param {Function} [props.onBuyAgainClick=() => {}] - Callback function to handle the "Buy Again" button click.
 * @param {boolean} props.isBuyAgainEligible - Indicates if the order is eligible for the "Buy Again" feature.
 *
 * @returns {JSX.Element} A React component that renders the shipment details of an order.
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import styles from "./styles/order-shipment.less";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import {
  convertUTCDateToLocalDate,
  formatLocale,
  priceFormatCurrencySymbol,
  getReturnStatusFromShipmentStatus,  
} from "../../helper/utils";
import Accordion from "../core/accordian/accordion";
import {
  useNavigate,
  useGlobalStore,
  useFPI,
  useGlobalTranslation,
} from "fdk-core/utils";
import ShipmentStatusChip from "./shipment-status-chip";
import { FDKLink } from "fdk-core/components";

/**
 * Helper: Get all bags with customization (_custom_json._display)
 */
const getBagsWithCustomization = (bags = []) => {
  return bags.filter(
    (bag) =>
      bag.meta?._custom_json?._display &&
      bag.meta._custom_json._display.length > 0
  );
};

function getProductsName(bags) {
  let items = bags.map((it) => it.item).filter(Boolean);
  if (items && items.length) {
    const productNames = items.map((it) => it.name);
    return [...new Set(productNames)];
  }
  return [];
}

function getTotalItems(items, t) {
  return items === 1
    ? `${items} ${t("resource.common.item_simple_text")}`
    : `${items} ${t("resource.common.item_simple_text_plural")}`;
}

function getTotalPieces(pieces, t) {
  const total = pieces.reduce((pre, curr) => pre + curr.quantity, 0);
  return total === 1
    ? `${total} ${t("resource.common.single_piece")}`
    : `${total} ${t("resource.common.multiple_piece")}`;
}

const getCustomizationOptions = (orderInfo) => {
  if (!orderInfo?.shipments) return [];
  return orderInfo.shipments
    .flatMap((shipment) =>
      shipment.bags?.map((bag) => bag.meta?._custom_json?._display || []).flat()
    )
    .filter(Boolean);
};

const ShipmentDetails = ({
  item,
  shipmentTotal,
  isOpen,
  naivgateToShipment,
  isAdmin,
  t,
  availableFOCount,
  getTotalItems,
  getTotalPieces,
  navigate,
}) => {
  const [openAccordions, setOpenAccordions] = useState({});
  const [hasScrollableContent, setHasScrollableContent] = useState(false);
  const imagesContainerRef = useRef(null);

  const customizationOptions = getCustomizationOptions({
    shipments: [item],
  });
  const shipmentItems = [
    {
      title: "Customization",
      content: customizationOptions,
      open: openAccordions[item.shipment_id] || false,
    },
  ];

  const handleShipmentAccordionClick = (shipmentId) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [shipmentId]: !prev[shipmentId],
    }));
  };
  // Get images from bags (all images)
  const getShipmentImages = (bags) => {
    const images = [];
    bags?.forEach((bag) => {
      if (bag?.item?.image?.[0]) {
        images.push({
          url: bag.item.image[0],
          slug_key: bag?.item?.slug_key,
        });
      }
    });
    return images;
  };

  const shipmentImages = getShipmentImages(item?.bags);

  // Check if container has scrollable content
  const checkScrollability = () => {
    const container = imagesContainerRef.current;
    if (container) {
      const canScroll = container.scrollWidth > container.clientWidth;
      setHasScrollableContent(canScroll);
    }
  };

  // Handle scroll right button click
  const handleScrollRight = (e) => {
    e.stopPropagation();
    const container = imagesContainerRef.current;
    if (container) {
      const scrollAmount = window.innerWidth <= 768 ? 98 : 132;
      container.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Check scrollability on mount and when images change
  useEffect(() => {
    checkScrollability();
    const container = imagesContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollability);
      const checkAfterLoad = () => {
        setTimeout(checkScrollability, 100);
      };
      checkAfterLoad();
      window.addEventListener("resize", checkScrollability);
      return () => {
        container.removeEventListener("scroll", checkScrollability);
        window.removeEventListener("resize", checkScrollability);
      };
    }
  }, [shipmentImages]);

  // Get currency symbol from first bag's prices
  const currencySymbol =
    item?.bags?.[0]?.prices?.currency_symbol ||
    item?.bags?.[0]?.currency_symbol ||
    "₹";

  // Calculate total marked price for the shipment
  const shipmentMarkedTotal = useMemo(() => {
    if (!item?.bags || !Array.isArray(item.bags)) return 0;

    return item.bags.reduce((totalMarked, bag) => {
      const bagMarkedPrice = bag?.prices?.price_marked || 0;
      const quantity = bag?.quantity || 1;
      return totalMarked + bagMarkedPrice * quantity;
    }, 0);
  }, [item?.bags]);

  const formattedTotal = shipmentTotal
    ? priceFormatCurrencySymbol(currencySymbol, shipmentTotal)
    : null;

  const formattedMarkedTotal =
    shipmentMarkedTotal > 0 && shipmentMarkedTotal > shipmentTotal
      ? priceFormatCurrencySymbol(currencySymbol, shipmentMarkedTotal)
      : null;

  return (
    <>
      <div className={styles.shipmentData} key={item.shipment_id}>
        <div className={styles.shipmentContent}>
          <div className={styles.shipmentImagesWrapper}>
            <div
              className={styles.shipmentImagesContainer}
              ref={imagesContainerRef}
            >
              {shipmentImages.map((imageData, index) => {
                const handleImageClick = (e) => {
                  e.stopPropagation();
                  if (imageData.slug_key) {
                    navigate(`/product/${imageData.slug_key}`);
                  }
                };
                return imageData.slug_key ? (
                  <FDKLink
                    key={index}
                    to={`/product/${imageData.slug_key}`}
                    // onClick={handleImageClick}
                    className={styles.shipmentImageLink}
                  >
                    <img
                      className={styles.shipmentImage}
                      src={imageData.url}
                      alt={`Shipment item ${index + 1}`}
                      onLoad={checkScrollability}
                    />
                  </FDKLink>
                ) : (
                <img
                  key={index}
                  className={styles.shipmentImage}
                  src={imageData.url}
                  alt={`Shipment item ${index + 1}`}
                  onLoad={checkScrollability}
                />
              );
            })}
            </div>
          </div>
          {hasScrollableContent && (
            <button
              type="button"
              className={styles.scrollRightArrow}
              onClick={handleScrollRight}
              aria-label="Scroll right"
            >
              <SvgWrapper svgSrc="slide-arrow-right" />
            </button>
          )}
        </div>
        <div className={styles.shipmentAmountContainer}>
          <div className={styles.shipmentPriceWrapper}>
            {formattedTotal && (
              <div className={styles.shipmentAmount}>{formattedTotal}</div>
            )}
            {formattedMarkedTotal && (
              <div className={styles.shipmentMarkedPrice}>
                {formattedMarkedTotal}
              </div>
            )}
          </div>
          {item?.shipment_id && (
            <div className={styles.shipmentId}>
              SHIPMENT ID: {item.shipment_id}
            </div>
          )}
          {item?.shipment_status &&
            (() => {
              const returnStatus = getReturnStatusFromShipmentStatus(
                item?.shipment_status
              );
              const statusToDisplay = returnStatus
                ? {
                  ...item.shipment_status,
                  title: returnStatus,
                }
                : item.shipment_status;
              return (
                <div className={styles.statusChipContainer}>
                  <ShipmentStatusChip shipmentStatus={statusToDisplay} />
                </div>
                );
              })()}
        </div>
      </div>
      {customizationOptions.length > 0 && (
        <div className={styles.productCustomizationContainer}>
          <Accordion
            key={`${item.shipment_id}`}
            items={shipmentItems}
            onItemClick={() => handleShipmentAccordionClick(item.shipment_id)}
          />
        </div>
      )}
    </>
  );
};

function OrderShipment({
  orderInfo,
  onBuyAgainClick = () => {},
  isBuyAgainEligible,
  availableFOCount,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const [isOpen, setIsOpen] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState("");
  const [showAllShipments, setShowAllShipments] = useState(false);
  const navigate = useNavigate();
  const params = useParams();

  useEffect(() => {
    if (params?.orderId) {
      setSelectedShipment(orderInfo?.shipments[0]?.shipment_id);
    }
  }, [params?.orderId, orderInfo?.shipments]);

  const getTime = (time) => {
    return convertUTCDateToLocalDate(
      time,
      "",
      formatLocale(locale, countryCode)
    );
  };
  const clickopen = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };
  const naivgateToShipment = (item) => {
    let link = "";
    setSelectedShipment(item?.shipment_id);
    if (isBuyAgainEligible) {
      if (orderInfo?.shipments && orderInfo.shipments.length > 1) {
        const shipmentIds = orderInfo.shipments
          .map((shipment) => shipment.shipment_id)
          .filter(Boolean)
          .join(",");
        link = `/profile/orders/shipment/${shipmentIds}`;
      } else {
        link = `/profile/orders/shipment/${item?.shipment_id}`;
      }
    } else {
      link = `/order-tracking/${item?.order_id}/${item?.shipment_id}`;
    }
    navigate(link);
  };

  // Calculate total amount for each shipment
  const calculateShipmentTotal = (shipment) => {
    if(!shipment?.bags || !Array.isArray(shipment.bags)) return 0;

    return shipment.bags.reduce((bagTotal, bag) => {
      const bagPrice = bag?.prices?.amount_paid || 0;
      const quantity = bag?.quantity || 1;
      return bagTotal + bagPrice * quantity;
    }, 0);
  };

    // Handle card click - navigate to order details
    const handleCardClick = (e) => {
      if (
        e.target.tagName === "BUTTON" ||
        e.target.closest("button") ||
        e.target.closest("a") ||
        e.target.closest(`.${styles.viewDetailsButton}`) ||
        e.target.closest(`.${styles.viewMoreButton}`) ||
        e.target.closest(`.${styles.scrollRightArrow}`)
      ) {
        return;
      }
      if (orderInfo?.shipments && orderInfo.shipments.length > 0) {
        naivgateToShipment(orderInfo.shipments[0]);
      }
    };

  // Handle view details navigation - navigate to first shipment
  const handleViewDetails = (e) => {
    e.stopPropagation();
    if (orderInfo?.shipments && orderInfo.shipments.length > 0) {
      naivgateToShipment(orderInfo.shipments[0]);
    }
  };

  // Handle view more/less toggle
  const handleToggleShipments = (e) => {
    e.stopPropagation();
    setShowAllShipments(!showAllShipments);
  };

  const getShipmentsToDisplay = () => {
    const shipments = orderInfo?.shipments || [];
    if (shipments.length > 2 && !showAllShipments) {
      return shipments.slice(0, 2);
    }
    return shipments;
  };

  const shipmentsToDisplay = getShipmentsToDisplay();
  const hasMoreThanTwoShipments = (orderInfo?.shipments || []).length > 2;

  return (
      <div
        className={`${styles.orderItem}`}
        key={orderInfo?.order_id}
        onClick={handleCardClick}
        style={{ cursor: "pointer" }}
      >      
      <div
        className={`${styles.orderHeader} ${isOpen ? styles.isOpen : ""}`}
        onClick={clickopen}
      >
        {/* <span className={`${styles.filter} `}>
          <SvgWrapper
            className={`${isOpen ? styles.filterArrowUp : styles.filterArrowdown}`}
            svgSrc="arrowDropdownBlack"
          />
        </span> */}
        <div className={styles.orderHeaderContent}>
          <div>
            <h3 className={`${styles.orderId}`}>
              <span>ORDER NUMBER: </span>
              <span>{orderInfo?.order_id}</span>
            </h3>
            <h4 className={`${styles.orderTime}`}>
              <span>ORDER DATE: </span>
              <span>
                {convertUTCDateToLocalDate(
                  orderInfo?.order_created_ts,
                  { year: "numeric", month: "long", day: "numeric" },
                  "en-US"
                )}
              </span>
            </h4>
          </div>
          <button
            type="button"
            className={styles.viewDetailsButton}
            onClick={handleViewDetails}
          >
            VIEW DETAILS
          </button>
        </div>
      </div>

      <div
        className={isOpen ? styles.showAccordionBody : styles.hideAccordionBody}
      >
        {Object.keys(orderInfo)?.length !== 0 &&
          shipmentsToDisplay?.length !== 0 &&
          shipmentsToDisplay?.map((item, index) => {
            const bagsWithCustomization = getBagsWithCustomization(item.bags);
            const shipmentTotal = calculateShipmentTotal(item);

            return (
              <React.Fragment key={item.shipment_id}>
                {index > 0 && <div className={styles.shipmentSeparator}></div>}
                {bagsWithCustomization.length > 0 ? (
                  bagsWithCustomization.map((el, idx) => {
                    const bagTotal = el?.prices?.amount_paid || 0;
                    return (
                      <ShipmentDetails
                        key={item.shipment_id + "-custom-" + idx}
                        item={{
                          ...item,
                          bags: [el],
                        }}
                        shipmentTotal={bagTotal}
                        isOpen={isOpen}
                        naivgateToShipment={naivgateToShipment}
                        isAdmin={isAdmin}
                        t={t}
                        availableFOCount={availableFOCount}
                        getTotalItems={getTotalItems}
                        getTotalPieces={getTotalPieces}
                      />
                    );
                  })
                ) : (
                  <ShipmentDetails
                    key={item.shipment_id}
                    item={item}
                    shipmentTotal={shipmentTotal}
                    isOpen={isOpen}
                    naivgateToShipment={naivgateToShipment}
                    isAdmin={isAdmin}
                    t={t}
                    availableFOCount={availableFOCount}
                    getTotalItems={getTotalItems}
                    getTotalPieces={getTotalPieces}
                  />
                )}
              </React.Fragment>
            );
          })}
        {hasMoreThanTwoShipments && (
          <div className={styles.viewMoreContainer}>
            <button
              type="button"
              className={styles.viewMoreButton}
              onClick={handleToggleShipments}
            >
              {showAllShipments ? "View Less" : "View More"}
            </button>
          </div>
        )}
        {/* {isBuyAgainEligible && (
          <div className={`${styles.buttons}`}>
            <button
              type="button"
              className={`${styles.ordercheckout}`}
              onClick={() => onBuyAgainClick(orderInfo)}
            >
              <SvgWrapper
                className={`${styles.reorderIcon}`}
                svgSrc="re-order"
              />
              {t("resource.common.buy_again")}
            </button>
          </div>
        )} */}
      </div>
    </div>
  );
}

export default OrderShipment;
