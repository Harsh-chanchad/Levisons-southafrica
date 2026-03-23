/**
 * ProductCard Component
 *
 * This React component renders a product card with various customizable options such as displaying brand, price, sale badges, wishlist icons, and more. It supports responsive design with different layouts for mobile, tablet, and desktop views.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.product - The product data to be displayed.
 * @param {Array} [props.customClass=[]] - Custom CSS classes to apply to the card.
 * @param {string} [props.listingPrice="range"] - Determines the price display format ("min", "max", or "range").
 * @param {boolean} [props.isHdimgUsed=false] - Flag to determine if high-definition images should be used.
 * @param {number} [props.aspectRatio=0.8] - Aspect ratio for the product image.
 * @param {boolean} [props.isBrand=true] - Flag to display the brand name.
 * @param {boolean} [props.isPrice=true] - Flag to display the price.
 * @param {boolean} [props.isSaleBadge=true] - Flag to display a sale badge if applicable.
 * @param {boolean} [props.isWishlistIcon=true] - Flag to display a wishlist icon.
 * @param {boolean} [props.isImageFill=false] - Flag to determine if the image should fill its container.
 * @param {boolean} [props.showImageOnHover=false] - Flag to show a different image on hover.
 * @param {string} [props.imageBackgroundColor=""] - Background color for the image.
 * @param {string} [props.imagePlaceholder=""] - Placeholder image URL.
 * @param {Object} [props.columnCount={ desktop: 4, tablet: 3, mobile: 1 }] - Number of columns for different viewports.
 * @param {Function} [props.WishlistIconComponent] - Custom component for the wishlist icon. Receives { isFollowed }. Default shows filled icon when wishlisted, outline when not.
 * @param {boolean} [props.isRemoveIcon=false] - Flag to display a remove icon.
 * @param {Function} [props.RemoveIconComponent=() => <SvgWrapper svgSrc="item-close" />] - Custom component for the remove icon.
 * @param {Array} [props.followedIdList=[]] - List of followed product IDs.
 * @param {Function} [props.onWishlistClick=() => {}] - Callback function for wishlist icon click.
 * @param {Function} [props.handleAddToCart=() => {}] - Callback function for add to cart action.
 * @param {Function} [props.onRemoveClick=() => {}] - Callback function for remove icon click.
 * @param {boolean} [props.centerAlign=false] - Flag to center align text.
 * @param {boolean} [props.showAddToCart=false] - Flag to display the add to cart button.
 * @param {Function} [props.onClick=() => {}] - Callback function for card click.
 * @param {boolean} [props.showBadge=true] - Flag to display product badges.
 * @param {boolean} [props.showColorVariants=false] - Flag to display color variant dots.
 * @param {boolean} [props.isSlider=false] - Flag to indicate if card is used in a slider.
 *
 * @returns {JSX.Element} The rendered product card component.
 *
 * Note: Color variants are now clickable and will change the product image using optimized state management.
 */

import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import {
  currencyFormat,
  formatLocale,
  lockBodyScroll,
  parseColorHexMapping,
  getHexForColor
} from "../../helper/utils";
import { DEFAULT_COLOR_HEX_MAP } from "../../helper/constant";
import { useMobile } from "../../helper/hooks/useMobile";
import FyImage from "../core/fy-image/fy-image";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import styles from "./product-card.less";
import FyButton from "../core/fy-button/fy-button";
import {
  useGlobalStore,
  useFPI,
  useGlobalTranslation,
  useNavigate,
} from "fdk-core/utils";
import { useThemeConfig } from "../../helper/hooks";
import ForcedLtr from "../forced-ltr/forced-ltr";
import Slider from "react-slick";
import useLocaleDirection from "../../helper/hooks/useLocaleDirection";
import Modal from "../core/modal/modal";
import { addToCart } from "../../helper/copilot-utils";
import { useSnackbar, useViewport } from "../../helper/hooks/hooks";
import AddToCart from "../../page-layouts/plp/Components/add-to-cart/add-to-cart";
import useAddToCartModal from "../../page-layouts/plp/useAddToCartModal";
import CartIcon from "../../assets/images/cart-dark.svg";
import WhiteCartIcon from "../../assets/images/cart.svg";
import WishlistIcon from "../../assets/images/wishlist";
import { FDKLink } from "fdk-core/components";
import OutsideClickHandler from "react-outside-click-handler";
import {
  GET_PRODUCT_DETAILS,
  PRODUCT_SIZE_PRICE,
} from "../../queries/pdpQuery";
import { isProductQuantityLimitReached as isProductQuantityLimitReachedHelper } from "../../helper/cartHelpers";

