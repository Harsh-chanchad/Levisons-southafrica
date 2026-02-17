import React, { useState, useMemo, useEffect } from "react";
import { useFPI, useGlobalTranslation, useNavigate } from "fdk-core/utils";
import { BlockRenderer } from "fdk-core/components";
import Coupon from "../page-layouts/cart/coupon/coupon";
import GstCard from "@gofynd/theme-template/page-layouts/cart/Components/gst-card/gst-card";
import ChipItem from "../components/cart/chip-item/chip-item";
import RemoveCartItem from "../page-layouts/cart/remove-cart-item/remove-cart-item";
import styles from "../styles/sections/cart-landing.less";
import EmptyState from "../components/empty-state/empty-state";
import useCart from "../page-layouts/cart/useCart";
import useCartDeliveryLocation from "../page-layouts/cart/useCartDeliveryLocation";
import useCartGst from "../page-layouts/cart/useCartGst";
import useCartCoupon from "../page-layouts/cart/useCartCoupon";
import { useThemeFeature, useDeliverPromise } from "../helper/hooks";
import {
  translateDynamicLabel,
  currencyFormat,
  numberWithCommas,
  formatLocale,
} from "../helper/utils";
import EmptyCartIcon from "../assets/images/empty-cart.svg";
import RadioIcon from "../assets/images/radio";
import { Skeleton } from "../components/core/skeletons";
import ChipItemSkeleton from "../components/cart/chip-item-skeleton/chip-item-skeleton";
import PriceBreakup from "../components/price-breakup/price-breakup";
import SvgWrapper from "../components/core/svgWrapper/SvgWrapper";
import { useGlobalStore } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import PayflexWidget from "../components/payflex-widget/payflex-widget";
import { FOLLOWED_PRODUCTS_IDS } from "../queries/wishlistQuery";

const getPropValue = (prop, defaultValue) => {
  if (prop === undefined || prop === null) return defaultValue;
  if (typeof prop === "object" && prop !== null && "value" in prop) {
    return prop.value ?? defaultValue;
  }
  return prop;
};

