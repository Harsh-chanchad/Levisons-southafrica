import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
  Fragment,
  useCallback,
} from "react";
import styles from "../styles/sections/product-description.less";
import { useGlobalStore, useFPI, useGlobalTranslation } from "fdk-core/utils";
import { FDKLink, BlockRenderer } from "fdk-core/components";
import { useParams, useLocation, useSearchParams } from "react-router-dom";
import OutsideClickHandler from "react-outside-click-handler";
import FyButton from "@gofynd/theme-template/components/core/fy-button/fy-button";
import "@gofynd/theme-template/components/loader/loader.css";
import FyImage from "../components/core/fy-image/fy-image";
import ShareItem from "../components/share-item/share-item";
import ProductCompareButton from "../page-layouts/compare/product-compare-button";
import useProductDescription from "../page-layouts/pdp/product-description/useProductDescription";
import PdpImageGallery from "../page-layouts/pdp/components/image-gallery/image-gallery";
import ProductVariants from "../page-layouts/pdp/components/product-variants/product-variants";
import SizeGuide from "../page-layouts/pdp/size-guide/size-guide";
import DeliveryInfo from "../page-layouts/pdp/components/delivery-info/delivery-info";
import Offers from "../page-layouts/pdp/components/offers/offers";
import ProdDesc from "../page-layouts/pdp/components/prod-desc/prod-desc";
import BreadCrumb from "../page-layouts/pdp/components/breadcrumb/breadcrumb";
import Badges from "../page-layouts/pdp/components/badges/badges";
import StickyAddToCart from "../page-layouts/pdp/components/sticky-addtocart/sticky-addtocart";
import MoreOffers from "../page-layouts/pdp/components/offers/more-offers";
import DeliveryAssurancePdp from "../page-layouts/pdp/components/delivery-assurance-pdp/delivery-assurance-pdp";
// import StoreModal from "../page-layouts/pdp/components/store/store-modal";
import EmptyState from "../components/empty-state/empty-state";
import {
  convertUrlToAction,
  convertActionToUrl,
} from "@gofynd/fdk-client-javascript/sdk/common/Utility";
import {
  isEmptyOrNull,
  isRunningOnClient,
  currencyFormat,
  formatLocale,
  getHexForColor,
} from "../helper/utils";
import { useSnackbar, useViewport } from "../helper/hooks";
import {
  GET_PRODUCT_DETAILS,
  PRODUCT_DETAILS_WITH_SIZE,
  FULFILLMENT_OPTIONS,
  BUNDLE_ITEMS,
  BUNDLES_BY_CHILD,
} from "../queries/pdpQuery";
import QuantityController from "../components/quantity-control/quantity-control";
import {
  getMaxQtyMessage,
  getProductQuantityFromCartData,
  HARD_CODED_MAX_QTY,
} from "../helper/cartHelpers";
import useCart from "../page-layouts/cart/useCart";
import { createPortal } from "react-dom";
import ShareDesktopIcon from "../assets/images/share-desktop.svg";
import ArrowDownIcon from "../assets/images/arrow-down.svg";
import CartIcon from "../assets/images/cart.svg";
import BuyNowIcon from "../assets/images/buy-now.svg";
import ScaleIcon from "../assets/images/scale.svg";
import SearchIcon from "../assets/images/search.svg";
import Fulfillment from "../page-layouts/pdp/components/fulfillment/fulfillment";
import { Skeleton } from "../components/core/skeletons";
import ProductBundles from "../page-layouts/pdp/components/bundle/product-bundles/product-bundles";
import BundleItems from "../page-layouts/pdp/components/bundle/bundle-items/bundle-items";
import DotIcon from "../assets/images/dot.svg";
import PageNotFound from "../components/page-not-found/page-not-found";
import PayflexWidget from "../components/payflex-widget/payflex-widget";

export function Component({ props = {}, globalConfig = {}, blocks = [] }) {
  const fpi = useFPI();
  // const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  // const locale = language?.locale;

  const i18nDetails = useGlobalStore(fpi?.getters?.i18N_DETAILS) || {};
  const locale = i18nDetails?.language?.locale || "en";
  const countryCode = i18nDetails?.countryCode || "ZA";
  const { t } = useGlobalTranslation("translation");
  const {
    icon_color,
    variant_position,
    product,
    enable_buy_now,
    img_resize,
    img_resize_mobile,
    zoom_in,
    show_sale_tag,
    display_mode,
  } = props;

  const addToCartBtnRef = useRef(null);
  const params = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isPDP = /^(?:\/[a-zA-Z-]+)?\/product\/[^/]+\/?$/i.test(
    location.pathname,
  );
  const slug = isPDP ? params?.slug : product?.value;
  const size = isPDP ? searchParams?.get("size") : "";
  const cachedProductData = location?.state?.product || {};

  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [isLoadingCart, setIsLaodingCart] = useState(false);
  const [isBuyNowInProgress, setIsBuyNowInProgress] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const descriptionTextRef = useRef(null);
  const prevErrorStateRef = useRef(false);
  const [hasMoreContent, setHasMoreContent] = useState(false);

  // Check if content exceeds 5 lines (CSS handles truncation, JS only detects overflow)
  useEffect(() => {
    if (descriptionTextRef.current && showDescription) {
      const timeoutId = setTimeout(() => {
        if (descriptionTextRef.current) {
          // Check if content is truncated (scrollHeight > clientHeight)
          const isTruncated =
            descriptionTextRef.current.scrollHeight >
            descriptionTextRef.current.clientHeight;
          setHasMoreContent(isTruncated);
        }
      }, 0);

      return () => clearTimeout(timeoutId);
    } else {
      setHasMoreContent(false);
    }
  }, [showDescription, showFullDescription]);

  const getBlockConfigValue = (block, id) => block?.props?.[id]?.value ?? "";
  const { showSnackbar } = useSnackbar();

  const imgSources = useMemo(() => {
    if (globalConfig?.img_hd) {
      return [];
    }
    return [
      { breakpoint: { min: 481 }, width: img_resize?.value ?? 700 },
      { breakpoint: { max: 480 }, width: img_resize_mobile?.value ?? 700 },
    ];
  }, [globalConfig?.img_hd, img_resize?.value, img_resize_mobile?.value]);

  const isSizeWrapperAvailable = useMemo(() => {
    return !!blocks.find((block) => block.type === "size_wrapper");
  }, [blocks]);

  const blockProps = useMemo(() => {
    const currentProps = {
      size_guide: false,
      // preselect_size: false,
      hide_single_size: false,
      tax_label: "",
      mrp_label: false,
      show_offers: false,
      show_logo: false,
    };

    blocks.forEach((block) => {
      if (block.type === "size_guide") {
        currentProps.size_guide =
          getBlockConfigValue(block, "size_guide") || false;
      }

      if (block.type === "size_wrapper") {
        // currentProps.preselect_size =
        //   getBlockConfigValue(block, "preselect_size") || false;
        currentProps.hide_single_size =
          getBlockConfigValue(block, "hide_single_size") || false;
      }

      if (block.type === "product_tax_label") {
        currentProps.tax_label = getBlockConfigValue(block, "tax_label") || "";
      }

      if (block.type === "product_price") {
        currentProps.mrp_label =
          getBlockConfigValue(block, "mrp_label") || false;
      }

      if (block.type === "offers") {
        currentProps.show_offers =
          getBlockConfigValue(block, "show_offers") || false;
      }

      if (block.type === "pincode") {
        currentProps.show_logo =
          getBlockConfigValue(block, "show_logo") || false;
      }
    });

    return currentProps;
  }, [blocks]);

  const application = useGlobalStore(fpi.getters.APPLICATION);

  const {
    isProductDataLoading,
    productDetails,
    isLoading,
    isLoadingPriceBySize,
    productPriceBySlug,
    setProductPriceBySlug,
    productMeta,
    pincode,
    coupons,
    followed,
    promotions,
    selectPincodeError,
    pincodeErrorMessage,
    setCurrentSize,
    addToWishList,
    removeFromWishlist,
    addProductForCheckout,
    checkPincode,
    setPincodeErrorMessage,
    isPageLoading,
    pincodeInput,
    isCountryDetailsLoading,
    isValidDeliveryLocation,
    deliveryLocation,
    isServiceabilityPincodeOnly,
    currentSize,
    incrementDecrementUnit,
    maxCartQuantity,
    minCartQuantity,
    allStoresInfo,
    getProductSellers,
    isSellerLoading,
    buybox,
    currentFO,
    setCurrentFO,
    fulfillmentOptions,
    setFulfillmentOptions,
    availableFOCount,
    bundleProducts,
    isBundlesLoading,
    bundles,
    setBundles,
    fetchBundlesByChild,
    isAddingToCart,
  } = useProductDescription({ fpi, slug, size, props, cachedProductData });

  const { onUpdateCartItems, isCartUpdating, cartItems } = useCart(fpi, false);
  const cartData = useGlobalStore(fpi?.getters?.CART);

  // Calculate remaining quantity and effective max cart quantity (per selected size)
  const currentCartQuantity = useMemo(() => {
    if (!productDetails?.uid) return 0;
    const selectedSizeValue = currentSize?.value ?? "";
    return getProductQuantityFromCartData(
      cartData,
      productDetails?.uid,
      selectedSizeValue,
    );
  }, [cartData, productDetails?.uid, currentSize?.value]);

  const remainingMaxQty = useMemo(() => {
    return Math.max(0, HARD_CODED_MAX_QTY - currentCartQuantity);
  }, [currentCartQuantity]);

  const singleItemDetails = useMemo(() => {
    let selectedItemDetails = {};

    if (currentSize?.value) {
      const cartItemsKey = Object.keys(cartItems || {});
      const selectedItemKey = `${productDetails?.uid}_${currentSize.value}_${currentFO?.slug}_${productPriceBySlug?.store?.uid}`;

      cartItemsKey.some((item, index) => {
        const itemKeyWithoutItemIndex = item.substring(
          0,
          item.lastIndexOf("_"),
        );

        if (itemKeyWithoutItemIndex === selectedItemKey) {
          selectedItemDetails = { ...cartItems[item], itemIndex: index };
          return true;
        }

        return false;
      });
    }

    return selectedItemDetails;
  }, [currentSize, cartItems, productDetails, productPriceBySlug]);
  console.log("singleItemDetails 991", singleItemDetails);
  const priceDataDefault = productMeta?.price;
  const selectedSize = currentSize?.value || "";
  const [showSizeDropdown, setShowSizeDropdown] = useState(false);
  const [showMoreOffers, setShowMoreOffers] = useState(false);
  const [sidebarActiveTab, setSidebarActiveTab] = useState("coupons");
  const [errMessage, setErrorMessage] = useState("");
  const [showSocialLinks, setShowSocialLinks] = useState(false);
  const [zoomData, setZoomData] = useState({
    show: false,
    imageSrc: "",
    offsetX: 0,
    offsetY: 0,
  });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [showMaxQtyExceededError, setShowMaxQtyExceededError] = useState(false);
  const [isErrorExiting, setIsErrorExiting] = useState(false);
  // const [isHoveringGallery, setIsHoveringGallery] = useState(false);
  // const [triggerLightbox, setTriggerLightbox] = useState(false);
  const isMobile = useViewport(0, 768);
  const {
    media,
    grouped_attributes,
    brand,
    name,
    short_description,
    variants,
    sizes,
  } = productDetails;

  const colorHexMap =
    useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.colorHexMap || {};
  const hasColorVariant = variants?.some((v) => v.display_type === "color");
  const primaryColor = productDetails.attributes?.primary_color;
  const hex = productDetails.attributes?.primary_color_hex;
  const variantsToRender =
    !hasColorVariant && primaryColor
      ? [
          ...(variants || []),
          {
            display_type: "color",
            header: "Colors",
            key: "primary_color",
            items: [
              {
                uid: productDetails.uid,
                slug: productDetails.slug,
                color: getHexForColor(colorHexMap, primaryColor, hex),
                color_name: primaryColor,
              },
            ],
          },
        ]
      : variants;

  const isQuantityAvailable = useMemo(() => {
    // check i
    return sizes?.sizes?.some(
      (size) =>
        size?.value === currentSize?.value &&
        size?.is_available &&
        size?.quantity > 0,
    );
  }, [sizes, currentSize]);

  const { isProductNotFound } = useGlobalStore(fpi?.getters?.CUSTOM_VALUE);
  const isMto = productDetails?.custom_order?.is_custom_order || false;
  const { show_price, disable_cart, show_quantity_control } = globalConfig;

  const priceDataBySize = productPriceBySlug?.price;
  const isSizeSelectionBlock = (block) =>
    getBlockConfigValue(block, "size_selection_style") === "block";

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
  const isSizeCollapsed = blockProps?.hide_single_size && isSingleSize;

  function getManufacturingTime() {
    const custom_order = productDetails?.custom_order;
    if (
      custom_order?.manufacturing_time >= 0 &&
      custom_order?.manufacturing_time_unit
    ) {
      return custom_order;
    }
    return false;
  }

  const getProductPrice = (key) => {
    // Prefer first API (priceDataDefault from product details) when available for immediate display
    if (selectedSize && priceDataDefault?.[key]) {
      return (
        currencyFormat(
          priceDataDefault?.[key]?.min,
          priceDataDefault?.[key]?.currency_symbol,
          formatLocale(locale, countryCode, true),
        ) || ""
      );
    }
    // Fallback to second API (productPriceBySlug) for set products or when first API has no price
    if (selectedSize && !isEmptyOrNull(productPriceBySlug.price)) {
      if (productPriceBySlug?.set) {
        return (
          currencyFormat(
            productPriceBySlug?.price_per_piece[key],
            "",
            formatLocale(locale, countryCode, true),
          ) || ""
        );
      }
      const price = productPriceBySlug?.price || "";
      return (
        currencyFormat(
          price?.[key],
          price?.currency_symbol,
          formatLocale(locale, countryCode, true),
        ) || ""
      );
    }
    if (priceDataDefault) {
      return priceDataDefault?.[key]?.min !== priceDataDefault?.[key]?.max
        ? `${priceDataDefault?.[key]?.currency_symbol || ""} ${
            currencyFormat(
              priceDataDefault?.[key]?.min,
              "",
              formatLocale(locale, countryCode, true),
            ) || ""
          } - ${currencyFormat(priceDataDefault?.[key]?.max, "", formatLocale(locale, countryCode, true)) || ""}`
        : currencyFormat(
            priceDataDefault?.[key]?.max,
            priceDataDefault?.[key]?.currency_symbol,
            formatLocale(locale, countryCode, true),
          ) || "";
    }
  };

  const currentPriceData = useMemo(() => {
    if (!productMeta?.sellable) return null;

    // Helper to get currency symbol – prefer first API (priceDataDefault)
    const getCurrentCurrency = () => {
      if (selectedSize && priceDataDefault?.effective?.currency_symbol) {
        return priceDataDefault.effective.currency_symbol;
      }
      if (selectedSize && !isEmptyOrNull(productPriceBySlug.price)) {
        if (productPriceBySlug?.set) {
          const price = productPriceBySlug?.price || {};
          return price?.currency_symbol || "₹";
        }
        const price = productPriceBySlug?.price || {};
        return price?.currency_symbol || "";
      }
      if (priceDataDefault?.effective?.currency_symbol) {
        return priceDataDefault.effective.currency_symbol;
      }
      return "";
    };

    // Get raw effective price – prefer first API (priceDataDefault) when available
    const getRawPrice = () => {
      if (selectedSize && priceDataDefault?.effective != null) {
        return (
          priceDataDefault.effective.min ?? priceDataDefault.effective.max ?? ""
        );
      }
      if (selectedSize && !isEmptyOrNull(productPriceBySlug.price)) {
        if (productPriceBySlug?.set) {
          return productPriceBySlug?.price_per_piece?.effective ?? "";
        }
        const price = productPriceBySlug?.price || {};
        return price?.effective ?? "";
      }
      if (priceDataDefault?.effective) {
        if (priceDataDefault.effective.min !== priceDataDefault.effective.max) {
          return `${priceDataDefault.effective.min ?? ""} - ${priceDataDefault.effective.max ?? ""}`;
        }
        return priceDataDefault.effective.max ?? "";
      }
      return "";
    };

    const currentPrice = getRawPrice();
    const currentCurrency = getCurrentCurrency();

    return currentPrice
      ? { price: currentPrice, currency: currentCurrency }
      : null;
  }, [
    selectedSize,
    productPriceBySlug,
    priceDataDefault,
    productMeta?.sellable,
  ]);

  useEffect(() => {
    if (currentPriceData) {
      fpi.custom.setValue("currentEffectivePrice", currentPriceData);
    }
  }, [currentPriceData]);

  const onSizeSelection = (size) => {
    if (size?.quantity === 0 && !isMto) {
      return;
    }
    // setSelectedSize(size?.value);
    setCurrentSize(size);
    setShowSizeDropdown(false);
    if (size?.is_bundle_item) {
      fetchBundlesByChild({ size: size.value });
    } else {
      // Clear bundles when switching to non-bundle size
      setBundles([]);
    }
  };

  // function getReviewRatingInfo() {
  //   const customMeta = productDetails?.custom_meta || [];

  //   return getReviewRatingData(customMeta);
  // }

  const discountLabel = useMemo(() => {
    const sizeDiscount = sizes?.discount; // First API (product details)
    const productDiscount = productPriceBySlug?.discount; // Second API

    // Prefer first API (sizes.discount) when available for immediate display
    return selectedSize
      ? (sizeDiscount ?? productDiscount)
      : productDiscount || sizeDiscount;
  }, [productPriceBySlug, sizes]);

  const isSizeGuideAvailable = useMemo(() => {
    const sizeChartHeader = productMeta?.size_chart?.headers || {};
    return (
      Object.keys(sizeChartHeader).length > 0 || productMeta?.size_chart?.image
    );
  }, [productMeta]);

  const soldBy = useMemo(() => {
    const sellerInfo = productPriceBySlug?.seller || {};
    const storeInfo = productPriceBySlug?.store || {};

    return buybox?.is_seller_buybox_enabled
      ? { ...sellerInfo, count: sellerInfo.count ?? storeInfo.count }
      : storeInfo;
  }, [productPriceBySlug, buybox]);

  const isAllowStoreSelection = useMemo(() => {
    return buybox?.enable_selection && soldBy?.count > 1;
  }, [buybox, soldBy]);

  const sellerStoreName = useMemo(() => {
    const sellerName = productPriceBySlug?.seller?.name;
    const storeName = productPriceBySlug?.store?.name;

    return [sellerName, storeName].filter(Boolean).join(", ") || "";
  }, [productPriceBySlug]);

  const handleShare = async () => {
    if (navigator.share && isMobile) {
      try {
        await navigator.share({
          title: t("resource.product.amazing_product"),
          text: `${t("resource.section.product.check_out")} ${productDetails?.name} ${t("resource.common.on")} ${application?.name}`,
          url: window?.location?.href,
        });
      } catch (error) {
        console.error("Sharing failed", error);
      }
    } else setShowSocialLinks(true);
  };

  // Internal quantity state handlers - no restrictions, let user input any quantity
  const handleIncrementQuantity = () => {
    setSelectedQuantity((prev) => {
      const newQuantity = prev + incrementDecrementUnit;
      if (newQuantity < minCartQuantity) {
        return minCartQuantity;
      }
      return newQuantity;
    });
  };

  const handleDecrementQuantity = () => {
    setSelectedQuantity((prev) => {
      const newQuantity = prev - incrementDecrementUnit;
      if (newQuantity < minCartQuantity) {
        return minCartQuantity;
      }
      return newQuantity;
    });
  };

  const handleInputQuantityChange = (newQuantity) => {
    const numQuantity = parseInt(newQuantity, 10);
    if (isNaN(numQuantity) || numQuantity < minCartQuantity) {
      setSelectedQuantity(minCartQuantity);
      return;
    }
    setSelectedQuantity(numQuantity);
  };

  // Reset quantity when size changes
  useEffect(() => {
    setSelectedQuantity(minCartQuantity || 1);
    setShowMaxQtyExceededError(false);
    setIsErrorExiting(false);
    prevErrorStateRef.current = false;
  }, [currentSize?.value, minCartQuantity]);

  // Handle exit animation for error message (only when error was previously showing)
  useEffect(() => {
    if (showMaxQtyExceededError) {
      setIsErrorExiting(false);
      prevErrorStateRef.current = true;
    } else if (prevErrorStateRef.current && !showMaxQtyExceededError) {
      prevErrorStateRef.current = false;
      setIsErrorExiting(true);
      const timer = setTimeout(() => setIsErrorExiting(false), 300);
      return () => clearTimeout(timer);
    }
  }, [showMaxQtyExceededError]);

  // Check if adding selectedQuantity would exceed max quantity
  const wouldExceedMaxQty = useMemo(() => {
    if (!productDetails?.uid || isMto) return false;
    const totalAfterAdd = currentCartQuantity + selectedQuantity;
    return totalAfterAdd > HARD_CODED_MAX_QTY;
  }, [currentCartQuantity, selectedQuantity, productDetails?.uid, isMto]);

  // Handle add to cart with max quantity check
  const handleAddToCart = async (e, buyNow = false) => {
    if (isAddingToCart || isLoadingCart) {
      return; // Prevent multiple clicks
    }

    if (wouldExceedMaxQty) {
      // Set quantity to remaining allowed quantity (maxQty - currentCartQuantity)
      const allowedQuantity = Math.max(minCartQuantity, remainingMaxQty);
      setSelectedQuantity(allowedQuantity);
      setShowMaxQtyExceededError(true);
      setTimeout(() => setShowMaxQtyExceededError(false), 5000);
      return;
    }
    setShowMaxQtyExceededError(false);
    // addProductForCheckout will set isAddingToCart immediately to prevent concurrent requests
    await addProductForCheckout(
      e,
      selectedSize,
      buyNow,
      productPriceBySlug,
      selectedQuantity,
    );
  };

  const cartUpdateHandler = async (
    event,
    itemDetails,
    itemSize,
    quantity,
    itemIndex,
    operation,
  ) => {
    let totalQuantity = (itemDetails?.quantity || 0) + quantity;

    if (operation === "edit_item") {
      totalQuantity = quantity;
    }

    if (!isMto) {
      // Calculate max for this specific cart item (per size) considering remaining quantity
      const currentQtyForThisSize = getProductQuantityFromCartData(
        cartData,
        productDetails?.uid,
        itemSize,
      );
      const quantityInOtherItems =
        currentQtyForThisSize - (itemDetails?.quantity || 0);
      const maxForThisItem = HARD_CODED_MAX_QTY - quantityInOtherItems;
      const articleMax =
        itemDetails?.article?.quantity || Number.POSITIVE_INFINITY;
      const effectiveMaxForItem = Math.min(articleMax, maxForThisItem);

      if (totalQuantity > effectiveMaxForItem) {
        totalQuantity = effectiveMaxForItem;
      }

      if (totalQuantity < minCartQuantity) {
        if (operation === "edit_item") {
          totalQuantity = minCartQuantity;
        } else if (itemDetails?.quantity > minCartQuantity) {
          totalQuantity = minCartQuantity;
        } else {
          totalQuantity = 0;
        }
      }
    }

    if (itemDetails?.quantity !== totalQuantity) {
      onUpdateCartItems(
        event,
        itemDetails,
        itemSize,
        totalQuantity,
        itemIndex,
        "update_item",
      );
    }
  };

  // const toggleStoreModal = () => {
  //   setShowStoreModal((modal) => {
  //     const updatedModal = !modal;

  //     if (typeof document !== "undefined") {
  //       const classList = document.body?.classList;

  //       if (updatedModal && classList) {
  //         classList.add("remove-scroll");
  //       } else {
  //         classList.remove("remove-scroll");
  //       }
  //     }

  //     return updatedModal;
  //   });
  // };

  // const onSellerClick = () => {
  //   if (isAllowStoreSelection) {
  //     toggleStoreModal();
  //     getProductSellers();
  //   }
  // };

  const onMouseLeave = () => {
    setZoomData((prev) => ({ ...prev, show: false }));
  };

  const onMouseEnterGallery = () => {};
  const handleSearchIconClick = () => {
    setIsLightboxOpen(true);
  };

  const handleLightboxStateChange = useCallback((isOpen) => {
    setIsLightboxOpen(isOpen);
    // Hide zoom when lightbox opens
    if (isOpen) {
      setZoomData((prev) => ({ ...prev, show: false }));
    }
  }, []);

  const onMouseMove = (event) => {
    // Disable zoom when lightbox is open
    if (isLightboxOpen) {
      return;
    }

    const zoomWrapper = event.currentTarget; // This is the image-zoom-wrapper
    const targetImageBox = event.target.closest(".fx-image"); // The specific image under cursor

    if (targetImageBox && zoomWrapper.contains(targetImageBox)) {
      const imgElement =
        targetImageBox.tagName === "IMG"
          ? targetImageBox
          : targetImageBox.querySelector("img");
      const src = imgElement?.src || targetImageBox?.src;

      if (imgElement && src) {
        const { left, top, width, height } = imgElement.getBoundingClientRect();
        const x = ((event.clientX - left) / width) * 100;
        const y = ((event.clientY - top) / height) * 100;

        // Set zoom data for the hovered image
        setZoomData({
          show: true,
          imageSrc: src,
          offsetX: x,
          offsetY: y,
        });
        return;
      }
    }

    // If not hovering on an image, hide zoom
    setZoomData((prev) => ({ ...prev, show: false }));
  };

  const zoomStyles = useMemo(() => {
    return {
      "transform-origin": `${zoomData?.offsetX}% ${zoomData?.offsetY}%`,
      transform: "scale(2)", // Adjust scale as needed
    };
  }, [zoomData?.offsetX, zoomData?.offsetY]);

  // if (
  //   isRunningOnClient() &&
  //   isPageLoading &&
  //   isEmptyOrNull(cachedProductData)
  // ) {
  //   return <Shimmer />;
  // }

  const getCalculationOfQuantityWithPrice = () => {
    let effectivePrice = 0;

    // Prefer first API (priceDataDefault) when available for immediate display
    if (selectedSize && priceDataDefault?.effective != null) {
      effectivePrice =
        priceDataDefault.effective.min ?? priceDataDefault.effective.max ?? 0;
    } else if (selectedSize && !isEmptyOrNull(productPriceBySlug.price)) {
      if (productPriceBySlug?.set) {
        effectivePrice = productPriceBySlug?.price_per_piece?.effective ?? 0;
      } else {
        const price = productPriceBySlug?.price || {};
        effectivePrice = price?.effective ?? 0;
      }
    } else if (priceDataDefault?.effective != null) {
      effectivePrice = priceDataDefault.effective.max ?? 0;
    }

    const numericPrice = Number(effectivePrice) || 0;
    const numericQuantity = Number(selectedQuantity) || 1;
    const totalPrice = numericPrice * numericQuantity;
    const currencySymbol = priceDataDefault?.effective?.currency_symbol;

    return currencyFormat(
      totalPrice,
      currencySymbol,
      formatLocale(locale, countryCode, true),
    );
  };

  const getMaxQuantity = (itemDetails) => {
    return itemDetails?.article?.quantity ?? maxCartQuantity;
  };

  if (isProductNotFound && !isPageLoading) {
    return <PageNotFound />;
  }

  const staticDescription = {
    title: "DESCRIPTION",
    content: [
      "Long Sleeve Cardigan In Marl Sweat With A Relaxed Fit.V - Neck, Front Buttoning And Inset Patch Pockets On The Front.This Garment Is Made From 100 % Ocs Certified Organic Cotton.Certified By Icea - Icea - Tx - 611. Products Certified According To The Organic Content Standard(Ocs) Contain Independently Verified Organic Content At Every Stage Of The Supply Chain, From The Recycling To The Finished Product",
    ],
  };

  const deliveryAssurancePdp = {
    items: [
      {
        iconKey: "free-shipping-truck-clock",
        title: "FREE SHIPPING",
        description:
          "All items above R500 are eligible for free delivery throughout South Africa",
      },
      {
        iconKey: "returns-exchange-bag",
        title: "HOW DO RETURNS WORK?",
        description: "",
        links: [
          {
            textBefore:
              "You have 14 days from receiving your item to request a return. It must be unworn, unused, with tags, in original packaging, and you'll need the receipt. Click ",
            text: "here",
            url: "#",
            textAfter: " for full Return & Exchange Policy. To start a return ",
          },
          {
            textBefore: "",
            text: "click here",
            url: "#",
            textAfter: ".",
          },
        ],
      },
      {
        iconKey: "delivery-time-globe-airplane",
        title: "DELIVERY TIME",
        description:
          "Standard delivery takes 2-5 working days from Monday to Friday and up to 10 working days to rural areas.",
      },
      {
        iconKey: "payment-methods-price-tag",
        title: "PAYMENT METHODS",
        description:
          "We offer PayFast, Paygate, Payflex, Ozow and PayJustNow (Only available online and not in-store)",
      },
    ],
  };

  return (
    <>
      <div className={styles.mainContainer}>
        {/* <BreadCrumb
          productData={productDetails}
          config={props}
          customClass={styles.isDesktop}
        /> */}
        <div className={styles.productDescContainer}>
          <div className={styles.left}>
            <div className={styles.imgWrap}>
              <div
                className="relative"
                onMouseMove={onMouseMove}
                onMouseLeave={onMouseLeave}
                onMouseEnter={onMouseEnterGallery}
              >
                <PdpImageGallery
                  isLoading={isProductDataLoading}
                  key={slug}
                  images={media}
                  iconColor={icon_color?.value || ""}
                  globalConfig={globalConfig}
                  followed={followed}
                  imgSources={imgSources}
                  isDataLoad={isPageLoading}
                  removeFromWishlist={removeFromWishlist}
                  addToWishList={addToWishList}
                  isCustomOrder={isMto}
                  handleShare={() => handleShare()}
                  displayMode={display_mode?.value}
                  showSaleTag={
                    // typeof show_sale_tag?.value === "boolean"
                    //   ? show_sale_tag?.value
                    //   : true
                    false
                  }
                  onLightboxStateChange={handleLightboxStateChange}
                  handleSearchIconClick={handleSearchIconClick}
                />
              </div>
            </div>
          </div>
          <div className={styles.right}>
            {zoom_in?.value && zoomData?.show && (
              <div className={styles.zoomContainer}>
                <img
                  alt={zoomData.imageAlt}
                  src={zoomData.imageSrc}
                  className={styles.zoomedImage}
                  style={zoomStyles}
                />
              </div>
            )}

            <div className={styles.product}>
              {/* <BreadCrumb
                productData={productDetails}
                config={props}
                customClass={styles.isMobile}
              /> */}

              {blocks &&
                blocks.map((block, index) => {
                  if (block.type === "product_name") {
                    return (
                      <Fragment key="product_name">
                        {isProductDataLoading ? (
                          <Skeleton height={64.8} />
                        ) : (
                          <div className={styles.titleBlock}>
                            {/* {getBlockConfigValue(block, "show_brand") && ( */}
                            <FDKLink
                              to={convertActionToUrl(brand?.action, locale)}
                            >
                              <span className={styles.productBrand}>
                                {brand?.name}
                              </span>
                            </FDKLink>
                            {/* )} */}
                            <div className={styles.productTitleWrapper}>
                              <h1
                                className={`${styles.productTitle} ${styles.fontHeader} `}
                              >
                                {name}
                              </h1>
                            </div>
                          </div>
                        )}
                      </Fragment>
                    );
                  }

                  if (block.type === "product_price") {
                    return (
                      <Fragment key="product_price">
                        {show_price &&
                          (isPageLoading ? (
                            <div
                              style={{
                                marginTop: "16px",
                              }}
                            >
                              <Skeleton height={23} width="40%" />
                            </div>
                          ) : (
                            <div className={styles.product__price}>
                              {getProductPrice("effective") &&
                                getBlockConfigValue(block, "mrp_label") &&
                                getProductPrice("effective") ===
                                  getProductPrice("marked") && (
                                  <span
                                    className={`${styles.mrpLabel} ${styles["mrpLabel--effective"]}`}
                                    style={{ marginLeft: 0 }}
                                  >
                                    {t("resource.common.mrp")}:
                                  </span>
                                )}
                              <h4
                                className={`${styles["product__price--effective"]} ${discountLabel ? styles["product__price--effective--discount"] : ""}`}
                              >
                                {getProductPrice("effective")}
                              </h4>

                              <div className={styles.mrpStrike}>
                                {getProductPrice("marked") &&
                                  getBlockConfigValue(block, "mrp_label") &&
                                  getProductPrice("effective") !==
                                    getProductPrice("marked") && (
                                    <span
                                      style={{ marginInlineStart: 0 }}
                                      className={`${styles.mrpLabel} ${styles["mrpLabel--marked"]}`}
                                    >
                                      {t("resource.common.mrp")}:
                                    </span>
                                  )}
                                {getProductPrice("effective") !==
                                  getProductPrice("marked") && (
                                  <span
                                    className={styles["product__price--marked"]}
                                  >
                                    {getProductPrice("marked")}
                                  </span>
                                )}
                              </div>
                              {discountLabel && (
                                <span
                                  className={styles["product__price--discount"]}
                                >
                                  {discountLabel}
                                </span>
                              )}
                              {/* Payflex BNPL Display */}
                              {productPriceBySlug?.price?.effective ? (
                                <PayflexWidget
                                  amount={productPriceBySlug.price.effective}
                                  enabled={true}
                                  merchantName="for-shoppers"
                                  payType="both"
                                  currencySymbol={
                                    productPriceBySlug?.price?.effective
                                      ?.currency_symbol
                                  }
                                />
                              ) : null}
                            </div>
                          ))}
                      </Fragment>
                    );
                  }

                  if (block.type === "size_wrapper") {
                    return (
                      <Fragment key="size_wrapper">
                        <div
                          className={`${styles.sizeWrapperContainer} mt-[15px] flex flex-col gap-[27px] md:gap-[30px] justify-center items-start`}
                        >
                          <div className={`${styles.sizeContainer} w-full`}>
                            {isSizeSelectionBlock(block) &&
                              productMeta?.sellable &&
                              displaySizes.length && (
                                <div
                                  className={`${styles.sizeSelection} ${
                                    isSizeCollapsed
                                      ? styles["sizeSelection--collapse"]
                                      : ""
                                  }`}
                                >
                                  <div className="flex flex-col gap-[10px]">
                                    <div className="flex items-center justify-between w-full">
                                      <div className="flex items-center">
                                        <p
                                          className={`text-[12px] leading-[18px] tracking-[1.08px] font-poppins uppercase md:text-[13px] md:leading-[19.5px] md:tracking-[1.17px] ${styles.sizeHeadingContent}`}
                                        >
                                          SIZE
                                        </p>
                                        <div
                                          className={`text-[12px] leading-[18px] tracking-[1.08px] 
                                      font-poppins uppercase md:text-[13px] md:leading-[19.5px]
                                       md:tracking-[1.17px] ml-[6px] pl-[5px] ${styles.selectedSize} ${styles.sizeHeadingContent}`}
                                        >
                                          {selectedSize}
                                        </div>
                                      </div>
                                      {isSizeGuideAvailable && (
                                        <span
                                          className={`text-[13px] leading-[13px] tracking-[1.17px] font-normal font-poppins cursor-pointer border ${styles.sizeguide}`}
                                          onClick={() => setShowSizeGuide(true)}
                                        >
                                          {" "}
                                          {t("resource.common.size_guide")}
                                        </span>
                                      )}
                                      {/* <ScaleIcon className={styles.scaleIcon} /> */}
                                    </div>

                                    <div
                                      className={styles.sizeSelection__wrapper}
                                    >
                                      {isPageLoading ? (
                                        <Skeleton
                                          height={55}
                                          width={55}
                                          spacing={12}
                                          lines={displaySizes.length || 3}
                                          direction="row"
                                        />
                                      ) : (
                                        displaySizes.map((size) => (
                                          <button
                                            type="button"
                                            key={`${size?.display}`}
                                            className={` ${
                                              styles.sizeSelection__block
                                            } ${
                                              size.quantity === 0 &&
                                              !isMto &&
                                              styles[
                                                "sizeSelection__block--disable"
                                              ]
                                            } ${
                                              (size?.quantity !== 0 || isMto) &&
                                              styles[
                                                "sizeSelection__block--selectable"
                                              ]
                                            } ${
                                              selectedSize === size?.value &&
                                              styles[
                                                "sizeSelection__block--selected"
                                              ]
                                            } `}
                                            title={size?.value}
                                            onClick={() =>
                                              onSizeSelection(size)
                                            }
                                          >
                                            <span className="min-w-[60px] text-center">
                                              {size?.display}
                                            </span>
                                            {size?.quantity === 0 && !isMto && (
                                              <svg
                                                width="100%"
                                                height="100%"
                                                viewBox="0 0 100 100"
                                                preserveAspectRatio="none"
                                              >
                                                <line
                                                  x1="0"
                                                  y1="100"
                                                  x2="100"
                                                  y2="0"
                                                />
                                              </svg>
                                            )}
                                          </button>
                                        ))
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                          </div>

                          <div
                            className={`${styles.sizeCartContainer} ${
                              isSizeCollapsed
                                ? styles["sizeCartContainer--collapse"]
                                : ""
                            }`}
                          >
                            {!isSizeSelectionBlock(block) && (
                              <>
                                {isPageLoading ? (
                                  <div
                                    className={`${styles.sizeWrapper} ${
                                      isSizeCollapsed &&
                                      styles["sizeWrapper--collapse"]
                                    }`}
                                  >
                                    <Skeleton
                                      height={60}
                                      width={200}
                                      spacing={12}
                                      lines={1}
                                      direction="row"
                                    />
                                  </div>
                                ) : (
                                  productMeta?.sellable && (
                                    <div
                                      className={`${styles.sizeWrapper} ${
                                        isSizeCollapsed &&
                                        styles["sizeWrapper--collapse"]
                                      }`}
                                    >
                                      <OutsideClickHandler
                                        onOutsideClick={() => {
                                          setShowSizeDropdown(false);
                                        }}
                                      >
                                        <div className="flex flex-col gap-[10px]">
                                          <p className={`${styles.sizeLabel} `}>
                                            {t("resource.common.size")}
                                          </p>
                                          <div
                                            className={`${styles.sizeButton} ${
                                              !displaySizes.length &&
                                              styles.disabledButton
                                            }`}
                                            onClick={() =>
                                              setShowSizeDropdown(
                                                !showSizeDropdown,
                                              )
                                            }
                                            disabled={!displaySizes.length}
                                          >
                                            <p
                                              className={styles.sizeButtonText}
                                              title={
                                                selectedSize
                                                  ? `${t("resource.common.size")} : ${selectedSize}`
                                                  : t(
                                                      "resource.common.select_size_caps",
                                                    )
                                              }
                                            >
                                              {selectedSize
                                                ? selectedSize
                                                : t(
                                                    "resource.common.select_size_caps",
                                                  )}
                                            </p>
                                            <div
                                              className={
                                                styles.sizeArrowWrapper
                                              }
                                            >
                                              <ArrowDownIcon
                                                className={`${styles.dropdownArrow} ${
                                                  showSizeDropdown &&
                                                  styles.rotateArrow
                                                }`}
                                              />
                                            </div>
                                          </div>

                                          <ul
                                            className={styles.sizeDropdown}
                                            style={{
                                              display: showSizeDropdown
                                                ? "block"
                                                : "none",
                                            }}
                                          >
                                            {displaySizes.map((size) => (
                                              <li
                                                onClick={() =>
                                                  onSizeSelection(size)
                                                }
                                                key={size?.value}
                                                className={`${
                                                  selectedSize ===
                                                    size.display &&
                                                  styles.selected_size
                                                } ${
                                                  size.quantity === 0 && !isMto
                                                    ? styles.disabled_size
                                                    : styles.selectable_size
                                                }`}
                                              >
                                                {size.display}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      </OutsideClickHandler>
                                    </div>
                                  )
                                )}
                              </>
                            )}

                            {/* product variants */}
                            {variantsToRender?.length > 0 && (
                              <div>
                                <ProductVariants
                                  product={productDetails}
                                  variants={variantsToRender}
                                  currentSlug={slug}
                                  globalConfig={globalConfig}
                                />
                              </div>
                            )}

                            {/* quantity control */}
                            <div
                              className={`${styles.cartWrapper} ${
                                isSizeSelectionBlock(block) &&
                                styles["cartWrapper--half-width"]
                              }`}
                            >
                              {true && (
                                <>
                                  <QuantityController
                                    isCartUpdating={isCartUpdating}
                                    count={selectedQuantity}
                                    onDecrementClick={handleDecrementQuantity}
                                    onIncrementClick={handleIncrementQuantity}
                                    onQtyChange={(evt, currentNum) =>
                                      handleInputQuantityChange(currentNum)
                                    }
                                    maxCartQuantity={
                                      singleItemDetails?.article?.quantity ??
                                      maxCartQuantity
                                    }
                                    minCartQuantity={minCartQuantity}
                                    containerClassName={styles.qtyContainer}
                                    inputClassName={styles.inputContainer}
                                  />

                                  {/* Max quantity error message */}
                                  {(showMaxQtyExceededError ||
                                    isErrorExiting) && (
                                    <div
                                      className={`${styles.maxQtyErrorContainer} ${isErrorExiting ? styles.maxQtyErrorContainerExiting : ""}`}
                                    >
                                      <span className={styles.maxQtyErrorText}>
                                        {getMaxQtyMessage(t)}
                                      </span>
                                    </div>
                                  )}

                                  <div className={styles.cartWrapperAtcGroup}>
                                    {currentSize?.quantity != null &&
                                      currentSize.quantity <= 5 && (
                                        <div className={styles.limitedQtyBox}>
                                          {t(
                                            "resource.common.hurry_only_left",
                                            {
                                              quantity: currentSize.quantity,
                                            },
                                          )}
                                        </div>
                                      )}
                                    <button
                                      type="button"
                                      ref={addToCartBtnRef}
                                      className={`${styles.button} ${styles.addToCart}`}
                                      onClick={(e) => {
                                        handleAddToCart(e, false);
                                      }}
                                      disabled={
                                        isAddingToCart || isCartUpdating
                                      }
                                    >
                                      {t("resource.common.add_to_cart")}

                                      <span
                                        className="text-[13px] leading-[100%] tracking-[1.17px] font-medium font-poppins uppercase
                                     text-[#ffffff] rounded-[4px] flex items-center justify-center"
                                      >
                                        {/* price */}
                                        <DotIcon />
                                        <span className="text-[13px] leading-[100%] tracking-[1.17px] font-medium font-poppins uppercase text-brand-color pl-[10px]">
                                          {getCalculationOfQuantityWithPrice()}
                                        </span>
                                      </span>
                                    </button>
                                  </div>
                                </>
                              )}
                              {!isPageLoading && !productMeta?.sellable && (
                                <button
                                  type="button"
                                  disabled
                                  className={`${styles.button} ${styles.notAvailable} ${styles.fontBody}`}
                                >
                                  {t("resource.common.product_not_available")}
                                </button>
                              )}
                            </div>

                            {enable_buy_now?.value &&
                              isSizeSelectionBlock(block) &&
                              productMeta?.sellable && (
                                <div
                                  className={`${styles.button}${styles.actionBuyNow} ${styles["actionBuyNow--ml-12"]} color-levisons-white font-poppins 
                                  uppercase text-[12px] leading-[12px] tracking-[1.08px] md:text-[13px] md:leading-[18px] md:tracking-[1.17px]`}
                                >
                                  {!disable_cart && productMeta?.sellable && (
                                    <button
                                      type="button"
                                      className={`${styles.button} ${styles.buyNow}`}
                                      onClick={async (e) => {
                                        setIsBuyNowInProgress(true);
                                        try {
                                          await addProductForCheckout(
                                            e,
                                            selectedSize,
                                            true,
                                            productPriceBySlug,
                                            1,
                                          );
                                        } finally {
                                          setIsBuyNowInProgress(false);
                                        }
                                      }}
                                      disabled={isBuyNowInProgress}
                                    >
                                      BUY IT NOW
                                    </button>
                                  )}
                                </div>
                              )}
                          </div>
                          {enable_buy_now?.value &&
                            !isSizeSelectionBlock(block) && (
                              <div className={styles.actionBuyNow}>
                                {!disable_cart && productMeta?.sellable && (
                                  <FyButton
                                    type="button"
                                    className={`${styles.button} btnPrimary ${styles.buyNow} ${styles.fontBody}`}
                                    onClick={async (e) => {
                                      setIsBuyNowInProgress(true);
                                      try {
                                        await addProductForCheckout(
                                          e,
                                          selectedSize,
                                          true,
                                          productPriceBySlug,
                                          1,
                                        );
                                      } finally {
                                        setIsBuyNowInProgress(false);
                                      }
                                    }}
                                    disabled={isBuyNowInProgress}
                                  >
                                    {t("resource.common.buy_now_caps")}
                                  </FyButton>
                                )}
                              </div>
                            )}
                        </div>
                      </Fragment>
                    );
                  }

                  // if (block.type === "size_guide") {
                  //   return (
                  //     <Fragment key="size_guide">
                  //       {isPageLoading ? (
                  //         <Skeleton height={20} width="30%" />
                  //       ) : (

                  //       )}
                  //     </Fragment>
                  //   );
                  // }

                  if (block.type === "offers") {
                    return (
                      <Fragment key="offers">
                        {productMeta?.sellable &&
                          getBlockConfigValue(block, "show_offers") && (
                            <Offers
                              couponsList={coupons}
                              promotionsList={promotions}
                              setShowMoreOffers={setShowMoreOffers}
                              setSidebarActiveTab={setSidebarActiveTab}
                            />
                          )}
                      </Fragment>
                    );
                  }

                  return (
                    <BlockRenderer
                      key={`block-binding_${index}`}
                      block={block}
                    />
                  );
                })}

              {/* ---------- Product Description Block ---------- */}
              <div
                className={`${styles.productDescriptionBlock} ${
                  showDescription
                    ? showFullDescription
                      ? styles.productDescriptionBlockExpanded
                      : styles.productDescriptionBlockOpen
                    : styles.productDescriptionBlockClosed
                }`}
              >
                {/* Button menu / Header */}
                <div
                  className={styles.productDescriptionHeader}
                  onClick={() => {
                    const newShowDescription = !showDescription;
                    setShowDescription(newShowDescription);
                    if (!newShowDescription) {
                      setShowFullDescription(false);
                    }
                  }}
                >
                  {/* Description Text */}
                  <span className={styles.productDescriptionTitle}>
                    {staticDescription.title}
                  </span>
                  <ArrowDownIcon
                    className={`${styles.arrowDownIcon} ${showDescription ? styles.arrowDownIconUp : ""}`}
                  />
                </div>

                {/* Container for Description Content */}
                {showDescription && (
                  <div
                    className={`${styles.productDescriptionContent} ${
                      showFullDescription
                        ? styles.productDescriptionContentFull
                        : styles.productDescriptionContentTruncated
                    }`}
                  >
                    {/* Description Text */}
                    <div
                      ref={descriptionTextRef}
                      className={`${styles.productDescriptionText} ${!showFullDescription ? styles.productDescriptionTextTruncated : ""}`}
                    >
                      <p>
                        {Array.isArray(staticDescription.content)
                          ? staticDescription.content.join(" ")
                          : staticDescription.content}
                      </p>
                    </div>

                    {/* Read more/less Buttons */}
                    {hasMoreContent && (
                      <div className={styles.productDescriptionReadMore}>
                        {
                          !showFullDescription && (
                            <button
                              className={
                                styles.productDescriptionReadMoreButton
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowFullDescription(true);
                              }}
                            >
                              Read more
                            </button>
                          )
                          // : (
                          //   <button
                          //     className={styles.productDescriptionReadMoreButton}
                          //     onClick={(e) => {
                          //       e.stopPropagation();
                          //       setShowFullDescription(false);
                          //     }}
                          //   >
                          //     Read less
                          //   </button>
                          // )
                        }
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Assurance */}
        <DeliveryAssurancePdp deliveryAssurancePdp={deliveryAssurancePdp} />

        {/* <ProdDesc
          customClass={
            variant_position?.value === "tabs"
              ? ""
              : styles.productDescMobileAcc
          }
          product={productDetails}
          config={props}
        /> */}
      </div>
      {/* {isRunningOnClient() &&
        document?.getElementById("sticky-add-to-cart") &&
        !isPageLoading &&
        !disable_cart &&
        productMeta?.sellable &&
        isSizeWrapperAvailable &&
        createPortal(
          <StickyAddToCart
            showBuyNow={enable_buy_now?.value}
            addToCartBtnRef={addToCartBtnRef}
            productMeta={productMeta}
            selectedSize={selectedSize}
            blockProps={blockProps}
            sizes={sizes}
            getProductPrice={getProductPrice}
            addProductForCheckout={addProductForCheckout}
            onSizeSelection={onSizeSelection}
            productPriceBySlug={productPriceBySlug}
            mandatoryPincode={props?.mandatory_pincode?.value}
            isSizeGuideAvailable={blockProps.size_guide && isSizeGuideAvailable}
            isMto={isMto}
            deliveryInfoProps={{
              fpi,
              isLoading: isCountryDetailsLoading,
              pincode,
              deliveryPromise: productPriceBySlug?.delivery_promise,
              selectPincodeError,
              pincodeErrorMessage,
              pincodeInput,
              isValidDeliveryLocation,
              deliveryLocation,
              isServiceabilityPincodeOnly,
              checkPincode,
              setErrorMessage,
              setPincodeErrorMessage,
              showLogo: blockProps.show_logo,
            }}
            quantityControllerProps={{
              singleItemDetails,
              show_quantity_control,
              isCartUpdating,
              cartUpdateHandler,
              currentSize,
              incrementDecrementUnit,
              minCartQuantity,
              maxCartQuantity,
            }}
          />,
          document?.getElementById("sticky-add-to-cart")
        )
      } */}
      <MoreOffers
        isOpen={showMoreOffers}
        onCloseDialog={() => setShowMoreOffers(false)}
        couponsList={coupons}
        promotionsList={promotions}
        sidebarActiveTab={sidebarActiveTab}
      />
      <SizeGuide
        isOpen={showSizeGuide}
        onCloseDialog={() => setShowSizeGuide(false)}
        customClass={styles.sizeGuide}
        productMeta={productMeta}
      />
    </>
  );
}

export const settings = {
  label: "t:resource.sections.product_description.product_description",
  props: [
    {
      type: "product",
      name: "t:resource.common.product",
      id: "product",
      label: "t:resource.common.select_a_product",
      info: "t:resource.common.product_item_display",
    },
    {
      type: "checkbox",
      id: "zoom_in",
      label: "t:resource.sections.product_description.zoom_in",
      info: "t:resource.sections.product_description.zoom_in_info",
      default: false,
    },
    {
      type: "checkbox",
      id: "enable_buy_now",
      label: "t:resource.sections.product_description.enable_buy_now",
      info: "t:resource.sections.product_description.enable_buy_now_feature",
      default: false,
    },
    {
      type: "checkbox",
      id: "show_sale_tag",
      label: "t:resource.sections.product_description.show_sale_tag",
      info: "t:resource.sections.product_description.show_sale_tag_info",
      default: true,
    },
    {
      type: "checkbox",
      id: "product_details_bullets",
      label:
        "t:resource.sections.product_description.show_bullets_in_product_details",
      default: true,
    },
    {
      type: "color",
      id: "icon_color",
      label: "t:resource.sections.product_description.play_video_icon_color",
      default: "#D6D6D6",
    },
    {
      type: "checkbox",
      id: "mandatory_pincode",
      label: "t:resource.common.mandatory_delivery_check",
      default: true,
    },
    {
      type: "radio",
      id: "variant_position",
      label: "t:resource.sections.product_description.product_detail_postion",
      default: "accordion",
      options: [
        {
          value: "accordion",
          text: "t:resource.sections.product_description.accordion_style",
        },
        {
          value: "tabs",
          text: "t:resource.sections.product_description.tab_style",
        },
      ],
    },
    {
      type: "checkbox",
      id: "show_products_breadcrumb",
      label: "t:resource.sections.product_description.show_products_breadcrumb",
      default: true,
    },
    {
      type: "checkbox",
      id: "show_category_breadcrumb",
      label: "t:resource.sections.product_description.show_category_breadcrumb",
      default: true,
    },
    {
      type: "checkbox",
      id: "show_brand_breadcrumb",
      label: "t:resource.sections.product_description.show_brand_breadcrumb",
      default: true,
    },
    {
      type: "checkbox",
      id: "first_accordian_open",
      label: "t:resource.sections.product_description.first_accordian_open",
      default: true,
    },
    {
      id: "img_resize",
      label: "Image size for Tablet/Desktop",
      type: "select",
      options: [
        {
          value: "700",
          text: "700px",
        },
        {
          value: "900",
          text: "900px",
        },
        {
          value: "1100",
          text: "1100px",
        },
        {
          value: "1300",
          text: "1300px",
        },
        {
          value: "1500",
          text: "1500px",
        },
        {
          value: "1700",
          text: "1700px",
        },
        {
          value: "2000",
          text: "2000px",
        },
      ],
      default: "700",
    },
    {
      id: "img_resize_mobile",
      label: "Image size for Mobile",
      type: "select",
      options: [
        {
          value: "300",
          text: "300px",
        },
        {
          value: "500",
          text: "500px",
        },
        {
          value: "700",
          text: "700px",
        },
        {
          value: "900",
          text: "900px",
        },
      ],
      default: "700",
    },
    {
      id: "display_mode",
      label: "Image Display Mode",
      type: "select",
      options: [
        {
          value: "carousel",
          text: "Carousel with Thumbnails",
        },
        {
          value: "vertical",
          text: "Vertical Stack",
        },
        {
          value: "vertical-with-thumbnail",
          text: "Vertical with Sidebar Thumbnails",
        },
      ],
      default: "carousel",
    },
  ],
  blocks: [
    {
      type: "product_name",
      name: "t:resource.sections.product_description.product_name",
      props: [
        {
          type: "checkbox",
          id: "show_brand",
          label: "t:resource.sections.product_description.display_brand_name",
          default: true,
        },
      ],
    },
    {
      type: "product_price",
      name: "t:resource.sections.product_description.product_price",
      props: [
        {
          type: "checkbox",
          id: "mrp_label",
          label:
            "t:resource.sections.product_description.display_mrp_label_text",
          default: true,
        },
      ],
    },
    {
      type: "product_tax_label",
      name: "t:resource.sections.product_description.product_tax_label",
      props: [
        {
          type: "text",
          id: "tax_label",
          label: "t:resource.common.price_tax_label_text",
          default: "t:resource.default_values.tax_label",
        },
      ],
    },
    {
      type: "short_description",
      name: "t:resource.sections.product_description.short_description",
      props: [],
    },
    {
      type: "product_variants",
      name: "t:resource.sections.product_description.product_variants",
      props: [],
    },
    {
      type: "seller_details",
      name: "t:resource.sections.product_description.seller_details",
      props: [
        // {
        //   type: "checkbox",
        //   id: "show_seller",
        //   label: "t:resource.common.show_seller",
        //   default: true,
        // },
      ],
    },
    {
      type: "size_wrapper",
      name: "t:resource.sections.product_description.size_container_with_action_buttons",
      props: [
        {
          type: "checkbox",
          id: "hide_single_size",
          label: "t:resource.common.hide_single_size",
          default: false,
        },
        // {
        //   type: "checkbox",
        //   id: "preselect_size",
        //   label: "t:resource.common.preselect_size",
        //   info: "t:resource.common.applicable_for_multiple_size_products",
        //   default: true,
        // },
        {
          type: "radio",
          id: "size_selection_style",
          label: "t:resource.common.size_selection_style",
          default: "dropdown",
          options: [
            { value: "dropdown", text: "t:resource.common.dropdown_style" },
            { value: "block", text: "t:resource.common.block_style" },
          ],
        },
      ],
    },
    {
      type: "size_guide",
      name: "t:resource.sections.product_description.size_guide",
      props: [],
    },
    {
      type: "custom_button",
      name: "t:resource.common.custom_button",
      props: [
        {
          type: "text",
          id: "custom_button_text",
          label: "t:resource.common.custom_button_text",
          default: "t:resource.default_values.enquire_now",
          info: "t:resource.sections.product_description.applicable_for_pdp_section",
        },
        {
          type: "url",
          id: "custom_button_link",
          label: "t:resource.common.custom_button_link",
          default: "",
        },
        {
          type: "image_picker",
          id: "custom_button_icon",
          label: "t:resource.common.custom_button_icon",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
      ],
    },
    {
      type: "pincode",
      name: "t:resource.sections.product_description.pincode",
      props: [
        {
          type: "checkbox",
          id: "show_logo",
          label: "t:resource.sections.product_description.show_brand_logo",
          default: true,
          info: "t:resource.sections.product_description.show_brand_logo_name_in_pincode_section",
        },
      ],
    },
    {
      type: "add_to_compare",
      name: "t:resource.sections.product_description.add_to_compare",
      props: [],
    },
    {
      type: "offers",
      name: "t:resource.sections.product_description.offers",
      props: [
        {
          type: "checkbox",
          id: "show_offers",
          label: "t:resource.sections.product_description.show_offers",
          default: true,
        },
      ],
    },
    {
      type: "prod_meta",
      name: "t:resource.sections.product_description.prod_meta",
      props: [
        {
          type: "checkbox",
          id: "return",
          label: "t:resource.sections.product_description.return",
          default: true,
        },
        {
          type: "checkbox",
          id: "item_code",
          label: "t:resource.sections.product_description.show_item_code",
          default: true,
        },
      ],
    },
    {
      type: "trust_markers",
      name: "t:resource.sections.product_description.trust_markers",
      props: [
        {
          type: "image_picker",
          id: "badge_logo_1",
          label: "t:resource.sections.product_description.badge_logo_1",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
        {
          type: "text",
          id: "badge_label_1",
          label: "t:resource.sections.product_description.badge_label_1",
          default: "",
        },
        {
          type: "url",
          id: "badge_url_1",
          label: "t:resource.sections.product_description.badge_url_1",
          default: "",
        },
        {
          type: "image_picker",
          id: "badge_logo_2",
          label: "t:resource.sections.product_description.badge_logo_2",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
        {
          type: "text",
          id: "badge_label_2",
          label: "t:resource.sections.product_description.badge_label_2",
          default: "",
        },
        {
          type: "url",
          id: "badge_url_2",
          label: "t:resource.sections.product_description.badge_url_2",
          default: "",
        },
        {
          type: "image_picker",
          id: "badge_logo_3",
          label: "t:resource.sections.product_description.badge_logo_3",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
        {
          type: "text",
          id: "badge_label_3",
          label: "t:resource.sections.product_description.badge_label_3",
          default: "",
        },
        {
          type: "url",
          id: "badge_url_3",
          label: "t:resource.sections.product_description.badge_url_3",
          default: "",
        },
        {
          type: "image_picker",
          id: "badge_logo_4",
          label: "t:resource.sections.product_description.badge_logo_4",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
        {
          type: "text",
          id: "badge_label_4",
          label: "t:resource.sections.product_description.badge_label_4",
          default: "",
        },
        {
          type: "url",
          id: "badge_url_4",
          label: "t:resource.sections.product_description.badge_url_4",
          default: "",
        },
        {
          type: "image_picker",
          id: "badge_logo_5",
          label: "t:resource.sections.product_description.badge_logo_5",
          default: "",
          options: { aspect_ratio: "1:1", aspect_ratio_strict_check: true },
        },
        {
          type: "text",
          id: "badge_label_5",
          label: "t:resource.sections.product_description.badge_label_5",
          default: "",
        },
        {
          type: "url",
          id: "badge_url_5",
          label: "t:resource.sections.product_description.badge_url_5",
          default: "",
        },
      ],
    },
    {
      type: "product_bundles",
      name: "Bundle Availability",
      props: [],
    },
    {
      type: "bundle_products",
      name: "Bundle Product List",
      props: [],
    },
  ],
  preset: {
    blocks: [
      { name: "t:resource.sections.product_description.product_name" },
      { name: "t:resource.sections.product_description.product_price" },
      { name: "t:resource.sections.product_description.product_tax_label" },
      { name: "t:resource.sections.product_description.short_description" },
      { name: "t:resource.sections.product_description.size_guide" },
      { name: "t:resource.common.custom_button" },
      { name: "t:resource.sections.product_description.pincode" },
      { name: "t:resource.sections.product_description.seller_details" },
      { name: "t:resource.sections.product_description.product_variants" },
      { name: "t:resource.sections.product_description.add_to_compare" },
      { name: "t:resource.sections.product_description.offers" },
      { name: "t:resource.sections.product_description.prod_meta" },
      {
        name: "t:resource.sections.product_description.size_container_with_action_buttons",
      },
    ],
  },
};

Component.serverFetch = async ({ fpi, router, props }) => {
  const isPDP = /^(?:\/[a-zA-Z-]+)?\/product\/[^/]+\/?$/i.test(router.pathname);
  const slug = isPDP ? router?.params?.slug : props?.product?.value;
  const size = isPDP ? router.filterQuery.size : "";

  if (!slug) return;

  try {
    const values = { slug };
    let sizeToSelect;
    let bundleProducts = [];
    let bundles = [];
    if (size) values.size = size;
    const query = size ? PRODUCT_DETAILS_WITH_SIZE : GET_PRODUCT_DETAILS;

    fpi.custom.setValue("isPdpSsrFetched", true);
    fpi.custom.setValue("isProductNotFound", false);

    const response = await fpi.executeGQL(query, values);
    const { product } = response.data || {};
    if (
      product == null ||
      (typeof product === "object" && Object.keys(product).length === 0)
    ) {
      fpi.custom.setValue("isProductNotFound", true);
      return response;
    }
    sizeToSelect = product?.sizes?.sizes?.find((item) => item?.value === size);
    if (!sizeToSelect) {
      // Fallback: auto-select size and call fulfillment
      const sizes = product?.sizes?.sizes || [];
      if (sizes.length > 0) {
        const isMto = product?.custom_order?.is_custom_order || false;
        const firstAvailableSize = sizes.find(
          (sizeOption) => sizeOption.quantity > 0 || isMto,
        );
        sizeToSelect = firstAvailableSize || sizes[0];

        if (sizeToSelect?.value) {
          const payload = {
            slug,
            size: sizeToSelect.value.toString(),
            pincode: "",
          };
          try {
            await fpi.executeGQL(FULFILLMENT_OPTIONS, payload);
          } catch (e) {
            console.error("FULFILLMENT_OPTIONS failed", e);
          }
        }
      }
    }

    try {
      if (sizeToSelect?.value && sizeToSelect?.is_bundle_item) {
        const bundleRes = await fpi.executeGQL(BUNDLES_BY_CHILD, {
          slug,
          size: sizeToSelect?.value,
        });
        const { data: bundleData } = bundleRes || {};
        if (bundleData?.bundlesByChild?.items) {
          bundles = bundleData.bundlesByChild.items;
        }
      }

      if (
        product.item_type === "virtual_bundle" ||
        product.item_type === "physical_bundle"
      ) {
        const bundleItemsRes = await fpi.executeGQL(BUNDLE_ITEMS, {
          slug,
        });
        const { data: bundleItemsData } = bundleItemsRes || {};
        if (bundleItemsData?.bundleItems?.items) {
          bundleProducts = bundleItemsData.bundleItems.items;
        }
      }
    } catch (error) {
      // Handle bundle fetch errors silently
    }
    fpi.custom.setValue("ssrProductInfo", {
      size: sizeToSelect,
      bundles,
      bundleProducts,
    });
    return response;
  } catch (error) {
    fpi.custom.setValue("isProductNotFound", true);
    return null;
  }
};

export default Component;