const ProductCard = ({
  product,
  customClass = [],
  listingPrice = "range",
  imgSrcSet = [
    { breakpoint: { min: 1024 }, width: 600 },
    { breakpoint: { min: 768 }, width: 300 },
    { breakpoint: { min: 481 }, width: 300 },
    { breakpoint: { max: 390 }, width: 300 },
    { breakpoint: { max: 480 }, width: 300 },
  ],
  aspectRatio = 0.8,
  isBrand = true,
  isPrice = true,
  isSaleBadge = true,
  isWishlistIcon = false,
  isImageFill = false,
  mobileAspectRatio = 0.8,
  showImageOnHover = false,
  customImageContainerClass = "",
  imageBackgroundColor = "",
  customeProductDescContainerClass = "",
  imagePlaceholder = "",
  columnCount = { desktop: 3, tablet: 3, mobile: 2 },
  WishlistIconComponent = ({ isFollowed }) =>
    isFollowed ? (
      <SvgWrapper svgSrc="favorite-added" />
    ) : (
      <SvgWrapper svgSrc="favorite" />
    ),
  isRemoveIcon = false,
  RemoveIconComponent = () => (
    <SvgWrapper svgSrc="item-close" className={styles.removeIcon} />
  ),
  actionButtonText,
  followedIdList = [],
  onWishlistClick = () => {},
  handleAddToCart = () => {},
  onRemoveClick = () => {},
  centerAlign = false,
  showAddToCart = false,
  showBadge = true,
  showColorVariants = false,
  isSlider = false,
  onClick = () => {},
  isAutoplay = true,
  isAutoplaySlider = true,
  handleDesktopModal,
}) => {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const i18nDetails = useGlobalStore(fpi?.getters?.i18N_DETAILS) || {};
  const locale = i18nDetails?.language?.locale || "en";
  const countryCode = i18nDetails?.countryCode || "ZA";
  const isMobile = useMobile();
  const locationDetails = useGlobalStore(fpi?.getters?.LOCATION_DETAILS);
  const pincodeDetails = useGlobalStore(fpi?.getters?.PINCODE_DETAILS);
  const pincode =
    pincodeDetails?.localityValue ??
    locationDetails?.pincode ??
    locationDetails?.sector ??
    "";
  const defaultSize = (() => {
    const fromNested = product?.sizes?.sizes?.[0];
    const fromDirect = product?.sizes?.[0];
    if (fromNested && typeof fromNested === "object" && "value" in fromNested)
      return fromNested.value ?? fromNested.display ?? "";
    if (fromDirect !== undefined && fromDirect !== null)
      return typeof fromDirect === "string"
        ? fromDirect
        : (fromDirect?.value ?? fromDirect?.display ?? "");
    return "";
  })();

  const [isImageHover, setIsImageHover] = useState(false);
  const [isHoverOnProductCard, setIsHoverOnProductCard] = useState(false);
  const mediaSliderRef = useRef(null);
  const { isRTL } = useLocaleDirection();
  const [currentMediaSlide, setCurrentMediaSlide] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const isTablet = useViewport(0, 768);
  const { globalConfig } = useThemeConfig({ fpi });
  const cartData = useGlobalStore(fpi?.getters?.CART);
  const colorHexMap = useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.colorHexMap || DEFAULT_COLOR_HEX_MAP;

  useEffect(() => {
    if (globalConfig?.color_hex_mapping) {
      const existing = fpi.store.getState()?.custom?.colorHexMap;
      if (!existing) {
        fpi.custom.setValue("colorHexMap", parseColorHexMapping(globalConfig.color_hex_mapping));
      }
    }
  }, [globalConfig?.color_hex_mapping]);
 

  const addToCartConfigs = {
    mandatory_pincode: false,
    hide_single_size: false,
    preselect_size: false,
  };

  const addToCartModalProps = useAddToCartModal({
    fpi,
    pageConfig: addToCartConfigs,
  });
  const {
    handleAddToCart: handleAddToCartModal,
    isOpen: isAddToCartOpen,
    showSizeGuide,
    handleCloseSizeGuide,
    addSingleSizeProductToCart,
    isAddingToCart,
    ...restAddToModalProps
  } = addToCartModalProps;
  const handleMouseEnterInProductCard = () => {
    setIsHoverOnProductCard(true);
  };
  const handleMouseLeaveInProductCard = () => {
    setIsHoverOnProductCard(false);
  };

  const handleImageMouseEnter = () => {
    setIsImageHover(true);
    setIsHoverOnProductCard(true);
  };

  const handleImageMouseLeave = () => {
    setIsImageHover(false);
    setIsHoverOnProductCard(false);
  };

  const getListingPrice = (key) => {
    const productToUse = displayedProduct || product;
    if (!productToUse.price) return "";

    let price = "";
    const priceDetails = productToUse.price[key];

    switch (listingPrice) {
      case "min":
        price = currencyFormat(
          priceDetails.min,
          priceDetails.currency_symbol,
          formatLocale(locale, countryCode, true),
        );
        break;
      case "max":
        price = currencyFormat(
          priceDetails.max,
          priceDetails.currency_symbol,
          formatLocale(locale, countryCode, true),
        );
        break;
      case "range":
        price =
          priceDetails.min !== priceDetails.max
            ? `${currencyFormat(
                priceDetails.min,
                priceDetails.currency_symbol,
                formatLocale(locale, countryCode, true),
              )} - ${currencyFormat(
                priceDetails.max,
                priceDetails.currency_symbol,
                formatLocale(locale, countryCode, true),
              )}`
            : currencyFormat(
                priceDetails.min,
                priceDetails.currency_symbol,
                formatLocale(locale, countryCode, true),
              );
        break;
      default:
        break;
    }
    return price;
  };

  // =================== OPTIMIZED COLOR VARIANT FUNCTIONALITY ===================

  // Memoized variant processing for better performance
  const colorVariants = useMemo(() => {
    const variants = product.variants?.find(
      (variant) =>
        variant.display_type === "color" || variant.display_type === "image",
    );
    if (!variants?.items?.length) {
      const primaryColor = product.attributes?.primary_color;
      const hex = product.attributes?.primary_color_hex;

      if (!primaryColor) {
        return { items: [], count: 0, defaultVariant: null, hasVariants: false };
      }
      const selfVariant = {        
        uid: product.uid,
        slug: product.slug,
        color: hex,
        color_name: primaryColor || "",
      };
      return {
        items: [selfVariant],
        count: 1,
        defaultVariant: selfVariant,
        hasVariants: true,
      };
    }
    const availableItems = variants.items.filter((v) => v.is_available);
    const defaultVariant = availableItems.find(
      (variant) => product.slug === variant.slug,
    );
    return {
      items: availableItems,
      count: availableItems.length,
      total: variants.total ?? availableItems.length,
      defaultVariant,
      hasVariants: true,
    };
  }, [product.variants, product.slug, product.uid, product.attributes]);

  // Optimized state management for selected variant
  const [selectedVariant, setSelectedVariant] = useState();
  const currentShade = selectedVariant || colorVariants.defaultVariant;
  const [variantPriceMap, setVariantPriceMap] = useState({});
  const [isLoadingVariantPrice, setIsLoadingVariantPrice] = useState(false);

  const fetchVariantPrice = useCallback(
    async (slug) => {
      const size = defaultSize || "";
      if (!size) return null;
      const pin = pincode || "";
      setIsLoadingVariantPrice(true);
      try {
        const { data } = await fpi.executeGQL(PRODUCT_SIZE_PRICE, {
          slug,
          size,
          pincode: pin,
          fulfillmentOptionSlug: null,
        });
        const p = data?.productPrice;
        if (!p?.price) return null;
        const { effective, marked, currency_symbol } = p.price;
        const normalized = {
          price: {
            effective: {
              min: effective,
              max: effective,
              currency_symbol: currency_symbol ?? "",
            },
            marked: {
              min: marked,
              max: marked,
              currency_symbol: currency_symbol ?? "",
            },
          },
          discount: p.discount ?? null,
        };
        setVariantPriceMap((prev) => ({ ...prev, [slug]: normalized }));
        return normalized;
      } catch {
        return null;
      } finally {
        setIsLoadingVariantPrice(false);
      }
    },
    [fpi, defaultSize, pincode],
  );

  const displayedProduct = useMemo(() => {
    if (!currentShade) return product;
    const slug = currentShade.slug ?? product.slug;
    const fetched = variantPriceMap[slug];
    const price = fetched?.price ?? currentShade.price ?? product.price;
    const discount =
      fetched?.discount ?? currentShade.discount ?? product.discount;
    return {
      ...product,
      uid: currentShade.uid ?? product.uid,
      slug,
      name: currentShade.name ?? product.name,
      media: currentShade.medias?.length ? currentShade.medias : product.media,
      price,
      discount,
      brand: currentShade.brand ?? product.brand,
    };
  }, [product, currentShade, variantPriceMap]);

  const visibleSizes = useMemo(() => {
    let raw =
      displayedProduct?.sizes?.sizes ??
      (Array.isArray(displayedProduct?.sizes)
        ? displayedProduct.sizes
        : null) ??
      product?.sizes?.sizes ??
      (Array.isArray(product?.sizes) ? product.sizes : null) ??
      [];
    if (!Array.isArray(raw)) raw = [];

    // Normalize to array of { value, display } so both shapes work: object[] vs string[]
    return raw.map((s) =>
      typeof s === "object" && s !== null && ("value" in s || "display" in s)
        ? {
            value: s.value ?? s.display ?? "",
            display: s.display ?? s.value ?? "",
            ...s,
          }
        : { value: String(s), display: String(s) },
    );
  }, [displayedProduct?.sizes, product?.sizes]);

  // Single source of truth: derive single-size and size value from visibleSizes
  const hasSingleSize = visibleSizes.length === 1;
  const singleSizeValue = visibleSizes?.[0]?.value ?? "";

  // For product-card level state, only pre-block when there is exactly one size.
  const isMaxQtyReached = useMemo(() => {
    const currentProductUid = displayedProduct?.uid || product?.uid;
    const isSingleSize = visibleSizes.length === 1;
    const singleSizeValue = visibleSizes?.[0]?.value;

    if (!isSingleSize || !singleSizeValue) {
      return false;
    }

    return isProductQuantityLimitReachedHelper({
      cartData,
      productUid: currentProductUid,
      itemSize: singleSizeValue,
    });
  }, [cartData, product?.uid, displayedProduct?.uid, visibleSizes]);

  // Optimized image processing with memoization
  const getProductImages = useCallback(
    (variant = null) => {
      // If no variant provided or it's the default variant, use product media
      if (!variant || variant === colorVariants.defaultVariant) {
        return product?.media?.filter((media) => media.type === "image") || [];
      }
      // Otherwise, use variant medias
      return variant?.medias?.filter((media) => media.type === "image") || [];
    },
    [product?.media, colorVariants.defaultVariant],
  );

  // Reset image index when variant changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [currentShade?.uid]);

  // Navigation functions for image arrows
  const handlePreviousImage = useCallback(
    (e) => {
      e?.preventDefault();
      e?.stopPropagation();
      setCurrentImageIndex((prev) => {
        const images = getProductImages(currentShade);
        return prev > 0 ? prev - 1 : images?.length - 1;
      });
    },
    [currentShade, getProductImages],
  );

  const handleNextImage = useCallback(
    (e) => {
      e?.preventDefault();
      e?.stopPropagation();
      setCurrentImageIndex((prev) => {
        const images = getProductImages(currentShade);
        return prev < images?.length - 1 ? prev + 1 : 0;
      });
    },
    [currentShade, getProductImages],
  );

  // Memoized image data based on current index
  const imageData = useMemo(() => {
    const currentImages = getProductImages(currentShade);

    const fallbackImages = getProductImages();
    const images = currentImages?.length > 0 ? currentImages : fallbackImages;

    const currentImage = images[currentImageIndex] || images[0];
    const nextImage = images[currentImageIndex + 1] || images[0];

    return {
      url: currentImage?.url || imagePlaceholder,
      alt: currentImage?.alt || `${product?.brand?.name} | ${product?.name}`,
      hoverUrl: nextImage?.url || "",
      hoverAlt: nextImage?.alt || `${product?.brand?.name} | ${product?.name}`,
    };
  }, [
    currentShade,
    currentImageIndex,
    getProductImages,
    imagePlaceholder,
    product?.brand?.name,
    product?.name,
  ]);

  const allMediaImages = useMemo(() => {
    return getProductImages(currentShade);
  }, [currentShade, getProductImages]);

  // Optimized variant display order with memoization
  const orderedVariants = useMemo(() => {
    if (!colorVariants.hasVariants) return [];

    const { items, defaultVariant } = colorVariants;
    const otherVariants = items.filter((v) => v.uid !== defaultVariant?.uid);

    return defaultVariant ? [defaultVariant, ...otherVariants] : items;
  }, [colorVariants]);

  // =================== END OPTIMIZED VARIANT FUNCTIONALITY ===================

  const hasDiscount = useMemo(() => {
    const productToUse = displayedProduct || product;
    if (!productToUse.price) return false;
    return (
      productToUse.price.effective?.min !== productToUse.price.marked?.min ||
      productToUse.price.effective?.max !== productToUse.price.marked?.max
    );
  }, [displayedProduct, product]);

  const isFollowed = useMemo(() => {
    const effectiveUid = currentShade?.uid ?? product?.uid;
    return !!followedIdList?.includes(effectiveUid);
  }, [followedIdList, currentShade, product?.uid]);

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onWishlistClick({ currentShade, isFollowed, product });
  };

  const handleRemoveClick = (e) => {
    e.stopPropagation();
    e.preventDefault();

    onRemoveClick({ product, isFollowed });
  };

  const gridClass = useMemo(
    () =>
      `${columnCount?.mobile === 2 ? styles["mob-grid-2-card"] : styles["mob-grid-1-card"]} ${columnCount?.tablet === 1 ? styles["tablet-grid-1-card"] : styles["tablet-grid-3-card"]} ${columnCount?.desktop === 2 ? styles["desktop-grid-2-card"] : styles["desktop-grid-4-card"]}`,
    [columnCount?.desktop, columnCount?.tablet, columnCount?.mobile],
  );

  const handleAddToCartClick = async (event) => {
    event?.preventDefault();
    event?.stopPropagation();

    if (isMaxQtyReached) {
      showSnackbar(
        "You have reached maximum order quantity for this size",
        "error",
        "bottom-center",
      );
      return;
    }

    // For single size products, use the dedicated function (size from visibleSizes)
    if (hasSingleSize && singleSizeValue && addSingleSizeProductToCart) {
      const productSlug = displayedProduct?.slug || product?.slug;
      await addSingleSizeProductToCart(productSlug, singleSizeValue);
      return;
    }

    // For multiple size products, open modal normally
    if (handleAddToCartModal) {
      handleAddToCartModal(displayedProduct?.slug || product?.slug);
    } else if (handleAddToCart) {
      const hasSizes =
        product?.sizes?.sizes?.length > 0 || product?.sizes?.length > 0;
      if (hasSizes) {
        handleAddToCartModal(displayedProduct?.slug || product?.slug);
      } else {
        handleAddToCart(displayedProduct);
      }
    }
  };

  // Fetch full media list for a given variant slug
  const fetchProductVariantMedias = useCallback(
    async (slug) => {
      try {
        const { data } = await fpi.executeGQL(GET_PRODUCT_DETAILS, { slug });
        const fullMedia =
          data?.product?.media?.filter((media) => media.type === "image") || [];
        return fullMedia;
      } catch (error) {
        // Fail silently to avoid breaking PLP if PDP query fails
        // console.error("Failed to fetch variant medias", error);
        return [];
      }
    },
    [fpi],
  );

  // Optimized variant click handler with useCallback
  const handleVariantClick = useCallback(
    async (event, variant) => {
      event?.preventDefault();
      event?.stopPropagation();

      if (variant.uid !== currentShade?.uid) {
        setSelectedVariant({
          ...variant,
          medias: variant.medias || [],
        });
        fetchVariantPrice(variant.slug);
        const fullMedia = await fetchProductVariantMedias(variant.slug);
        setSelectedVariant((prev) =>
          prev?.uid === variant.uid
            ? {
                ...prev,
                medias: fullMedia.length > 0 ? fullMedia : variant.medias || [],
              }
            : prev,
        );
      }
    },
    [currentShade?.uid, fetchProductVariantMedias, fetchVariantPrice],
  );

  return (
    <div
      className={`${styles.productCard} ${
        !product.sellable ? styles.disableCursor : ""
      } ${styles[customClass[0]]} ${styles[customClass[1]]} ${
        styles[customClass[2]]
      } ${styles.animate} ${gridClass} ${isSlider ? styles.sliderCard : ""}`}
      onMouseEnter={handleMouseEnterInProductCard}
      onMouseLeave={handleMouseLeaveInProductCard}
    >
      <div
        className={`${styles.imageContainer} ${customImageContainerClass}`}
        onMouseEnter={handleImageMouseEnter}
        onMouseLeave={handleImageMouseLeave}
      >
        <FDKLink
          to={`/product/${displayedProduct.slug}`}
          className="w-full h-full"
        >
          {showImageOnHover && imageData.hoverUrl && (
            <div className="hidden lg:block">
              <FyImage
                src={imageData.url}
                alt={imageData.hoverAlt}
                aspectRatio={aspectRatio}
                isImageCover={isImageFill}
                backgroundColor={imageBackgroundColor}
                isFixedAspectRatio={true}
                customClass={`${styles.productImage} ${styles.hoverImage}`}
                sources={imgSrcSet}
                defer={true}
              />
            </div>
          )}
          <>
            <div
              className={`${styles.imageWrapper} relative ${
                isImageHover && allMediaImages.length > 1
                  ? styles.imageWrapperHover
                  : ""
              }`}
            >
              {/* Left Arrow */}
              {allMediaImages.length > 1 && (
                <button
                  type="button"
                  className={`absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white hidden lg:flex
                    rounded-full  items-center justify-center shadow-md hover:shadow-lg 
                    transition-all ${isHoverOnProductCard ? "opacity-100" : "opacity-0"}`}
                  onClick={handlePreviousImage}
                  onMouseDown={(e) => e.stopPropagation()}
                  aria-label="Previous image"
                >
                  <SvgWrapper svgSrc="arrow-left" />
                </button>
              )}

              <div className="w-full h-full">
                <FyImage
                  src={imageData.url}
                  alt={imageData.alt}
                  aspectRatio={aspectRatio}
                  mobileAspectRatio={mobileAspectRatio}
                  isImageCover={isImageFill}
                  backgroundColor={imageBackgroundColor}
                  isFixedAspectRatio={true}
                  customClass={`${styles.productImage} ${styles.mainImage}`}
                  sources={imgSrcSet}
                  defer={false}
                />
              </div>

              {/* Right Arrow */}
              {allMediaImages.length > 1 && (
                <button
                  type="button"
                  className={`absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white hidden lg:flex rounded-full  items-center justify-center shadow-md hover:shadow-lg transition-all ${isHoverOnProductCard ? "opacity-100" : "opacity-0"}`}
                  onClick={handleNextImage}
                  onMouseDown={(e) => e.stopPropagation()}
                  aria-label="Next image"
                >
                  <SvgWrapper svgSrc="arrow-right" />
                </button>
              )}

              {isAddToCartOpen && (
                <div
                  className={styles.addToCartModalWrapper}
                  onMouseDown={(e) => {
                    setIsHoverOnProductCard(false);
                  }}
                  onMouseUp={(e) => {
                    setIsHoverOnProductCard(true);
                  }}
                >
                  <OutsideClickHandler
                    onOutsideClick={restAddToModalProps?.handleClose}
                  >
                    <Modal
                      isOpen={isAddToCartOpen}
                      closeDialog={restAddToModalProps?.handleClose}
                      containerClassName={styles.addToCartModalContainer}
                      customClassName={styles.addToCartModalCustomClassName}
                      hideHeader={true}
                      disableScrollLock={true}
                      isCancellable={true}
                      notCloseOnclickOutside={false}
                    >
                      <AddToCart
                        {...restAddToModalProps}
                        isAddingToCart={isAddingToCart}
                        globalConfig={globalConfig}
                      />
                    </Modal>
                  </OutsideClickHandler>
                </div>
              )}
            </div>

            <div
              className={`${styles.addToCartContainer} ${styles.hideOnTablet} relative flex justify-center items-center`}
            >
              {showAddToCart && isHoverOnProductCard && (
                <>
                  {product.sellable && !isMaxQtyReached ? (
                    <button
                      // className={styles.addToCart}
                      className="flex items-center gap-2 bg-[#222222] text-white px-4 py-2 cursor-pointer w-full h-[40px] justify-center font-normal"
                      onClick={handleAddToCartClick}
                      disabled={isAddingToCart}
                    >
                      <WhiteCartIcon width={20} height={20} fill="#ffffff" />
                      <span className="text-[13.5px] leading-[20.71px] tracking-normal font-normal">
                        {isAddingToCart
                          ? "Adding..."
                          : hasSingleSize
                            ? "Add to Cart"
                            : "Select options"}
                      </span>
                      <div></div>
                    </button>
                  ) : (
                    <button
                      className={`flex items-center gap-2 px-4 py-2 cursor-not-allowed w-full h-[40px] justify-center ${styles.itemLimitReachedButton}`}
                      disabled={true}
                    >
                      <WhiteCartIcon width={20} height={20} fill="#575757" />
                      <span className="text-[14.5px] leading-[20.71px] tracking-normal font-normal">
                        {isMaxQtyReached ? "Item Limit Reached" : "SOLD OUT"}
                      </span>
                    </button>
                  )}
                  <div
                    className={`${styles.eyeButton} cursor-pointer bg-[#ffffff] flex flex-shrink-0 items-center justify-center w-[40px] h-[40px] box-border`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (handleDesktopModal) {
                        handleDesktopModal(
                          displayedProduct?.slug || product?.slug,
                        );
                      }
                    }}
                  >
                    <SvgWrapper svgSrc="eye-button-icon" />
                  </div>
                </>
              )}
            </div>
            {showAddToCart && (
              <div className="absolute bottom-[10px] right-[10px] z-10 lg:hidden w-[30px] h-[30px] lg:w-[50px] lg:h-[50px] flex items-center justify-center">
                <button
                  className="flex items-center gap-2 bg-[#ffffff] text-levisons-dark cursor-pointer w-full h-full justify-center"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (handleDesktopModal) {
                      handleDesktopModal(
                        displayedProduct?.slug || product?.slug,
                      );
                    }
                  }}
                >
                  <CartIcon />
                </button>
              </div>
            )}
          </>
        </FDKLink>

        {isWishlistIcon && (
          <button
            className={`${styles.wishlistBtn} ${isFollowed ? styles.active : ""}`}
            onClick={handleWishlistClick}
            title={t("resource.product.wishlist_icon")}
          >
            <WishlistIconComponent isFollowed={isFollowed} />
          </button>
        )}
        {isRemoveIcon && (
          <button
            className={`${styles.wishlistBtn} ${isFollowed ? styles.active : ""}`}
            onClick={handleRemoveClick}
            title={t("resource.product.wishlist_icon")}
          >
            <RemoveIconComponent />
          </button>
        )}
        {!product.sellable ? (
          <div className={`${styles.badge} ${styles.outOfStock}`}>
            <span className={`${styles.text} ${styles.captionNormal}`}>
              {t("resource.common.out_of_stock")}
            </span>
          </div>
        ) : product.teaser_tag && showBadge ? (
          <div className={styles.badge}>
            <span className={`${styles.text} ${styles.captionNormal}`}>
              {product?.teaser_tag?.substring(0, 14)}
            </span>
          </div>
        ) : isSaleBadge && showBadge && product.discount && product.sellable ? (
          <div className={`${styles.badge} ${styles.sale}`}>
            <span className={`${styles.text} ${styles.captionNormal}`}>
              {t("resource.common.sale")}
            </span>
          </div>
        ) : null}
      </div>
      <div
        className={`${styles.productDescContainer} ${customeProductDescContainerClass}`}
      >
        <div className={styles.productDesc}>
          <FDKLink to={`/product/${displayedProduct.slug}`}>
            <h5
              className={`${styles.productName} ${styles.b2} ${centerAlign ? styles.centerAlign : ""}`}
              title={displayedProduct.name}
            >
              {displayedProduct.name}
            </h5>
          </FDKLink>

          {isBrand && displayedProduct.brand && (
            <h3 className={styles.productBrand}>
              {displayedProduct.brand.name}
            </h3>
          )}

          {/* OPTIMIZED COLOR VARIANTS SECTION */}
          {colorVariants.hasVariants && showColorVariants && (
            <div className={styles.productVariants}>
              <div className={styles.colorVariants}>
                {orderedVariants.slice(0, 4).map((variant) => {

                  const isSelected = currentShade?.uid === variant.uid;
                  const resolvedHex = getHexForColor(colorHexMap, variant.color_name?.toUpperCase(), variant.color);
                  const isWhite = resolvedHex?.toUpperCase() === "FFFFFF" || resolvedHex?.toUpperCase() === "FFF";

                  return (
                    <div
                      key={variant.uid}
                      className={`${styles.colorDot} ${isSelected ? styles.currentColor : ""} ${isWhite ? styles.whiteColor : ""} border-rounded-full`}
                      style={{ "--color": `#${resolvedHex}` }}
                      title={variant.color_name || "Color variant"}
                      onClick={(e) => handleVariantClick(e, variant)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${variant.color_name || "color variant"}`}
                    ></div>
                  );
                })}

                {colorVariants.total > 4 && (
                  <FDKLink
                    to={`/product/${displayedProduct.slug}`}
                    className={`${styles.moreColors} ${styles.moreColorsLink}`}
                  >
                    +{colorVariants.total - 4}
                  </FDKLink>
                )}
              </div>
            </div>
          )}

          {isPrice && (
            <div
              className={`${styles.productPrice} ${centerAlign ? styles.center : ""}`}
            >
              {displayedProduct?.price?.effective && (
                <span
                  className={`${styles["productPrice--sale"]} ${hasDiscount ? "text-[#ff3300]" : "text-[#222222]"}`}
                >
                  <ForcedLtr text={getListingPrice("effective")} />
                </span>
              )}
              {hasDiscount && (
                <span className={styles["productPrice--regular"]}>
                  <ForcedLtr text={getListingPrice("marked")} />
                </span>
              )}
              {displayedProduct.discount && (
                <span
                  className={`${styles["productPrice--discount"]}   ${centerAlign ? styles["productPrice--textCenter"] : ""}`}
                >
                  ({displayedProduct.discount})
                </span>
              )}
              {/* {isLoadingVariantPrice &&
                selectedVariant &&
                !variantPriceMap[currentShade?.slug] && (
                  <span className={styles["productPrice--sale"]}> …</span>
                )} */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
