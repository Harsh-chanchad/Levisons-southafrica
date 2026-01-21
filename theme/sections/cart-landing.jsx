import React, { useState, useMemo, useEffect } from "react";
import { useFPI, useGlobalTranslation, useNavigate } from "fdk-core/utils";
import { BlockRenderer } from "fdk-core/components";
// import PriceBreakup from "@gofynd/theme-template/components/price-breakup/price-breakup";
import DeliveryLocation from "@gofynd/theme-template/page-layouts/cart/Components/delivery-location/delivery-location";
// import Coupon from "@gofynd/theme-template/page-layouts/cart/Compproonents/coupon/coupon";
import Coupon from "../page-layouts/cart/coupon/coupon";
// import Comment from "@gofynd/theme-template/page-layouts/cart/Components/comment/comment";
import GstCard from "@gofynd/theme-template/page-layouts/cart/Components/gst-card/gst-card";
// import ChipItem from "@gofynd/theme-template/page-layouts/cart/Components/chip-item/chip-item";
import ChipItem from "../page-layouts/cart/chip-item/chip-item";
import ShareCart from "@gofynd/theme-template/page-layouts/cart/Components/share-cart/share-cart";
import StickyFooter from "@gofynd/theme-template/page-layouts/cart/Components/sticky-footer/sticky-footer";
// import RemoveCartItem from "@gofynd/theme-template/page-layouts/cart/Components/remove-cart-item/remove-cart-item";
// import "@gofynd/theme-template/pages/cart/cart.css";
import RemoveCartItem from "../page-layouts/cart/remove-cart-item";
import styles from "../styles/sections/cart-landing.less";
import EmptyState from "../components/empty-state/empty-state";
import useCart from "../page-layouts/cart/useCart";
import useCartDeliveryLocation from "../page-layouts/cart/useCartDeliveryLocation";
import useCartShare from "../page-layouts/cart/useCartShare";
import useCartComment from "../page-layouts/cart/useCartComment";
import useCartGst from "../page-layouts/cart/useCartGst";
import useCartCoupon from "../page-layouts/cart/useCartCoupon";
import { useThemeFeature, useDeliverPromise } from "../helper/hooks";
import EmptyCartIcon from "../assets/images/empty-cart.svg";
import RewardIcon from "../assets/images/rewards.svg";
import RewardBagIcon from "../assets/images/reward-bag.svg";
import StarIcon from "../assets/images/starIcon.svg";
import RadioIcon from "../assets/images/radio";
import { translateDynamicLabel } from "../helper/utils";
import { Skeleton } from "../components/core/skeletons";
import ChipItemSkeleton from "../components/cart/chip-item-skeleton";
import { useGlobalStore } from "fdk-core/utils";
import PriceBreakup from "../components/price-breakup/price-breakup";
import SvgWrapper from "../components/core/svgWrapper/SvgWrapper";
import { FDKLink } from "fdk-core/components";

