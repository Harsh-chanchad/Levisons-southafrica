import React, { useMemo } from "react";
import styles from "./add-to-cart.less";
import ImageGallery from "../image-gallery/image-gallery";
import ProductVariants from "../product-variants/product-variants";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import FyButton from "../../../../components/core/fy-button/fy-button";
import DeliveryInfo from "../delivery-info/delivery-info";
import QuantityControl from "../../../../components/quantity-control/quantity-control";
import FyDropdown from "../../../../components/core/fy-dropdown/fy-dropdown-lib";
import CrossIcon from "../../../../assets/images/cross.svg";
import {
  currencyFormat,
  isEmptyOrNull,
  formatLocale,
} from "../../../../helper/utils";
import RadioIcon from "../../../../assets/images/radio";
import TruckIcon from "../../../../assets/images/truck-icon.svg";
import CartIcon from "../../../../assets/images/cart.svg";
import BuyNowIcon from "../../../../assets/images/buy-now.svg";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";

const AddToCart = ({
  productData = {},
  globalConfig = {},
  pageConfig = {},
  slug = "",
  selectedSize = "",
  deliverInfoProps = {},
  sizeError = false,
  handleSlugChange = (updatedSlug) => { },
  onSizeSelection = () => { },
  handleShowSizeGuide = () => { },
  addProductForCheckout = () => { },
  handleViewMore = () => { },
  handleClose = () => { },
  selectedItemDetails = {},
  isCartUpdating = false,
  cartUpdateHandler = () => { },
  minCartQuantity,
  maxCartQuantity,
  incrementDecrementUnit,
  fulfillmentOptions = [],
  currentFO = {},
  setCurrentFO = () => { },
  availableFOCount,
  getDeliveryPromise,
}) => {
  const fpi = useFPI();
  const { language, countryCode } =
    useGlobalStore(fpi.getters.i18N_DETAILS) || {};
  const locale = language?.locale ? language?.locale : "en";
  const { t } = useGlobalTranslation("translation");
  const { product = {}, productPrice = {} } = productData;

  const { button_options, disable_cart, show_price, show_quantity_control } =
    globalConfig;

  const { media, name, short_description, variants, sizes, brand } = product;

  const isMto = product?.custom_order?.is_custom_order || false;
  const { price_per_piece } = productPrice;

  const isSizeSelectionBlock = pageConfig?.size_selection_style === "block";
  const isSingleSize = sizes?.sizes?.length === 1;
  const isSizeCollapsed = pageConfig?.hide_single_size && isSingleSize;
  const preSelectFirstOfMany = pageConfig?.preselect_size;

  const images = [
    {
      alt: "image",
      type: "image",
      url: "https://hdn-1.fynd.com/company/884/applications/000000000000000000000001/theme/pictures/free/original/theme-image-1623307821127.png",
    },
  ];

  const getProductPrice = (key) => {
    const priceDataDefault = sizes?.price;
    if (selectedSize && !isEmptyOrNull(productPrice?.price)) {
      if (productPrice?.set) {
        return (
          currencyFormat(
            price_per_piece[key],
            productPrice?.price?.currency_symbol || "",
            formatLocale(locale, countryCode, true)
          ) || ""
        );
      }
      const price = productPrice?.price || "";
      return (
        currencyFormat(
          price?.[key],
          price?.currency_symbol,
          formatLocale(locale, countryCode, true)
        ) || ""
      );
    }
    if (selectedSize && priceDataDefault) {
      return (
        currencyFormat(
          priceDataDefault?.[key]?.min,
          priceDataDefault?.[key]?.currency_symbol,
          formatLocale(locale, countryCode, true)
        ) || ""
      );
    }
    if (priceDataDefault) {
      return priceDataDefault?.[key]?.min !== priceDataDefault?.[key]?.max
        ? `${priceDataDefault?.[key]?.currency_symbol || ""} ${currencyFormat(priceDataDefault?.[key]?.min) || ""
        } - ${currencyFormat(priceDataDefault?.[key]?.max) || ""}`
        : currencyFormat(
          priceDataDefault?.[key]?.max,
          priceDataDefault?.[key]?.currency_symbol,
          formatLocale(locale, countryCode, true)
        ) || "";
    }
  };

  const isSizeGuideAvailable = () => {
    const sizeChartHeader = sizes?.size_chart?.headers || {};
    return Object.keys(sizeChartHeader).length > 0 || sizes?.size_chart?.image;
  };

  // useEffect(() => {
  //   if (isSizeCollapsed || (preSelectFirstOfMany && sizes !== undefined)) {
  //     onSizeSelection(sizes?.sizes?.[0]?.value);
  //   }
  // }, [isSizeCollapsed, preSelectFirstOfMany, sizes?.sizes]);

  const disabledSizeOptions = useMemo(() => {
    return sizes?.sizes
      ?.filter((size) => size?.quantity === 0 && !isMto)
      ?.map((size) => size?.value);
  }, [sizes?.sizes]);

  const handleCloseClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    handleClose();
  };

  const handleShowSizeGuideClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    handleShowSizeGuide();
  };

  const handleSizeSelection = (e, sizeValue) => {
    e?.preventDefault();
    e?.stopPropagation();
    onSizeSelection(sizeValue);
  };

  const handleSizeSelectionChange = (sizeValue) => {
    onSizeSelection(sizeValue);
  };

  const handleAddProductForCheckout = (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    addProductForCheckout(event, selectedSize, false);
  };

  const handleModalClick = (e) => {
    e?.stopPropagation();
  };

  return (
    <div
      className={styles.productDescContainer}
      onClick={handleModalClick}
      onMouseDown={handleModalClick}
      onMouseUp={handleModalClick}
    >

      <div
        className={styles.right}
        onClick={handleModalClick}
        onMouseDown={handleModalClick}
      >
        <div
          className={styles.productInfo}
          onClick={handleModalClick}
          onMouseDown={handleModalClick}
        >
          <div
            className={styles.product}
            onClick={handleModalClick}
            onMouseDown={handleModalClick}
          >
            <div
              className={styles.crossIconContainer}
              onClick={handleCloseClick}
              onMouseDown={handleModalClick}
            >
              <CrossIcon className={styles.crossIcon} />
            </div>


            {/* ---------- Product Variants ----------  */}
            {/* {slug && variants?.length > 0 && (
              <ProductVariants
                product={product}
                variants={variants}
                currentSlug={slug}
                globalConfig={globalConfig}
                preventRedirect
                setSlug={handleSlugChange}
              />
            )} */}
            {/* ---------- Size Container ---------- */}
            <div
              className={styles.sizeSelection}
              onClick={handleModalClick}
              onMouseDown={handleModalClick}
            >
              <div
                className={styles.sizeHeaderContainer}
                onClick={handleModalClick}
                onMouseDown={handleModalClick}
              >
                <p className={`${styles.sizeSelection__label}`}>
                  <span>
                    {t("resource.product.style")}:{" "}
                    {Boolean(selectedSize) &&
                      `${t("resource.common.size")} (${selectedSize})`}
                  </span>
                </p>
                {pageConfig?.show_size_guide &&
                  // isSizeGuideAvailable() &&
                  sizes?.sellable && (
                    <FyButton
                      variant="text"
                      onClick={handleShowSizeGuideClick}
                      className={styles["product__size--guide"]}
                      endIcon={
                        <SvgWrapper
                          svgSrc="scale"
                          className={styles.scaleIcon}
                        />
                      }
                    >
                      {t("resource.common.size_guide")}
                    </FyButton>
                  )}
              </div>

              <div
                className={styles.sizeSelection__wrapper}
                onClick={handleModalClick}
                onMouseDown={handleModalClick}
              >
                {sizes?.sizes?.map((size) => (
                  <button
                    type="button"
                    key={`${size?.display}`}
                    className={`${styles.b2} ${styles.sizeSelection__block} ${size.quantity === 0 &&
                      !isMto &&
                      styles["sizeSelection__block--disable"]
                      } ${(size?.quantity !== 0 || isMto) &&
                      styles["sizeSelection__block--selectable"]
                      } ${selectedSize === size?.value &&
                      styles["sizeSelection__block--selected"]
                      } `}
                    title={size?.value}
                    onClick={(e) => handleSizeSelection(e, size?.value)}
                    onMouseDown={handleModalClick}
                  >
                    {size?.display}
                    {size?.quantity === 0 && !isMto && (
                      <svg>
                        <line x1="0" y1="100%" x2="100%" y2="0" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {sizeError && (
              <div
                className={styles.sizeError}
                onClick={handleModalClick}
                onMouseDown={handleModalClick}
              >
                {t("resource.product.please_select_size")}
              </div>
            )}
            {/* {sizes?.sellable && selectedSize && (
              <DeliveryInfo {...deliverInfoProps} />
            )} */}

            {/* {selectedSize &&
              !!fulfillmentOptions.length &&
              availableFOCount > 1 && (
                <div className={styles.fulfillmentWrapper}>
                  <div className={styles.foList}>
                    {fulfillmentOptions.map((foItem, index) => (
                      <FullfillmentOption
                        key={index}
                        foItem={foItem}
                        fulfillmentOptions={fulfillmentOptions}
                        currentFO={currentFO}
                        setCurrentFO={setCurrentFO}
                        getDeliveryPromise={getDeliveryPromise}
                      />
                    ))}
                  </div>
                </div>
              )} */}

            {/* <div className={styles.viewMore}>
              <span onClick={handleViewMore}>
                {t("resource.product.view_full_details")}
              </span>
            </div> */}
          </div>
          {/* ---------- Buy Now and Add To Cart ---------- */}
          <div
            className={styles.actionButtons}
            onClick={handleModalClick}
            onMouseDown={handleModalClick}
          >
            {!disable_cart && sizes?.sellable && (
              <>
                {button_options?.includes("addtocart") && (
                  <>
                    {selectedItemDetails?.quantity && show_quantity_control ? (
                      <div onClick={handleModalClick} onMouseDown={handleModalClick}>
                        <QuantityControl
                          isCartUpdating={isCartUpdating}
                          count={selectedItemDetails?.quantity || 0}
                          onDecrementClick={(e) => {
                            e?.preventDefault();
                            e?.stopPropagation();
                            cartUpdateHandler(
                              e,
                              -incrementDecrementUnit,
                              "update_item"
                            );
                          }}
                          onIncrementClick={(e) => {
                            e?.preventDefault();
                            e?.stopPropagation();
                            cartUpdateHandler(
                              e,
                              incrementDecrementUnit,
                              "update_item"
                            );
                          }}
                          onQtyChange={(e, currentNum) => {
                            e?.preventDefault();
                            e?.stopPropagation();
                            cartUpdateHandler(e, currentNum, "edit_item");
                          }}
                          maxCartQuantity={
                            selectedItemDetails?.article?.quantity ??
                            maxCartQuantity
                          }
                          minCartQuantity={minCartQuantity}
                          containerClassName={styles.qtyContainer}
                          inputClassName={styles.inputContainer}
                        />
                      </div>
                    ) : (
                      <button
                        // variant="outlined"
                        // size="medium"
                        onClick={handleAddProductForCheckout}
                        // startIcon={<CartIcon className={styles.cartIcon} />}
                        className={styles.addToCartButton}
                      >
                        {t("resource.cart.add_to_cart_caps")}
                      </button>
                    )}
                  </>
                )}
                {/* {button_options?.includes("buynow") && (
                  <FyButton
                    className={styles.buyNow}
                    variant="contained"
                    size="medium"
                    onClick={(event) =>
                      addProductForCheckout(event, selectedSize, true)
                    }
                    startIcon={<BuyNowIcon className={styles.cartIcon} />}
                  >
                    {t("resource.common.buy_now_caps")}
                  </FyButton>
                )} */}
              </>
            )}
            {!sizes?.sellable && (
              <button
                disabled
                className={styles.notAvailableButton}
              >
                {t("resource.common.product_not_available")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


export default AddToCart;