export function Component({ globalConfig = {}, blocks }) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const { isInternational } = useThemeFeature({ fpi });
  const { getFormattedPromise } = useDeliverPromise({ fpi });

  // Extract checkout_buttons props at component level
  const checkoutButtonsBlock = blocks?.find(
    (block) => block.type === "price_breakup",
  );
  const checkoutProps = checkoutButtonsBlock?.props || {};

  const checkoutButtonSettings = useMemo(
    () => ({
      show_or_divider: getPropValue(checkoutProps.show_or_divider, true),
      show_free_shipping: getPropValue(checkoutProps.show_free_shipping, true),
      free_shipping_heading: String(
        getPropValue(checkoutProps.free_shipping_heading, "Free Shipping."),
      ),
      free_shipping_text: String(
        getPropValue(checkoutProps.free_shipping_text, "on orders $75+."),
      ),
      show_returns: getPropValue(checkoutProps.show_returns, true),
      returns_heading: String(
        getPropValue(checkoutProps.returns_heading, "30-Day Returns."),
      ),
      returns_text: String(
        getPropValue(checkoutProps.returns_text, "View our full policy"),
      ),
      returns_link_text: String(
        getPropValue(checkoutProps.returns_link_text, "here"),
      ),
      returns_link_url: String(
        getPropValue(checkoutProps.returns_link_url, "/sections/returns"),
      ),
      show_contact_us: getPropValue(checkoutProps.show_contact_us, true),
      contact_us_text: String(
        getPropValue(checkoutProps.contact_us_text, "Need help? Contact us"),
      ),
      contact_us_link_text: String(
        getPropValue(checkoutProps.contact_us_link_text, "here"),
      ),
      contact_us_link_url: String(
        getPropValue(checkoutProps.contact_us_link_url, "/contact-us"),
      ),
    }),
    [checkoutProps],
  );

  const {
    isLoading,
    cartData,
    currencySymbol,
    isCartUpdating,
    isLoggedIn = false,
    cartItems,
    cartItemsWithActualIndex,
    breakUpValues,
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
    onApplyLoyaltyPoints,
    onGotoCheckout = () => { },
    onRemoveIconClick = () => { },
    onRemoveButtonClick = () => { },
    onWishlistButtonClick = () => { },
    onCloseRemoveModalClick = () => { },
    updateCartCheckoutMode = () => { },
    onOpenPromoModal = () => { },
    onClosePromoModal = () => { },
    getFulfillmentOptions = () => { },
  } = useCart(fpi);

  const [followedIdList, setFollowedIdList] = useState([]);

  const cartDeliveryLocation = useCartDeliveryLocation({ fpi });
  const cartGst = useCartGst({ fpi, cartData });
  const { availableCouponList, ...restCouponProps } = useCartCoupon({
    fpi,
    cartData,
  });
  const [sizeModal, setSizeModal] = useState(null);
  const [currentSizeModalSize, setCurrentSizeModalSize] = useState(null);
  const [removeItemData, setRemoveItemData] = useState(null);

  const navigate = useNavigate();
  useEffect(() => {
    if (!isLoggedIn) {
      setFollowedIdList([]);
      return;
    }

    fpi
      .executeGQL(
        FOLLOWED_PRODUCTS_IDS,
        { collectionType: "products", pageSize: 500 },
        { skipStoreUpdate: true },
      )
      .then((res) => {
        const ids =
          res?.data?.followedListing?.items?.map((item) => item?.uid) || [];
        setFollowedIdList(ids);
      })
      .catch(() => { });
  }, [isLoggedIn, fpi]);

  useEffect(() => {
    if (!cartData?.id) return;

    const savedLoyaltyChecked = localStorage.getItem(
      `isLoyaltyChecked_${cartData.id}`,
    );

    if (savedLoyaltyChecked === "true") {
      onApplyLoyaltyPoints(true, false) // 👈 false = silent, no toast
        .then((res) => {
          if (res?.applyRewardPoints?.success) {
            setApplyRewardResponse(res);
          }
        })
        .catch((err) => {
          console.error("Failed to apply reward points on mount:", err);
          localStorage.removeItem(`isLoyaltyChecked_${cartData.id}`);
        });
    }
  }, [cartData?.id, onApplyLoyaltyPoints]);

  useEffect(() => {
    if (!cartData?.id) return;
    // Clear loyalty state from old carts
    Object.keys(localStorage).forEach((key) => {
      if (
        key.startsWith("isLoyaltyChecked_") &&
        key !== `isLoyaltyChecked_${cartData.id}`
      ) {
        localStorage.removeItem(key);
      }
    });
  }, [cartData?.id]);


  const cartItemsArray = Object.keys(cartItems || {});
  const sizeModalItemValue = cartItems && sizeModal && cartItems[sizeModal];

  const [firstWord, secondWord] = (cartData?.message || "").split(" ");

  useEffect(() => {
    fpi.custom.setValue("currentStep", null);
  }, [fpi]);

  useEffect(() => {
    const isOtherCustomer = blocks?.some(
      (block) => block?.type === "order_for_customer",
    );
    if (!isOtherCustomer && checkoutMode === "other") {
      updateCartCheckoutMode("self");
    }
  }, [checkoutMode, blocks, updateCartCheckoutMode]);


  const handleRemoveIconClick = (data) => {
    setRemoveItemData(data);
    onRemoveIconClick();
  };

  const subTotalValue = useMemo(() => {
    const subtotalItem = breakUpValues?.display?.find(
      (val) => val.key === "subtotal",
    );
    if (!subtotalItem) return "";

    return currencyFormat(
      numberWithCommas(subtotalItem.value),
      subtotalItem.currency_symbol || currencySymbol,
      formatLocale(locale, countryCode, true),
    );
  }, [breakUpValues, currencySymbol, locale, countryCode]);

  const cartTotalQuantity = useMemo(
    () =>
      cartData?.items?.reduce(
        (total, item) => total + (item?.quantity || 0),
        0,
      ) || 0,
    [cartData?.items],
  );
  const totalAmount =
    breakUpValues?.display?.find(
      (item) => item?.key === "total" || item?.name === "total",
    )?.value || 0;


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
            <div className={styles.cartTitleContainer}>
              {isLoading ? (
                <div className={styles.cartHeaderSkeleton}>
                  <Skeleton
                    height={28}
                    width={280}
                    className="customCartSkeleton"
                  />
                </div>
              ) : (
                <div className={styles.bagDetailsContainer}>
                  <span className={styles.bagHeaderText}>{"My Bag"}</span>
                  <span className={styles.bagHeaderText}>
                    <>({cartTotalQuantity})</>
                  </span>
                  <span className={styles.bagSubtotalText}>
                    {": "}
                    {subTotalValue}
                  </span>
                </div>
              )}
            </div>
            {isLoading ? (
              Array(2)
                .fill()
                .map((_, index) => <ChipItemSkeleton key={index} />)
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

                      const currentSize = singleItem?.split("_")[1];
                      const isLastItem =
                        itemIndex === cartItemsArray.length - 1;

                      return (
                        <div
                          key={`${singleItemDetails?.key || singleItem}_${singleItemDetails?.article?.store?.uid || "na"}_${singleItemDetails?.article?.item_index || itemIndex}`}
                          className={`${styles.cartItemRow} ${isLastItem ? styles.cartItemRowLast : ""}`}
                        >
                          <ChipItem
                            isCartUpdating={isCartUpdating}
                            isSoldBy={true}
                            singleItemDetails={singleItemDetails}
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
                            hasQuantityDropdown={true}
                            followedIdList={followedIdList}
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
                    <Coupon
                      key={key}
                      availableCouponList={availableCouponList}
                      {...restCouponProps}
                      currencySymbol={currencySymbol}
                    />
                  );

                case "price_breakup":
                  return (
                    <PriceBreakup
                      key={key}
                      breakUpValues={breakUpValues?.display || []}
                      cartItemCount={cartItemsArray?.length || 0}
                      currencySymbol={currencySymbol}
                      isInternationalTaxLabel={isInternational}
                      isLoading={isLoading}
                      breakUpRawValues={breakUpValues?.raw}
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
                          {/* Payflex BNPL Display */}
                          <div className={styles?.payflexSection}>
                            {totalAmount ? (
                              <PayflexWidget
                                amount={totalAmount}
                                enabled={true}
                                merchantName="for-shoppers"
                                payType="both"
                                currencySymbol={currencySymbol}
                              />
                            ) : null}
                          </div>
                          <button
                            type="button"
                            className={`${styles.priceSummaryLoginButton} ${styles.checkoutPrimaryButton}`}
                            disabled={
                              !isValid || isOutOfStock || isNotServicable
                            }
                            onClick={onGotoCheckout}
                          >
                            Proceed to checkout
                          </button>

                          {(checkoutButtonSettings.show_free_shipping ||
                            checkoutButtonSettings.show_returns) && (
                              <div className={styles.checkoutInfoContainer}>
                                {checkoutButtonSettings.show_free_shipping && (
                                  <div className={styles.checkoutInfoItem}>
                                    <SvgWrapper svgSrc="ship-icon" />
                                    <div className={styles.checkoutInfoTextGroup}>
                                      <span
                                        className={styles.checkoutInfoHeading}
                                      >
                                        {
                                          checkoutButtonSettings.free_shipping_heading
                                        }
                                      </span>
                                      <span className={styles.checkoutInfoText}>
                                        {
                                          checkoutButtonSettings.free_shipping_text
                                        }
                                      </span>
                                    </div>
                                  </div>
                                )}
                                {checkoutButtonSettings.show_returns && (
                                  <div className={styles.checkoutInfoItem}>
                                    <SvgWrapper svgSrc="return-icon" />
                                    <div className={styles.checkoutInfoTextGroup}>
                                      <span
                                        className={styles.checkoutInfoHeading}
                                      >
                                        {checkoutButtonSettings.returns_heading}
                                      </span>
                                      <span className={styles.checkoutInfoText}>
                                        {checkoutButtonSettings.returns_text}{" "}
                                        <FDKLink
                                          to={
                                            checkoutButtonSettings.returns_link_url ||
                                            "/sections/returns"
                                          }
                                          className={styles.linkUnderline}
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

                          {checkoutButtonSettings.show_contact_us && (
                            <div className={styles.contactUsContainer}>
                              <p className={styles.contactUsText}>
                                {checkoutButtonSettings.contact_us_text}{" "}
                                <FDKLink
                                  to={
                                    checkoutButtonSettings.contact_us_link_url ||
                                    "/contact-us"
                                  }
                                  className={styles.linkUnderline}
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
                default:
                  return <BlockRenderer key={key} block={block} />;
              }
            })}
          </div>
        </div>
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