export function Component({ globalConfig = {}, blocks }) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { isInternational } = useThemeFeature({ fpi });
  const { getFormattedPromise } = useDeliverPromise({ fpi });

  // Extract checkout_buttons props at component level
  const checkoutButtonsBlock = blocks?.find(
    (block) => block.type === "price_breakup"
  );
  const checkoutProps = checkoutButtonsBlock?.props || {};

  // Helper to safely extract prop values
  const getPropValue = (prop, defaultValue) => {
    if (!prop) return defaultValue;
    if (typeof prop === "object" && prop.value !== undefined) {
      return prop.value;
    }
    return prop || defaultValue;
  };

  // Extract all checkout button props with safe defaults
  const checkoutButtonSettings = {
    show_or_divider: getPropValue(checkoutProps.show_or_divider, true),
    show_free_shipping: getPropValue(checkoutProps.show_free_shipping, true),
    free_shipping_heading: String(
      getPropValue(checkoutProps.free_shipping_heading, "Free Shipping.")
    ),
    free_shipping_text: String(
      getPropValue(checkoutProps.free_shipping_text, "on orders $75+.")
    ),
    show_returns: getPropValue(checkoutProps.show_returns, true),
    returns_heading: String(
      getPropValue(checkoutProps.returns_heading, "30-Day Returns.")
    ),
    returns_text: String(
      getPropValue(checkoutProps.returns_text, "View our full policy")
    ),
    returns_link_text: String(
      getPropValue(checkoutProps.returns_link_text, "here")
    ),
    returns_link_url: String(getPropValue(checkoutProps.returns_link_url, "#")),
    show_contact_us: getPropValue(checkoutProps.show_contact_us, true),
    contact_us_text: String(
      getPropValue(checkoutProps.contact_us_text, "Need help? Contact us")
    ),
    contact_us_link_text: String(
      getPropValue(checkoutProps.contact_us_link_text, "here")
    ),
    contact_us_link_url: String(
      getPropValue(checkoutProps.contact_us_link_url, "#")
    ),
  };

  const {
    isLoading,
    isLoyaltyLoading,
    cartData,
    currencySymbol,
    isCartUpdating,
    isLoggedIn = false,
    cartItems,
    cartItemsWithActualIndex,
    breakUpValues,
    isAnonymous,
    isValid,
    isNotServicable,
    isOutOfStock,
    onUpdateCartItems,
    isGstInput = true,
    isPlacingForCustomer,
    isRemoveModalOpen = false,
    isPromoModalOpen = false,
    customerCheckoutMode,
    checkoutMode,
    buybox = {},
    availableFOCount,
    applyRewardResponse,
    onApplyLoyaltyPoints,
    onGotoCheckout = () => {},
    onRemoveIconClick = () => {},
    onRemoveButtonClick = () => {},
    onWishlistButtonClick = () => {},
    onCloseRemoveModalClick = () => {},
    onPriceDetailsClick = () => {},
    updateCartCheckoutMode = () => {},
    onOpenPromoModal = () => {},
    onClosePromoModal = () => {},
    getFulfillmentOptions = () => {},
    fetchProductPrice = () => {},
  } = useCart(fpi);

  const cartDeliveryLocation = useCartDeliveryLocation({ fpi });
  const cartShare = useCartShare({ fpi, cartData });
  const cartComment = useCartComment({ fpi, cartData });
  const cartGst = useCartGst({ fpi, cartData });
  const { availableCouponList, ...restCouponProps } = useCartCoupon({
    fpi,
    cartData,
  });
  const [sizeModal, setSizeModal] = useState(null);
  const [currentSizeModalSize, setCurrentSizeModalSize] = useState(null);
  const [removeItemData, setRemoveItemData] = useState(null);
  const [isLoyaltyChecked, setIsLoyaltyChecked] = useState(false);
  const userDetails = useGlobalStore(fpi.getters.USER_DATA);

  const navigate = useNavigate();

  const redirectToLogin = () => {
    navigate("/auth/login?redirectUrl=/cart/bag");
  };

  useEffect(() => {
    if (!cartData?.id) return;

    const savedLoyaltyChecked = localStorage.getItem(
      `isLoyaltyChecked_${cartData.id}`
    );

    if (savedLoyaltyChecked === "true") {
      setIsLoyaltyChecked(true);
      onApplyLoyaltyPoints(true, false) // 👈 false = silent, no toast
        .then((res) => {
          if (res?.applyRewardPoints?.success) {
            setApplyRewardResponse(res);
          }
        })
        .catch((err) => {
          console.error("Failed to apply reward points on mount:", err);
          setIsLoyaltyChecked(false);
          localStorage.removeItem(`isLoyaltyChecked_${cartData.id}`);
        });
    }
  }, [cartData?.id]);

  useEffect(() => {
    if (cartData?.id) {
      // Clear loyalty state from old carts
      Object.keys(localStorage).forEach((key) => {
        if (
          key.startsWith("isLoyaltyChecked_") &&
          key !== `isLoyaltyChecked_${cartData.id}`
        ) {
          localStorage.removeItem(key);
        }
      });
    }
  }, [cartData?.id]);

  useEffect(() => {}, [cartData]);
  const handleLoyaltyCheckboxChange = async (event) => {
    const checked = event.target.checked;
    setIsLoyaltyChecked(checked);
    if (cartData?.id) {
      localStorage.setItem(`isLoyaltyChecked_${cartData.id}`, checked);
    }

    try {
      const response = await onApplyLoyaltyPoints(checked);
    } catch (error) {
      console.error("Failed to apply reward points:", error);
      setIsLoyaltyChecked(false);
    }
  };

  const cartItemsArray = Object.keys(cartItems || {});
  const sizeModalItemValue = cartItems && sizeModal && cartItems[sizeModal];

  const [firstWord, secondWord] = (cartData?.message || "").split(" ");

  useEffect(() => {
    fpi.custom.setValue("currentStep", null);
  }, []);

  useEffect(() => {
    const isOtherCustomer = blocks?.some(
      (block) => block?.type === "order_for_customer"
    );
    if (!isOtherCustomer && checkoutMode === "other") {
      updateCartCheckoutMode("self");
    }
  }, [checkoutMode, blocks]);

  const totalPrice = useMemo(
    () => breakUpValues?.display?.find((val) => val.key === "total")?.value,
    [breakUpValues]
  );

  const handleRemoveIconClick = (data) => {
    setRemoveItemData(data);
    onRemoveIconClick();
  };
  const isShareCart = useMemo(() => {
    return !!blocks?.find((block) => block?.type === "share_cart");
  }, [blocks]);

  const subTotalValue = useMemo(() => {
    return breakUpValues?.display?.find((val) => val.key === "subtotal")?.value;
  }, [breakUpValues]);
  
  if (cartData?.items?.length === 0) {
    return (
      <EmptyState
        Icon={
          <div>
            <EmptyCartIcon />
          </div>
        }
        title={t("resource.section.cart.empty_state_title")}
      />
    );
  }
  return (
    <div className={`${styles.cart} basePageContainer margin0auto`}>
      <div className={styles.cartMainContainer}>
        <div className={styles.cartWrapper}>
          <div className={styles.cartItemDetailsContainer}>
            {/* <DeliveryLocation
              {...cartDeliveryLocation}
              isGuestUser={!isLoggedIn}
              user={userDetails}
            /> */}
            <div className={styles.cartTitleContainer}>
              <div
                className={`${styles.bagDetailsContainer}`}
                style={{ display: "flex", gap: "5px" }}
              >
                <span className={styles.bagDetailsHeading}>
                  {"My Bag"}
                  {/* {cartItemsArray?.length || 0} */}
                </span>

                <span className={styles.bagDetailscountHeading}>
                  {isLoading ? (
                    <Skeleton height={17} width={60} />
                  ) : (
                    <>
                      <span className={styles.bagCountParanthesis}>(</span>
                      {cartData?.items?.reduce(
                        (total, item) => total + (item?.quantity || 0),
                        0
                      ) || 0}
                      <span className={styles.bagCountParanthesis}>)</span>
                    </>
                  )}
                </span>
              </div>
              <span className={styles.subtotalDisplay}>
                  <span>:</span>
                  <span>{subTotalValue}</span>
              </span>
              {/* {isShareCart && (
                <div className={styles.shareCartTablet}>
                  <ShareCart {...cartShare} />
                </div>
              )} */}
            </div>
            {isLoading ? (
              Array(2)
                .fill()
                .map((_) => <ChipItemSkeleton />)
            ) : (
              <>
                {cartItemsArray?.length > 0 && (
                  <>
                    {firstWord === "Minimum" && secondWord === "order" && (
                      <div className={styles.minCartContainer}>
                        <div className={styles.minCartValidBox}>
                          <span>
                            {translateDynamicLabel(cartData?.message, t)}
                          </span>
                          <span
                            className={styles.continueBtn}
                            onClick={() => navigate("/")}
                          >
                            {t("resource.common.continue_shopping")}
                          </span>
                        </div>
                      </div>
                    )}
                    {cartItemsArray?.map((singleItem, itemIndex) => {
                      const singleItemDetails = cartItems[singleItem];
                      // const productImage =
                      //   singleItemDetails?.product?.images?.length > 0 &&
                      //   singleItemDetails?.product?.images[0]?.url?.replace(
                      //     "original",
                      //     "resize-w:250"
                      //   );

                      const currentSize = singleItem?.split("_")[1];
                      const isLastItem =
                        itemIndex === cartItemsArray.length - 1;
                      return (
                        <div
                          key={`${singleItemDetails?.key}_${singleItemDetails?.article?.store?.uid}_${singleItemDetails?.article?.item_index}`}
                          className={styles.cartItemWrapper}
                          style={{
                            borderBottom: isLastItem
                              ? "none"
                              : "1px dashed #949494",
                          }}
                        >
                        <ChipItem
                          key={`${singleItemDetails?.key}_${singleItemDetails?.article?.store?.uid}_${singleItemDetails?.article?.item_index}`}
                          isCartUpdating={isCartUpdating}
                          isDeliveryPromise={false}
                          isSoldBy={true}
                          singleItemDetails={singleItemDetails}
                          // productImage={productImage}
                          imageWidth={250}
                          globalConfig={globalConfig}
                          onUpdateCartItems={onUpdateCartItems}
                          currentSize={currentSize}
                          itemIndex={itemIndex}
                          sizeModalItemValue={sizeModalItemValue}
                          currentSizeModalSize={currentSizeModalSize}
                          setCurrentSizeModalSize={setCurrentSizeModalSize}
                          setSizeModal={setSizeModal}
                          sizeModal={sizeModal}
                          singleItem={singleItem}
                          cartItems={cartItems}
                          buybox={buybox}
                          availableFOCount={availableFOCount}
                          cartItemsWithActualIndex={cartItemsWithActualIndex}
                          onRemoveIconClick={handleRemoveIconClick}
                          isPromoModalOpen={isPromoModalOpen}
                          onOpenPromoModal={onOpenPromoModal}
                          onClosePromoModal={onClosePromoModal}
                          getFulfillmentOptions={getFulfillmentOptions}
                          pincode={cartDeliveryLocation?.pincode}
                          isCartValid={isValid}
                          inValidCartMsg={cartData?.message}
                          getDeliveryPromise={(promise) =>
                            getFormattedPromise(promise?.iso)
                          }
                        />
                        </div>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </div>

          <div className={styles.cartItemPriceSummaryDetails}>
            {blocks?.map((block, index) => {
              const key = `${block.type}_${index}`;
              switch (block.type) {
                case "coupon":
                  return (
                    // !!availableCouponList?.length && (
                    <Coupon
                      key={key}
                      availableCouponList={availableCouponList}
                      {...restCouponProps}
                      currencySymbol={currencySymbol}
                    />
                    // )
                  );

                // case "loyalty_points":
                //   return (
                //     <div className={styles.loyaltyWrapper}>
                //       <div className={styles.loyaltyCard}>
                //         <section className={styles.rewardsTitle}>
                //           LOYALTY BENEFITS
                //         </section>
                //         <div className={styles.rewardsContainer}>
                //           <RewardIcon className={styles.Icon} />
                //           <div>
                //             <div className={styles.loyaltyMainText}>
                //               {
                //                 cartData?.breakup_values?.loyalty_points
                //                   ?.earn_title
                //               }
                //             </div>
                //             <div className={styles.loyaltySubText}>
                //               You’ll earn{" "}
                //               {cartData?.breakup_values?.loyalty_points
                //                 ?.earn_points || 0}{" "}
                //               points from this order!
                //             </div>
                //           </div>
                //         </div>
                //       </div>

                //       <div className={styles.loyaltyCard}>
                //         <div className={styles.rewardsContainer}>
                //           <StarIcon className={styles.Icon} />
                //           <div>
                //             <div className={styles.loyaltyMainText}>
                //               You’ve{" "}
                //               {
                //                 cartData?.breakup_values?.loyalty_points
                //                   ?.total_points
                //               }{" "}
                //               points
                //             </div>
                //             <div className={styles.loyaltySubText}>
                //               Save additional ₹
                //               {cartData?.breakup_values?.loyalty_points?.amount}
                //             </div>
                //           </div>
                //         </div>

                //         <label className={styles.loyaltyPointsTitle}>
                //           <input
                //             type="checkbox"
                //             checked={isLoyaltyChecked}
                //             onChange={handleLoyaltyCheckboxChange}
                //             className={styles.loyaltyCheckbox}
                //             disabled={
                //               !isLoggedIn ||
                //               cartData?.breakup_values?.loyalty_points
                //                 ?.total_points <= 0
                //             }
                //           />
                //           Redeem all available points
                //         </label>
                //       </div>
                //       <div className={styles.loyaltyCard}>
                //         <div className={styles.rewardsContainer}>
                //           <RewardBagIcon className={styles.Icon} />
                //           <div>
                //             <div className={styles.loyaltyMainText}>
                //               {cartData?.breakup_values?.loyalty_points?.title}
                //             </div>
                //             <div className={styles.loyaltySubText}>
                //               You’ll redeem{" "}
                //               {cartData?.breakup_values?.loyalty_points?.points}{" "}
                //               points for this order and save ₹
                //               {cartData?.breakup_values?.loyalty_points?.amount}
                //             </div>
                //           </div>
                //         </div>
                //       </div>
                //     </div>
                //   );

                // case "comment":
                //   return <Comment key={key} {...cartComment} />;

                // case "gst_card":
                //   return (
                //     <React.Fragment key={key}>
                //       {isLoading ? (
                //         <Skeleton
                //           className={styles.gstCardLoader}
                //           height="100%"
                //         />
                //       ) : (
                //         <>
                //           {isGstInput && (
                //             <GstCard
                //               {...cartGst}
                //               currencySymbol={currencySymbol}
                //               key={cartData}
                //             />
                //           )}
                //         </>
                //       )}
                //     </React.Fragment>
                //   );

                case "price_breakup":
                  return (
                    <PriceBreakup
                      key={key}
                      breakUpValues={breakUpValues?.display || []}
                      cartItemCount={cartItemsArray?.length || 0}
                      currencySymbol={currencySymbol}
                      isInternationalTaxLabel={isInternational}
                      isLoading={isLoading}
                    />
                  );
                case "order_for_customer":
                  return (
                    <React.Fragment key={key}>
                      {isPlacingForCustomer && (
                        <div
                          className={styles.checkoutContainer}
                          onClick={() => updateCartCheckoutMode()}
                        >
                          <RadioIcon
                            checked={customerCheckoutMode === "other"}
                          />
                          <span>
                            {" "}
                            {t("resource.section.cart.order_on_behalf")}
                          </span>
                        </div>
                      )}
                    </React.Fragment>
                  );
                case "checkout_buttons":
                  return (
                    <React.Fragment key={key}>
                      {isLoading ? (
                        <>
                          <Skeleton
                            height={48}
                            className={styles.buttonLoader}
                          />
                          <Skeleton
                            height={48}
                            className={styles.buttonLoader}
                          />
                        </>
                      ) : (
                        <>
                          {/* OR Divider */}
                          {/* {checkoutButtonSettings.show_or_divider && (
                            <div className={`${styles.orDivider} flex items-center gap-3 md:gap-4 my-4 md:my-6 md:px-0 px-0 md:px-[10px]`}>
                              <div className="flex-1 h-[1px] bg-[#D8D8D8]"></div>
                              <span className={`${styles.orDividerText} font-normal`}>
                                OR
                              </span>
                              <div className="flex-1 h-[1px] bg-[#D8D8D8]"></div>
                            </div>
                          )} */}

                          <button
                            className={`${styles.priceSummaryLoginButton} body-1 font-medium !bg-brand-color hover:opacity-90 !text-white !font-[400] !tracking-[1.25px] mb-2 mt-4 md:mx-0 mx-3`}
                            disabled={
                              !isValid || isOutOfStock || isNotServicable
                            }
                            onClick={onGotoCheckout}
                          >
                            Proceed to checkout
                          </button>

                          {/* Shipping and Returns Info */}
                          {(checkoutButtonSettings.show_free_shipping ||
                            checkoutButtonSettings.show_returns) && (
                            <div className="flex flex-row items-start gap-[20px] md:gap-[30px] mt-4 mb-4 px-[10px] md:px-0 justify-center">
                              {checkoutButtonSettings.show_free_shipping && (
                                <div className="flex items-start gap-2">
                                  <SvgWrapper svgSrc="ship-icon" />
                                  <div className="flex flex-col">
                                    <span className={styles.infoHeading}>
                                      {
                                        checkoutButtonSettings.free_shipping_heading
                                      }
                                    </span>
                                    <span className={styles.infoText}>
                                      {
                                        checkoutButtonSettings.free_shipping_text
                                      }
                                    </span>
                                  </div>
                                </div>
                              )}
                              {checkoutButtonSettings.show_returns && (
                                <div className="flex items-start gap-2">
                                  <SvgWrapper svgSrc="return-icon" />
                                  <div className="flex flex-col">
                                    <span className={styles.infoHeading}>
                                      {checkoutButtonSettings.returns_heading}
                                    </span>
                                    <span className={styles.infoText}>
                                      {checkoutButtonSettings.returns_text}{" "}
                                      <FDKLink
                                        to="/sections/return-refund-policy"
                                        className="underline hover:no-underline"
                                      >
                                        {
                                          checkoutButtonSettings.returns_link_text
                                        }
                                      </FDKLink>
                                      .
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Contact Us */}
                          {checkoutButtonSettings.show_contact_us && (
                            <div className="text-center mt-3 md:mt-[13px] px-2">
                              <p className={styles.contactUsText}>
                                {checkoutButtonSettings.contact_us_text}{" "}
                                <FDKLink
                                  to="/sections/contactus"
                                  className="underline hover:no-underline"
                                >
                                  {checkoutButtonSettings.contact_us_link_text}
                                </FDKLink>
                                .
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </React.Fragment>
                  );

                // case "share_cart":
                //   return (
                //     <div key={key} className={styles.shareCartDesktop}>
                //       <ShareCart showCard={true} {...cartShare} />
                //     </div>
                //   );

                default:
                  return <BlockRenderer key={key} block={block} />;
              }
            })}
          </div>
        </div>
        {/* <StickyFooter
          isLoggedIn={isLoggedIn}
          isValid={isValid}
          isOutOfStock={isOutOfStock}
          isNotServicable={isNotServicable}
          isAnonymous={isAnonymous}
          totalPrice={totalPrice}
          currencySymbol={currencySymbol}
          onLoginClick={redirectToLogin}
          onCheckoutClick={onGotoCheckout}
          onPriceDetailsClick={onPriceDetailsClick}
        /> */}
        <RemoveCartItem
          isOpen={isRemoveModalOpen}
          cartItem={removeItemData?.item}
          onRemoveButtonClick={() => onRemoveButtonClick(removeItemData)}
          onWishlistButtonClick={() => onWishlistButtonClick(removeItemData)}
          onCloseDialogClick={onCloseRemoveModalClick}
        />
      </div>
    </div>
  );
}

export const settings = {
  label: "t:resource.sections.cart_landing.cart_landing",
  props: [],
  blocks: [
    {
      type: "coupon",
      name: "t:resource.sections.cart_landing.coupon",
      props: [],
    },
    {
      type: "loyalty_points",
      name: "t:resource.sections.cart_landing.loyalty_points",
      props: [],
    },
    {
      type: "comment",
      name: "t:resource.sections.cart_landing.comment",
      props: [],
    },
    {
      type: "gst_card",
      name: "t:resource.sections.cart_landing.gst_card",
      props: [
        {
          type: "header",
          value: "t:resource.sections.cart_landing.orders_india_only",
        },
      ],
    },

    {
      type: "price_breakup",
      name: "t:resource.sections.cart_landing.price_breakup",
      props: [
        {
          type: "checkbox",
          id: "show_or_divider",
          default: true,
          label: "Show OR Divider",
          info: "Display OR divider line above checkout button",
        },
        {
          type: "checkbox",
          id: "show_free_shipping",
          default: true,
          label: "Show Free Shipping",
          info: "Display free shipping information",
        },
        {
          type: "text",
          id: "free_shipping_heading",
          default: "Free Shipping.",
          label: "Free Shipping Heading",
          info: "Heading text for free shipping section",
        },
        {
          type: "text",
          id: "free_shipping_text",
          default: "on orders $75+.",
          label: "Free Shipping Text",
          info: "Description text for free shipping",
        },
        {
          type: "checkbox",
          id: "show_returns",
          default: true,
          label: "Show Returns",
          info: "Display returns information",
        },
        {
          type: "text",
          id: "returns_heading",
          default: "30-Day Returns.",
          label: "Returns Heading",
          info: "Heading text for returns section",
        },
        {
          type: "text",
          id: "returns_text",
          default: "View our full policy",
          label: "Returns Text",
          info: "Description text for returns",
        },
        {
          type: "text",
          id: "returns_link_text",
          default: "here",
          label: "Returns Link Text",
          info: "Link text for returns policy",
        },
        {
          type: "url",
          id: "returns_link_url",
          default: "#",
          label: "Returns Link URL",
          info: "URL for returns policy page",
        },
        {
          type: "checkbox",
          id: "show_contact_us",
          default: true,
          label: "Show Contact Us",
          info: "Display contact us information",
        },
        {
          type: "text",
          id: "contact_us_text",
          default: "Need help? Contact us",
          label: "Contact Us Text",
          info: "Text for contact us section",
        },
        {
          type: "text",
          id: "contact_us_link_text",
          default: "here",
          label: "Contact Us Link Text",
          info: "Link text for contact us",
        },
        {
          type: "url",
          id: "contact_us_link_url",
          default: "#",
          label: "Contact Us Link URL",
          info: "URL for contact us page",
        },
      ],
    },
    // {
    //   type: "order_for_customer",
    //   name: "Behalf of customer",
    //   props: [],
    // },
    {
      type: "checkout_buttons",
      name: "t:resource.sections.cart_landing.login_checkout_buttons",
      props: [],
    },
    {
      type: "share_cart",
      name: "t:resource.sections.cart_landing.share_cart",
      props: [],
    },
  ],
  preset: {
    blocks: [
      {
        name: "t:resource.sections.cart_landing.coupon",
      },
      {
        name: "t:resource.sections.cart_landing.loyalty_points",
      },
      {
        name: "t:resource.sections.cart_landing.comment",
      },
      {
        name: "t:resource.sections.cart_landing.gst_card",
      },
      // {
      //   name: "Behalf of customer",
      // },
      {
        name: "t:resource.sections.cart_landing.price_breakup",
      },
      {
        name: "t:resource.sections.cart_landing.login_checkout_buttons",
      },
      {
        name: "t:resource.sections.cart_landing.share_cart",
      },
    ],
  },
};
export default Component;





















// import React, { useState, useMemo, useEffect } from "react";
// import { useFPI, useGlobalTranslation, useNavigate } from "fdk-core/utils";
// import { BlockRenderer } from "fdk-core/components";
// // import PriceBreakup from "@gofynd/theme-template/components/price-breakup/price-breakup";
// import DeliveryLocation from "@gofynd/theme-template/page-layouts/cart/Components/delivery-location/delivery-location";
// // import Coupon from "@gofynd/theme-template/page-layouts/cart/Components/coupon/coupon";
// import Coupon from "../page-layouts/cart/coupon/coupon";
// // import Comment from "@gofynd/theme-template/page-layouts/cart/Components/comment/comment";
// import GstCard from "@gofynd/theme-template/page-layouts/cart/Components/gst-card/gst-card";
// import ChipItem from "@gofynd/theme-template/page-layouts/cart/Components/chip-item/chip-item";
// import chipitemcss from "@gofynd/theme-template/page-layouts/cart/Components/chip-item/chip-item.css";
// // import ChipItem from "../page-layouts/cart/chip-item/chip-item";
// import ShareCart from "@gofynd/theme-template/page-layouts/cart/Components/share-cart/share-cart";
// import StickyFooter from "@gofynd/theme-template/page-layouts/cart/Components/sticky-footer/sticky-footer";
// import RemoveCartItem from "@gofynd/theme-template/page-layouts/cart/Components/remove-cart-item/remove-cart-item";
// import "@gofynd/theme-template/pages/cart/cart.css";
// import styles from "../styles/sections/cart-landing.less";
// import EmptyState from "../components/empty-state/empty-state";
// import useCart from "../page-layouts/cart/useCart";
// import useCartDeliveryLocation from "../page-layouts/cart/useCartDeliveryLocation";
// import useCartShare from "../page-layouts/cart/useCartShare";
// import useCartComment from "../page-layouts/cart/useCartComment";
// import useCartGst from "../page-layouts/cart/useCartGst";
// import useCartCoupon from "../page-layouts/cart/useCartCoupon";
// import { useThemeFeature, useDeliverPromise } from "../helper/hooks";
// import EmptyCartIcon from "../assets/images/empty-cart.svg";
// import RewardIcon from "../assets/images/rewards.svg";
// import RewardBagIcon from "../assets/images/reward-bag.svg";
// import StarIcon from "../assets/images/starIcon.svg";
// import RadioIcon from "../assets/images/radio";
// import { translateDynamicLabel } from "../helper/utils";
// import { Skeleton } from "../components/core/skeletons";
// import ChipItemSkeleton from "../components/cart/chip-item-skeleton";
// import { useGlobalStore } from "fdk-core/utils";
// import PriceBreakup from "../components/price-breakup/price-breakup";
// import SvgWrapper from "../components/core/svgWrapper/SvgWrapper";

// export function Component({ globalConfig = {}, blocks }) {
//   const { t } = useGlobalTranslation("translation");
//   const fpi = useFPI();
//   const { isInternational } = useThemeFeature({ fpi });
//   const { getFormattedPromise } = useDeliverPromise({ fpi });

//   // Extract checkout_buttons props at component level
//   const checkoutButtonsBlock = blocks?.find(
//     (block) => block.type === "price_breakup"
//   );
//   const checkoutProps = checkoutButtonsBlock?.props || {};

//   // Helper to safely extract prop values
//   const getPropValue = (prop, defaultValue) => {
//     if (!prop) return defaultValue;
//     if (typeof prop === "object" && prop.value !== undefined) {
//       return prop.value;
//     }
//     return prop || defaultValue;
//   };

//   // Extract all checkout button props with safe defaults
//   const checkoutButtonSettings = {
//     show_or_divider: getPropValue(checkoutProps.show_or_divider, true),
//     show_free_shipping: getPropValue(checkoutProps.show_free_shipping, true),
//     free_shipping_heading: String(
//       getPropValue(checkoutProps.free_shipping_heading, "Free Shipping.")
//     ),
//     free_shipping_text: String(
//       getPropValue(checkoutProps.free_shipping_text, "on orders $75+.")
//     ),
//     show_returns: getPropValue(checkoutProps.show_returns, true),
//     returns_heading: String(
//       getPropValue(checkoutProps.returns_heading, "30-Day Returns.")
//     ),
//     returns_text: String(
//       getPropValue(checkoutProps.returns_text, "View our full policy")
//     ),
//     returns_link_text: String(
//       getPropValue(checkoutProps.returns_link_text, "here")
//     ),
//     returns_link_url: String(getPropValue(checkoutProps.returns_link_url, "#")),
//     show_contact_us: getPropValue(checkoutProps.show_contact_us, true),
//     contact_us_text: String(
//       getPropValue(checkoutProps.contact_us_text, "Need help? Contact us")
//     ),
//     contact_us_link_text: String(
//       getPropValue(checkoutProps.contact_us_link_text, "here")
//     ),
//     contact_us_link_url: String(
//       getPropValue(checkoutProps.contact_us_link_url, "#")
//     ),
//   };

//   const {
//     isLoading,
//     isLoyaltyLoading,
//     cartData,
//     currencySymbol,
//     isCartUpdating,
//     isLoggedIn = false,
//     cartItems,
//     cartItemsWithActualIndex,
//     breakUpValues,
//     isAnonymous,
//     isValid,
//     isNotServicable,
//     isOutOfStock,
//     onUpdateCartItems,
//     isGstInput = true,
//     isPlacingForCustomer,
//     isRemoveModalOpen = false,
//     isPromoModalOpen = false,
//     customerCheckoutMode,
//     checkoutMode,
//     buybox = {},
//     availableFOCount,
//     applyRewardResponse,
//     onApplyLoyaltyPoints,
//     onGotoCheckout = () => { },
//     onRemoveIconClick = () => { },
//     onRemoveButtonClick = () => { },
//     onWishlistButtonClick = () => { },
//     onCloseRemoveModalClick = () => { },
//     onPriceDetailsClick = () => { },
//     updateCartCheckoutMode = () => { },
//     onOpenPromoModal = () => { },
//     onClosePromoModal = () => { },
//     getFulfillmentOptions = () => { },
//     fetchProductPrice = () => { },
//   } = useCart(fpi);

//   const cartDeliveryLocation = useCartDeliveryLocation({ fpi });
//   const cartShare = useCartShare({ fpi, cartData });
//   const cartComment = useCartComment({ fpi, cartData });
//   const cartGst = useCartGst({ fpi, cartData });
//   const { availableCouponList, ...restCouponProps } = useCartCoupon({
//     fpi,
//     cartData,
//   });
//   const [sizeModal, setSizeModal] = useState(null);
//   const [currentSizeModalSize, setCurrentSizeModalSize] = useState(null);
//   const [removeItemData, setRemoveItemData] = useState(null);
//   const [isLoyaltyChecked, setIsLoyaltyChecked] = useState(false);
//   const userDetails = useGlobalStore(fpi.getters.USER_DATA);

//   const navigate = useNavigate();

//   const redirectToLogin = () => {
//     navigate("/auth/login?redirectUrl=/cart/bag");
//   };

//   useEffect(() => {
//     if (!cartData?.id) return;

//     const savedLoyaltyChecked = localStorage.getItem(
//       `isLoyaltyChecked_${cartData.id}`
//     );

//     if (savedLoyaltyChecked === "true") {
//       setIsLoyaltyChecked(true);
//       onApplyLoyaltyPoints(true, false) // 👈 false = silent, no toast
//         .then((res) => {
//           if (res?.applyRewardPoints?.success) {
//             setApplyRewardResponse(res);
//           }
//         })
//         .catch((err) => {
//           console.error("Failed to apply reward points on mount:", err);
//           setIsLoyaltyChecked(false);
//           localStorage.removeItem(`isLoyaltyChecked_${cartData.id}`);
//         });
//     }
//   }, [cartData?.id]);

//   useEffect(() => {
//     if (cartData?.id) {
//       // Clear loyalty state from old carts
//       Object.keys(localStorage).forEach((key) => {
//         if (
//           key.startsWith("isLoyaltyChecked_") &&
//           key !== `isLoyaltyChecked_${cartData.id}`
//         ) {
//           localStorage.removeItem(key);
//         }
//       });
//     }
//   }, [cartData?.id]);

//   useEffect(() => { }, [cartData]);
//   const handleLoyaltyCheckboxChange = async (event) => {
//     const checked = event.target.checked;
//     setIsLoyaltyChecked(checked);
//     if (cartData?.id) {
//       localStorage.setItem(`isLoyaltyChecked_${cartData.id}`, checked);
//     }

//     try {
//       const response = await onApplyLoyaltyPoints(checked);
//     } catch (error) {
//       console.error("Failed to apply reward points:", error);
//       setIsLoyaltyChecked(false);
//     }
//   };

//   const cartItemsArray = Object.keys(cartItems || {});
//   const sizeModalItemValue = cartItems && sizeModal && cartItems[sizeModal];

//   const [firstWord, secondWord] = (cartData?.message || "").split(" ");

//   useEffect(() => {
//     fpi.custom.setValue("currentStep", null);
//   }, []);

//   useEffect(() => {
//     const isOtherCustomer = blocks?.some(
//       (block) => block?.type === "order_for_customer"
//     );
//     if (!isOtherCustomer && checkoutMode === "other") {
//       updateCartCheckoutMode("self");
//     }
//   }, [checkoutMode, blocks]);

//   const totalPrice = useMemo(
//     () => breakUpValues?.display?.find((val) => val.key === "total")?.value,
//     [breakUpValues]
//   );

//   const handleRemoveIconClick = (data) => {
//     setRemoveItemData(data);
//     onRemoveIconClick();
//   };
//   const isShareCart = useMemo(() => {
//     return !!blocks?.find((block) => block?.type === "share_cart");
//   }, [blocks]);

//   if (cartData?.items?.length === 0) {
//     return (
//       <EmptyState
//         Icon={
//           <div>
//             <EmptyCartIcon />
//           </div>
//         }
//         title={t("resource.section.cart.empty_state_title")}
//       />
//     );
//   }
//   return (
//     <div className={`${styles.cart} basePageContainer margin0auto`}>
//       <div className={styles.cartMainContainer}>
//         <div className={styles.cartWrapper}>
//           <div className={styles.cartItemDetailsContainer}>
//             {/* <DeliveryLocation
//               {...cartDeliveryLocation}
//               isGuestUser={!isLoggedIn}
//               user={userDetails}
//             /> */}
//             <div className={styles.cartTitleContainer}>
//               <div
//                 className={`${styles.bagDetailsContainer}`}
//                 style={{ display: "flex", gap: "5px" }}
//               >
//                 <span className="[font-family:'Helvetica-Bold',Helvetica] font-bold text-black text-[26px]">
//                   {"My Bag"}
//                   {/* {cartItemsArray?.length || 0} */}
//                 </span>

//                 <span className="[font-family:'Helvetica-Bold',Helvetica] font-bold text-black text-[26px]">
//                   {isLoading ? (
//                     <Skeleton height={17} width={60} />
//                   ) : (
//                     <>({cartItemsArray?.length || 0})</>
//                   )}
//                 </span>
//               </div>
//               {isShareCart && (
//                 <div className={styles.shareCartTablet}>
//                   <ShareCart {...cartShare} />
//                 </div>
//               )}
//             </div>
//             {isLoading ? (
//               Array(2)
//                 .fill()
//                 .map((_) => <ChipItemSkeleton />)
//             ) : (
//               <>
//                 {cartItemsArray?.length > 0 && (
//                   <>
//                     {firstWord === "Minimum" && secondWord === "order" && (
//                       <div className={styles.minCartContainer}>
//                         <div className={styles.minCartValidBox}>
//                           <span>
//                             {translateDynamicLabel(cartData?.message, t)}
//                           </span>
//                           <span
//                             className={styles.continueBtn}
//                             onClick={() => navigate("/")}
//                           >
//                             {t("resource.common.continue_shopping")}
//                           </span>
//                         </div>
//                       </div>
//                     )}
//                     {cartItemsArray?.map((singleItem, itemIndex) => {
//                       const singleItemDetails = cartItems[singleItem];
//                       // const productImage =
//                       //   singleItemDetails?.product?.images?.length > 0 &&
//                       //   singleItemDetails?.product?.images[0]?.url?.replace(
//                       //     "original",
//                       //     "resize-w:250"
//                       //   );

//                       const currentSize = singleItem?.split("_")[1];
//                       return (
//                         <ChipItem
//                           key={`${singleItemDetails?.key}_${singleItemDetails?.article?.store?.uid}_${singleItemDetails?.article?.item_index}`}
//                           isCartUpdating={isCartUpdating}
//                           isDeliveryPromise={true}
//                           isSoldBy={true}
//                           singleItemDetails={singleItemDetails}
//                           // productImage={productImage}
//                           imageWidth={250}
//                           globalConfig={globalConfig}
//                           onUpdateCartItems={onUpdateCartItems}
//                           currentSize={currentSize}
//                           itemIndex={itemIndex}
//                           sizeModalItemValue={sizeModalItemValue}
//                           currentSizeModalSize={currentSizeModalSize}
//                           setCurrentSizeModalSize={setCurrentSizeModalSize}
//                           setSizeModal={setSizeModal}
//                           sizeModal={sizeModal}
//                           singleItem={singleItem}
//                           cartItems={cartItems}
//                           buybox={buybox}
//                           availableFOCount={availableFOCount}
//                           cartItemsWithActualIndex={cartItemsWithActualIndex}
//                           onRemoveIconClick={handleRemoveIconClick}
//                           isPromoModalOpen={isPromoModalOpen}
//                           onOpenPromoModal={onOpenPromoModal}
//                           onClosePromoModal={onClosePromoModal}
//                           getFulfillmentOptions={getFulfillmentOptions}
//                           pincode={cartDeliveryLocation?.pincode}
//                           isCartValid={isValid}
//                           inValidCartMsg={cartData?.message}
//                           getDeliveryPromise={(promise) =>
//                             getFormattedPromise(promise?.iso)
//                           }
//                         />
//                       );
//                     })}
//                   </>
//                 )}
//               </>
//             )}
//           </div>

//           <div className={styles.cartItemPriceSummaryDetails}>
//             {blocks?.map((block, index) => {
//               const key = `${block.type}_${index}`;
//               switch (block.type) {
//                 case "coupon":
//                   return (
//                     // !!availableCouponList?.length && (
//                     <Coupon
//                       key={key}
//                       availableCouponList={availableCouponList}
//                       {...restCouponProps}
//                       currencySymbol={currencySymbol}
//                     />
//                     // )
//                   );

//                 // case "loyalty_points":
//                 //   return (
//                 //     <div className={styles.loyaltyWrapper}>
//                 //       <div className={styles.loyaltyCard}>
//                 //         <section className={styles.rewardsTitle}>
//                 //           LOYALTY BENEFITS
//                 //         </section>
//                 //         <div className={styles.rewardsContainer}>
//                 //           <RewardIcon className={styles.Icon} />
//                 //           <div>
//                 //             <div className={styles.loyaltyMainText}>
//                 //               {
//                 //                 cartData?.breakup_values?.loyalty_points
//                 //                   ?.earn_title
//                 //               }
//                 //             </div>
//                 //             <div className={styles.loyaltySubText}>
//                 //               You’ll earn{" "}
//                 //               {cartData?.breakup_values?.loyalty_points
//                 //                 ?.earn_points || 0}{" "}
//                 //               points from this order!
//                 //             </div>
//                 //           </div>
//                 //         </div>
//                 //       </div>

//                 //       <div className={styles.loyaltyCard}>
//                 //         <div className={styles.rewardsContainer}>
//                 //           <StarIcon className={styles.Icon} />
//                 //           <div>
//                 //             <div className={styles.loyaltyMainText}>
//                 //               You’ve{" "}
//                 //               {
//                 //                 cartData?.breakup_values?.loyalty_points
//                 //                   ?.total_points
//                 //               }{" "}
//                 //               points
//                 //             </div>
//                 //             <div className={styles.loyaltySubText}>
//                 //               Save additional ₹
//                 //               {cartData?.breakup_values?.loyalty_points?.amount}
//                 //             </div>
//                 //           </div>
//                 //         </div>

//                 //         <label className={styles.loyaltyPointsTitle}>
//                 //           <input
//                 //             type="checkbox"
//                 //             checked={isLoyaltyChecked}
//                 //             onChange={handleLoyaltyCheckboxChange}
//                 //             className={styles.loyaltyCheckbox}
//                 //             disabled={
//                 //               !isLoggedIn ||
//                 //               cartData?.breakup_values?.loyalty_points
//                 //                 ?.total_points <= 0
//                 //             }
//                 //           />
//                 //           Redeem all available points
//                 //         </label>
//                 //       </div>
//                 //       <div className={styles.loyaltyCard}>
//                 //         <div className={styles.rewardsContainer}>
//                 //           <RewardBagIcon className={styles.Icon} />
//                 //           <div>
//                 //             <div className={styles.loyaltyMainText}>
//                 //               {cartData?.breakup_values?.loyalty_points?.title}
//                 //             </div>
//                 //             <div className={styles.loyaltySubText}>
//                 //               You’ll redeem{" "}
//                 //               {cartData?.breakup_values?.loyalty_points?.points}{" "}
//                 //               points for this order and save ₹
//                 //               {cartData?.breakup_values?.loyalty_points?.amount}
//                 //             </div>
//                 //           </div>
//                 //         </div>
//                 //       </div>
//                 //     </div>
//                 //   );

//                 // case "comment":
//                 //   return <Comment key={key} {...cartComment} />;

//                 case "gst_card":
//                   return (
//                     <React.Fragment key={key}>
//                       {isLoading ? (
//                         <Skeleton
//                           className={styles.gstCardLoader}
//                           height="100%"
//                         />
//                       ) : (
//                         <>
//                           {isGstInput && (
//                             <GstCard
//                               {...cartGst}
//                               currencySymbol={currencySymbol}
//                               key={cartData}
//                             />
//                           )}
//                         </>
//                       )}
//                     </React.Fragment>
//                   );

//                 case "price_breakup":
//                   return (
//                     <PriceBreakup
//                       key={key}
//                       breakUpValues={breakUpValues?.display || []}
//                       cartItemCount={cartItemsArray?.length || 0}
//                       currencySymbol={currencySymbol}
//                       isInternationalTaxLabel={isInternational}
//                       isLoading={isLoading}
//                     />
//                   );
//                 case "order_for_customer":
//                   return (
//                     <React.Fragment key={key}>
//                       {isPlacingForCustomer && (
//                         <div
//                           className={styles.checkoutContainer}
//                           onClick={() => updateCartCheckoutMode()}
//                         >
//                           <RadioIcon
//                             checked={customerCheckoutMode === "other"}
//                           />
//                           <span>
//                             {" "}
//                             {t("resource.section.cart.order_on_behalf")}
//                           </span>
//                         </div>
//                       )}
//                     </React.Fragment>
//                   );
//                 case "checkout_buttons":
//                   return (
//                     <React.Fragment key={key}>
//                       {isLoading ? (
//                         <>
//                           <Skeleton
//                             height={48}
//                             className={styles.buttonLoader}
//                           />
//                           <Skeleton
//                             height={48}
//                             className={styles.buttonLoader}
//                           />
//                         </>
//                       ) : (
//                         <>
//                           {/* OR Divider */}
//                           {checkoutButtonSettings.show_or_divider && (
//                             <div className="flex items-center gap-3 md:gap-4 my-4 md:my-6 md:px-0 px-0 md:px-[10px]">
//                               <div className="flex-1 h-[1px] bg-[#D8D8D8]"></div>
//                               <span className="small-1 font-normal text-black">
//                                 OR
//                               </span>
//                               <div className="flex-1 h-[1px] bg-[#D8D8D8]"></div>
//                             </div>
//                           )}

//                           <button
//                             className={`${styles.priceSummaryLoginButton} body-1 !text-white !font-[400] !tracking-[1.25px] mb-2`}
//                             disabled={
//                               !isValid || isOutOfStock || isNotServicable
//                             }
//                             onClick={onGotoCheckout}
//                           >
//                             Proceed to checkout
//                           </button>

//                           {/* Shipping and Returns Info */}
//                           {(checkoutButtonSettings.show_free_shipping ||
//                             checkoutButtonSettings.show_returns) && (
//                               <div className="flex flex-row items-start gap-[20px] md:gap-[30px] mt-4 mb-4 px-[10px] md:px-0 justify-center">
//                                 {checkoutButtonSettings.show_free_shipping && (
//                                   <div className="flex items-start gap-2">
//                                     <SvgWrapper svgSrc="ship-icon" />
//                                     <div className="flex flex-col">
//                                       <span className="small-1 text-[#000001] !font-bold">
//                                         {
//                                           checkoutButtonSettings.free_shipping_heading
//                                         }
//                                       </span>
//                                       <span className="small-1 text-[#000001]">
//                                         {
//                                           checkoutButtonSettings.free_shipping_text
//                                         }
//                                       </span>
//                                     </div>
//                                   </div>
//                                 )}
//                                 {checkoutButtonSettings.show_returns && (
//                                   <div className="flex items-start gap-2">
//                                     <SvgWrapper svgSrc="return-icon" />
//                                     <div className="flex flex-col">
//                                       <span className="small-1 text-[#000001] !font-bold">
//                                         {checkoutButtonSettings.returns_heading}
//                                       </span>
//                                       <span className="small-1 text-[#000001]">
//                                         {checkoutButtonSettings.returns_text}{" "}
//                                         <a
//                                           href={
//                                             checkoutButtonSettings.returns_link_url
//                                           }
//                                           className="underline hover:no-underline"
//                                         >
//                                           {
//                                             checkoutButtonSettings.returns_link_text
//                                           }
//                                         </a>
//                                         .
//                                       </span>
//                                     </div>
//                                   </div>
//                                 )}
//                               </div>
//                             )}

//                           {/* Contact Us */}
//                           {checkoutButtonSettings.show_contact_us && (
//                             <div className="text-center mt-3 md:mt-[13px] px-2">
//                               <p className="small-1 text-[#212529]">
//                                 {checkoutButtonSettings.contact_us_text}{" "}
//                                 <a
//                                   href={
//                                     checkoutButtonSettings.contact_us_link_url
//                                   }
//                                   className="underline hover:no-underline"
//                                 >
//                                   {checkoutButtonSettings.contact_us_link_text}
//                                 </a>
//                                 .
//                               </p>
//                             </div>
//                           )}
//                         </>
//                       )}
//                     </React.Fragment>
//                   );

//                 // case "share_cart":
//                 //   return (
//                 //     <div key={key} className={styles.shareCartDesktop}>
//                 //       <ShareCart showCard={true} {...cartShare} />
//                 //     </div>
//                 //   );

//                 default:
//                   return <BlockRenderer key={key} block={block} />;
//               }
//             })}
//           </div>
//         </div>
//         <StickyFooter
//           isLoggedIn={isLoggedIn}
//           isValid={isValid}
//           isOutOfStock={isOutOfStock}
//           isNotServicable={isNotServicable}
//           isAnonymous={isAnonymous}
//           totalPrice={totalPrice}
//           currencySymbol={currencySymbol}
//           onLoginClick={redirectToLogin}
//           onCheckoutClick={onGotoCheckout}
//           onPriceDetailsClick={onPriceDetailsClick}
//         />
//         <RemoveCartItem
//           isOpen={isRemoveModalOpen}
//           cartItem={removeItemData?.item}
//           onRemoveButtonClick={() => onRemoveButtonClick(removeItemData)}
//           onWishlistButtonClick={() => onWishlistButtonClick(removeItemData)}
//           onCloseDialogClick={onCloseRemoveModalClick}
//         />
//       </div>
//     </div>
//   );
// }

// export const settings = {
//   label: "t:resource.sections.cart_landing.cart_landing",
//   props: [],
//   blocks: [
//     {
//       type: "coupon",
//       name: "t:resource.sections.cart_landing.coupon",
//       props: [],
//     },
//     {
//       type: "loyalty_points",
//       name: "t:resource.sections.cart_landing.loyalty_points",
//       props: [],
//     },
//     {
//       type: "comment",
//       name: "t:resource.sections.cart_landing.comment",
//       props: [],
//     },
//     {
//       type: "gst_card",
//       name: "t:resource.sections.cart_landing.gst_card",
//       props: [
//         {
//           type: "header",
//           value: "t:resource.sections.cart_landing.orders_india_only",
//         },
//       ],
//     },

//     {
//       type: "price_breakup",
//       name: "t:resource.sections.cart_landing.price_breakup",
//       props: [
//         {
//           type: "checkbox",
//           id: "show_or_divider",
//           default: true,
//           label: "Show OR Divider",
//           info: "Display OR divider line above checkout button",
//         },
//         {
//           type: "checkbox",
//           id: "show_free_shipping",
//           default: true,
//           label: "Show Free Shipping",
//           info: "Display free shipping information",
//         },
//         {
//           type: "text",
//           id: "free_shipping_heading",
//           default: "Free Shipping.",
//           label: "Free Shipping Heading",
//           info: "Heading text for free shipping section",
//         },
//         {
//           type: "text",
//           id: "free_shipping_text",
//           default: "on orders $75+.",
//           label: "Free Shipping Text",
//           info: "Description text for free shipping",
//         },
//         {
//           type: "checkbox",
//           id: "show_returns",
//           default: true,
//           label: "Show Returns",
//           info: "Display returns information",
//         },
//         {
//           type: "text",
//           id: "returns_heading",
//           default: "30-Day Returns.",
//           label: "Returns Heading",
//           info: "Heading text for returns section",
//         },
//         {
//           type: "text",
//           id: "returns_text",
//           default: "View our full policy",
//           label: "Returns Text",
//           info: "Description text for returns",
//         },
//         {
//           type: "text",
//           id: "returns_link_text",
//           default: "here",
//           label: "Returns Link Text",
//           info: "Link text for returns policy",
//         },
//         {
//           type: "url",
//           id: "returns_link_url",
//           default: "#",
//           label: "Returns Link URL",
//           info: "URL for returns policy page",
//         },
//         {
//           type: "checkbox",
//           id: "show_contact_us",
//           default: true,
//           label: "Show Contact Us",
//           info: "Display contact us information",
//         },
//         {
//           type: "text",
//           id: "contact_us_text",
//           default: "Need help? Contact us",
//           label: "Contact Us Text",
//           info: "Text for contact us section",
//         },
//         {
//           type: "text",
//           id: "contact_us_link_text",
//           default: "here",
//           label: "Contact Us Link Text",
//           info: "Link text for contact us",
//         },
//         {
//           type: "url",
//           id: "contact_us_link_url",
//           default: "#",
//           label: "Contact Us Link URL",
//           info: "URL for contact us page",
//         },
//       ],
//     },
//     // {
//     //   type: "order_for_customer",
//     //   name: "Behalf of customer",
//     //   props: [],
//     // },
//     {
//       type: "checkout_buttons",
//       name: "t:resource.sections.cart_landing.login_checkout_buttons",
//       props: [],
//     },
//     {
//       type: "share_cart",
//       name: "t:resource.sections.cart_landing.share_cart",
//       props: [],
//     },
//   ],
//   preset: {
//     blocks: [
//       {
//         name: "t:resource.sections.cart_landing.coupon",
//       },
//       {
//         name: "t:resource.sections.cart_landing.loyalty_points",
//       },
//       {
//         name: "t:resource.sections.cart_landing.comment",
//       },
//       {
//         name: "t:resource.sections.cart_landing.gst_card",
//       },
//       // {
//       //   name: "Behalf of customer",
//       // },
//       {
//         name: "t:resource.sections.cart_landing.price_breakup",
//       },
//       {
//         name: "t:resource.sections.cart_landing.login_checkout_buttons",
//       },
//       {
//         name: "t:resource.sections.cart_landing.share_cart",
//       },
//     ],
//   },
// };
// export default Component;
