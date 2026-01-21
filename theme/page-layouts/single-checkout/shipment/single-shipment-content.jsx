import React from "react";
import {
  numberWithCommas,
  priceFormatCurrencySymbol,
} from "../../../helper/utils";
import styles from "./single-shipment-content.less";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation } from "fdk-core/utils";
// import FreeGiftItem from "../../cart/Components/free-gift-item/free-gift-item";
import FreeGiftItem from "../../../components/free-gift-item/free-gift-item";
import Shimmer from "../../../components/shimmer/shimmer";
import AppliedCouponIcon from "../../../assets/images/applied-coupon-small.svg";
import ShippingLogoIcon from "../../../assets/images/shipping-logo.svg";
import { Skeleton } from "../../../components/core/skeletons";

import { newsletter_email } from "../../../helper/constant";
// import Skeleton from "../../../components/core/skeletons/skeleton";

function SingleShipmentContent({
  shipments,
  isShipmentLoading,
  showPaymentOptions,
  loader,
  buybox = {},
  availableFOCount,
  isCartValid,
  getTotalValue,
  proceedToPay,
  isLoading = false,
  getDeliveryPromise,
  redirectPaymentOptions,
  isPaymentLoading = false,
  addressFormRef,
  showPayment = false,
  showShipment = false,
  selectAddress,
  selectedAddressId,
}) {
  const { t } = useGlobalTranslation("translation");
  const getShipmentItems = (shipment) => {
    let grpBySameSellerAndProduct = shipment?.items?.reduce((result, item) => {
      result[
        "" +
          item?.article?.seller?.uid +
          item?.article?.store?.uid +
          item?.product?.uid
      ] = (
        result[
          "" +
            item?.article?.seller?.uid +
            item?.article?.store?.uid +
            item?.product?.uid
        ] || []
      ).concat(item);
      return result;
    }, []);

    let updateArr = [];
    for (let key in grpBySameSellerAndProduct) {
      updateArr.push({
        item: grpBySameSellerAndProduct[key][0],
        articles: grpBySameSellerAndProduct[key],
      });
    }
    return updateArr;
  };
  const getProductImage = (product) => {
    if (product?.product?.images?.[0]?.url) {
      return product.product.images[0].url.replace("original", "resize-w:110");
    }
  };
  const getProductPath = (product) => {
    return "/product/" + product.product.slug;
  };
  const getCurrencySymbol = () => {
    return shipments?.[0]?.items?.[0]?.price?.converted?.currency_symbol || "₹";
  };

  const getMarkedPrice = (articles) => {
    let markedSum = articles.reduce((sum, artcl) => {
      sum += artcl.price.converted.marked;
      return sum;
    }, 0);
    let effective = articles.reduce((sum, artcl) => {
      sum += artcl.price.converted.effective;
      return sum;
    }, 0);
    return markedSum != effective ? numberWithCommas(markedSum) : null;
  };

  const getEffectivePrice = (articles) => {
    return numberWithCommas(
      articles.reduce((sum, artcl) => {
        sum += artcl.price.converted.effective;
        return sum;
      }, 0)
    );
  };

  return (
    <>
      {isShipmentLoading ? (
        <div className={styles.parent}>
          {Array(3)
            .fill()
            .map((_) => (
              <div className={styles.reviewContentContainer}>
                <div className={styles.shipmentWrapper}>
                  <div className={styles.shipmentHeading}>
                    <div className={styles.headerLeft}>
                      <Skeleton
                        className={styles.shipmentLabelLoader}
                        width={145}
                        height={27}
                      />
                    </div>
                    <div className={styles.deliveryDateWrapper}>
                      <Skeleton
                        className={styles.deliveryPromiseLoader}
                        width={166}
                        height={27}
                      />
                    </div>
                  </div>
                  <div className={styles.item}>
                    <div className={styles.itemWrapper}>
                      <div className={styles.leftImg}>
                        <Skeleton width={100} aspectRatio={2 / 3} />
                      </div>
                      <div className={styles.rightDetails}>
                        <div className={styles.productDetails}>
                          <div>
                            <div className={styles.brandName}>
                              <Skeleton width={58} height={20} />
                            </div>
                            <div className={styles.productName}>
                              <Skeleton width={134} height={20} />
                            </div>
                          </div>
                          <div className={styles.sizeInfo}>
                            <Skeleton width={100} height={20} />
                          </div>
                        </div>
                        <div className={styles.paymentInfo}>
                          <div className={styles.priceWrapper}>
                            <div className={styles.effectivePrice}>
                              <Skeleton width={40} height={20} />
                            </div>
                            <div className={styles.markedPrice}>
                              <Skeleton width={35} height={20} />
                            </div>
                            <div className={styles.discount}>
                              <Skeleton width={52} height={20} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className={styles.parent}>
          {/* {shipments?.length > 0 &&
            shipments.map((item, index) => {
              const shipmentItems = getShipmentItems(item);
              return (
                <React.Fragment key={index + 2000}>
                  <div className={styles.reviewContentContainer}>
                    <div className={styles.shipmentWrapper}>
                      <div className={styles.shipmentHeading}>
                        <div className={styles.headerLeft}>
                          <div className={styles.shipmentNumber}>
                            {t("resource.common.shipment")} {index + 1}/
                            {shipments.length}
                          </div>
                          <div className={styles.itemCount}>
                            (
                            {`${shipmentItems.length} ${shipmentItems.length > 1 ? t("resource.common.item_simple_text_plural") : t("resource.common.item_simple_text")}`}
                            )
                          </div>
                        </div>
                        {item?.promise && (
                          <div className={styles.deliveryDateWrapper}>
                            <div className={styles.shippingLogo}>
                              <ShippingLogoIcon />
                            </div>

                            <div className={styles.deliveryDate}>
                              {getDeliveryPromise?.(item?.promise)}
                            </div>
                            {availableFOCount > 1 &&
                              item?.fulfillment_option?.name && (
                                <div className={styles.foName}>
                                  {item?.fulfillment_option?.name}
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                      <div>
                        {shipmentItems.map((product, index) => (
                          <div
                            className={styles.item}
                            key={product?.item?.product?.name}
                          >
                            {product?.item?.coupon_message.length > 0 && (
                              <div className={styles.couponRibbon}>
                                <AppliedCouponIcon />
                                <span className={styles.ribbonMsg}>
                                  {product?.item?.coupon_message}
                                </span>
                              </div>
                            )}
                            <div className={styles.itemWrapper}>
                              <div className={styles.leftImg}>
                                <FDKLink
                                  to={getProductPath(product?.item)}
                                  state={{
                                    product: {
                                      ...product?.item?.product,
                                      media:
                                        product?.item?.product?.images?.map(
                                          (i) => ({
                                            ...i,
                                            type: "image",
                                          })
                                        ) || [],
                                    },
                                  }}
                                >
                                  <img
                                    src={getProductImage(product?.item)}
                                    alt={product?.item?.product?.name}
                                  />
                                </FDKLink>
                              </div>
                              <div className={styles.rightDetails}>
                                <div className={styles.productDetails}>
                                  <div>
                                    <div className={styles.brandName}>
                                      {product?.item?.product?.brand?.name}
                                    </div>
                                    <div className={styles.productName}>
                                      {product?.item?.product?.name}
                                    </div>
                                  </div>
                                  <div className={styles.sizeInfo}>
                                    {product?.articles.map((article, index) => (
                                      <div
                                        className={styles.sizeQuantity}
                                        key={article?.article?.size + index}
                                      >
                                        <div className={styles.size}>
                                          {t("resource.common.size")}:{" "}
                                          {article?.article.size}
                                        </div>
                                        <div className={styles.qty}>
                                          {t("resource.common.qty")}:{" "}
                                          {article?.quantity}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div className={styles.paymentInfo}>
                                  <div className={styles.priceWrapper}>
                                    <div className={styles.effectivePrice}>
                                      {priceFormatCurrencySymbol(
                                        getCurrencySymbol(),
                                        getEffectivePrice(product?.articles)
                                      )}
                                    </div>
                                    {!product.item.is_set &&
                                      getMarkedPrice(product?.articles) !==
                                        null && (
                                        <div className={styles.markedPrice}>
                                          {priceFormatCurrencySymbol(
                                            getCurrencySymbol(),
                                            getMarkedPrice(product?.articles)
                                          )}
                                        </div>
                                      )}
                                    <div className={styles.discount}>
                                      {product?.articles?.[0].discount}
                                    </div>
                                  </div>
                                  <div className={styles.offersWarning}>
                                    {product?.item?.article?.quantity < 11 &&
                                      product?.item?.article?.quantity > 0 &&
                                      !buybox?.is_seller_buybox_enabled && (
                                        <div className={styles.limitedQnty}>
                                          {t(
                                            "resource.common.hurry_only_left",
                                            {
                                              quantity:
                                                product?.item?.article
                                                  ?.quantity,
                                            }
                                          )}
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <FreeGiftItem
                                item={product?.item}
                                currencySymbol={
                                  product?.item?.price?.converted
                                    ?.currency_symbol ??
                                  product?.item?.price?.base?.currency_symbol
                                }
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })} */}
          {/* Only show button when NOT on payment step (when form is visible) */}
          {!showPayment && (
            <div className={styles.proceedBtnWrapper}>
              <button
                className={`${styles.proceedBtn} body-1 font-medium !bg-brand-color hover:opacity-90`}
                onClick={async () => {
                  // Check for newsletter subscription FIRST (before any address operations)
                  if (addressFormRef?.current?.getValues) {
                    const formValues = addressFormRef.current.getValues();
                    const emailConsent = formValues?.email_consent;
                    const email = formValues?.email;

                    if (emailConsent && email) {
                      // Validate email format
                      const emailRegex =
                        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
                      if (emailRegex.test(email)) {
                        // Call newsletter API
                        try {
                          const email_body = {
                            email: email,
                            form_id:
                              typeof window !== "undefined" &&
                              window?.newsletter_form_id
                                ? window.newsletter_form_id
                                : "coach_newsletter",
                          };

                          await fetch(
                            `${newsletter_email()}/ext/newsletter/application/send`,
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify(email_body),
                            }
                          );
                        } catch (err) {
                          console.error("Newsletter subscription error:", err);
                        }
                      }
                    }
                  }

                  // If no address is selected, validate and submit the address form first
                  if (!selectedAddressId && addressFormRef?.current) {
                    const isValid =
                      await addressFormRef.current.validateAddressForm();
                    if (!isValid) {
                      // Scroll to top to show validation errors
                      window?.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                      return;
                    }

                    // Submit the address form to create new address
                    const newAddressId =
                      await addressFormRef.current.submitAddressForm();

                    if (!newAddressId) {
                      // Address creation failed, show error
                      window?.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                      return;
                    }

                    // Now validate the newly created address
                    if (selectAddress) {
                      await selectAddress(newAddressId);
                      return;
                    }
                  }

                  // If address is already selected, validate it
                  if (selectedAddressId) {
                    // Validate address form if it exists
                    if (addressFormRef?.current) {
                      const isValid =
                        await addressFormRef.current.validateAddressForm();
                      if (!isValid) {
                        window?.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                        return;
                      }
                    }

                    // TODO: Need to remove later after location error (Only for bypass)
                    // redirectPaymentOptions();
                    // showPaymentOptions();

                    // Note: If address validation fails, selectAddress will set invalidAddressError
                    // and NOT proceed to shipment/payment. The error will be visible in the address section.
                    // If validation succeeds, it will automatically proceed to show shipment section.

                    // Show payment options after successful address validation
                    redirectPaymentOptions();
                    showPaymentOptions();
                    return;
                  }

                  if (getTotalValue?.() === 0) {
                    proceedToPay("PP", {});
                  } else {
                    redirectPaymentOptions();
                    showPaymentOptions();
                  }
                }}
                disabled={isPaymentLoading}
              >
                {getTotalValue?.() === 0
                  ? "PLACE ORDER"
                  : "CONTINUE TO PAYMENT >>"}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default SingleShipmentContent;

// className=("[a-z-]+")
// className={styles[$1]}
