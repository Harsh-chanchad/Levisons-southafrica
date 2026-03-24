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
  handleSlugChange = (updatedSlug) => {},
  onSizeSelection = () => {},
  handleShowSizeGuide = () => {},
  addProductForCheckout = () => {},
  handleViewMore = () => {},
  handleClose = () => {},
  selectedItemDetails = {},
  isCartUpdating = false,
  cartUpdateHandler = () => {},
  minCartQuantity,
  maxCartQuantity,
  incrementDecrementUnit,
  fulfillmentOptions = [],
  currentFO = {},
  setCurrentFO = () => {},
  availableFOCount,
  getDeliveryPromise,
  isAddingToCart = false,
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

  const displaySizes = useMemo(() => {
    const list = sizes?.sizes ?? [];
    if (list.length === 0) return list;
    const numFromStr = (str) => {
      const match = String(str || "")
        .trim()
        .match(/\d+(\.\d+)?/);
      return match ? parseFloat(match[0]) : NaN;
    };
    const withNum = list.map((s) => {
      const raw = s?.display ?? s?.value ?? "";
      return { size: s, num: numFromStr(raw) };
    });
    const allContainNumber = withNum.every(({ num }) => !Number.isNaN(num));
    if (!allContainNumber) return list;
    return [...withNum].sort((a, b) => a.num - b.num).map(({ size }) => size);
  }, [sizes?.sizes]);

  const isSingleSize = displaySizes.length === 1;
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
            formatLocale(locale, countryCode, true),
          ) || ""
        );
      }
      const price = productPrice?.price || "";
      return (
        currencyFormat(
          price?.[key],
          price?.currency_symbol,
          formatLocale(locale, countryCode, true),
        ) || ""
      );
    }
    if (selectedSize && priceDataDefault) {
      return (
        currencyFormat(
          priceDataDefault?.[key]?.min,
          priceDataDefault?.[key]?.currency_symbol,
          formatLocale(locale, countryCode, true),
        ) || ""
      );
    }
    if (priceDataDefault) {
      return priceDataDefault?.[key]?.min !== priceDataDefault?.[key]?.max
        ? `${priceDataDefault?.[key]?.currency_symbol || ""} ${
            currencyFormat(priceDataDefault?.[key]?.min) || ""
          } - ${currencyFormat(priceDataDefault?.[key]?.max) || ""}`
        : currencyFormat(
            priceDataDefault?.[key]?.max,
            priceDataDefault?.[key]?.currency_symbol,
            formatLocale(locale, countryCode, true),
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
                    {/* {t("resource.product.style")}:{" "} */}
                    Size : {selectedSize}
                  </span>
                </p>
                {pageConfig?.show_size_guide && sizes?.sellable && (
                  <FyButton
                    variant="text"
                    onClick={handleShowSizeGuideClick}
                    className={styles["product__size--guide"]}
                    endIcon={
                      <SvgWrapper svgSrc="scale" className={styles.scaleIcon} />
                    }
                  >
                    {t("resource.common.size_guide")}
                  </FyButton>
                )}
              </div>

              {!isSingleSize && (
                <div
                  className={styles.sizeSelection__wrapper}
                  onClick={handleModalClick}
                  onMouseDown={handleModalClick}
                >
                  {displaySizes.map((size) => (
                    <button
                      type="button"
                      key={`${size?.display}`}
                      className={`${styles.b2} ${styles.sizeSelection__block} ${
                        size.quantity === 0 &&
                        !isMto &&
                        styles["sizeSelection__block--disable"]
                      } ${
                        (size?.quantity !== 0 || isMto) &&
                        styles["sizeSelection__block--selectable"]
                      } ${
                        selectedSize === size?.value &&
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
              )}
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
          </div>

          <div
            className={styles.actionButtons}
            onClick={handleModalClick}
            onMouseDown={handleModalClick}
          >
            {!disable_cart && sizes?.sellable && (
              <>
                {button_options?.includes("addtocart") && (
                  <button
                    onClick={handleAddProductForCheckout}
                    className={`${styles.addToCartButton} flex items-center justify-center gap-2 bg-[#222222] text-white`}
                    disabled={isAddingToCart}
                  >
                    {isAddingToCart ? "Adding..." : "Add to Cart"}
                  </button>
                )}
              </>
            )}

            {!sizes?.sellable && (
              <button disabled className={styles.notAvailableButton}>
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
