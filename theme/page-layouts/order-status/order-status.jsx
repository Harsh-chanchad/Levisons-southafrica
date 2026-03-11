import React from "react";
import { convertDate } from "../../helper/utils";
import styles from "./order-status.less";
import Modal from "../../components/core/modal/modal";
import { useGlobalStore, useFPI, useGlobalTranslation } from "fdk-core/utils";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";

const orderFailurePageInfo = {
  link: "",
  linktext: "Retry",
  text: "Payment Failed",
  subText: "We were unable to process your payment.<br />You may retry the order or return to the homepage.",
  icon: "",
};

function OrderStatus({
  isLoggedIn,
  success,
  orderData,
  orderFailImg = "",
  onOrderFailure,
  showPolling = false,
  pollingComp = null,
  loader,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;

  function getOrderLink() {
    const basePath = `/profile/orders/shipment/${orderData?.shipments?.[0]?.shipment_id}`;
    return locale && locale !== "en" ? `/${locale}${basePath}` : basePath;
  }

  return success === "true" ? (
    <div className={styles.orders}>
      {orderData?.order_id ? (
        <div className={styles["order-confirmation"]}>
          <div className={styles["order-confirmation__body"]}>
            <div className={styles["order-confirmation__hero"]}>
              {/* Success Icon */}
              <div className={styles["order-confirmation__icon"]}>
                <SvgWrapper svgSrc="order-success" />
                <SvgWrapper
                  svgSrc="order-status-mobile"
                  className={styles["order-confirmation__mobile-icon"]}
                />
              </div>

              <div className={styles["order-confirmation__headline"]}>
                {/* Heading */}
                <h1 className={styles["order-confirmation__title"]}>
                  Order Confirmed!!
                </h1>

                {/* Thank You Message */}
                <div className={styles["order-confirmation__subtitle"]}>
                  Thank you for shopping with us.
                  <br />
                  Your order has been placed successfully. Sit back and relax
                  while we prepare your items for delivery.
                </div>
              </div>
            </div>

            {/* Order Details Box */}
            <div className={styles["order-details"]}>
              <div className={styles["order-details__content"]}>
                <div className={styles["order-details__title"]}>
                  Order Details:
                </div>
                <div className={styles["order-details__rows"]}>
                  <div className={styles["order-details__row"]}>
                    <span className={styles["order-details__label"]}>
                      Your Order ID:
                    </span>
                    <span className={styles["order-details__value"]}>
                      {orderData.order_id}
                    </span>
                  </div>
                  <div className={styles["order-details__row"]}>
                    <span
                      className={`${styles["order-details__value"]} ${styles["order-details__value--wide"]}`}
                    >
                      Placed On: {convertDate(orderData.order_created_time)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={styles["order-actions"]}>
            <a
              href={locale && locale !== "en" ? `/${locale}` : "/"}
              className={`${styles["order-actions__button"]} ${styles["order-actions__button--outline"]}`}
            >
              Continue Shopping
            </a>
            <a
              href={getOrderLink()}
              className={`${styles["order-actions__button"]} ${styles["order-actions__button--primary"]}`}
            >
              View order
            </a>
          </div>
        </div>
      ) : showPolling ? (
        pollingComp
      ) : (
        <div>
          <Modal isOpen={true} hideHeader={true}>
            <div className={styles.orderStatusModal}>
              <div className={styles.loader}></div>
              <p className={styles.title}>
                {t("resource.order.fetching_order_details")}
              </p>
              <p className={styles.message}>
                {t("resource.order.please_do_not_press_back_button")}
              </p>
            </div>
          </Modal>
        </div>
      )}
    </div>
  ) : (
    <div>
      <div className={styles.orderFail}>
        <img src={orderFailImg} alt={orderFailImg} />
        <div className={styles.cartErrorText}>
          <div className={styles.errorTextContainer}>
            <h1 className={styles.errorText}>{orderFailurePageInfo.text}</h1>
            <p
              className={styles.errorSubText}
              dangerouslySetInnerHTML={{ __html: orderFailurePageInfo.subText }}
            />
          </div>
          <div className={styles.buttonContainer}>
            <button className={styles.retryButton} onClick={onOrderFailure}>
              {t(orderFailurePageInfo.linktext)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderStatus;