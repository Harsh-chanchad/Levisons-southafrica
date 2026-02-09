import React, {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";
import { GET_QUICK_VIEW_PRODUCT_DETAILS } from "../../queries/plpQuery";
import { FEATURE_PRODUCT_SIZE_PRICE } from "../../queries/featureProductQuery";
import {
  useGlobalStore,
  useGlobalTranslation,
  useNavigate,
} from "fdk-core/utils";
import { LOCALITY } from "../../queries/logisticsQuery";
import { ADD_TO_CART, FULFILLMENT_OPTIONS } from "../../queries/pdpQuery";
import useCart, { fetchCartDetails } from "../cart/useCart";
import {
  useSnackbar,
  useThemeFeature,
  useDeliverPromise,
} from "../../helper/hooks";
import {
  isEmptyOrNull,
  translateDynamicLabel,
  convertUTCDateToLocalDate,
  formatLocale,
  areObjectsEqual as areObjectsEqualUtils,
  getVariantIdsObject as getVariantIdsObjectUtils,
} from "../../helper/utils";
import {
  isProductQuantityLimitReached,
  getMaxQtyMessage,
} from "../../helper/cartHelpers";

const useAddToCartModal = ({ fpi, pageConfig }) => {
  const { t } = useGlobalTranslation("translation");
  const { language, countryCode } =
    useGlobalStore(fpi.getters.i18N_DETAILS) || {};
  const locale = language?.locale ? language?.locale : "en";
  const locationDetails = useGlobalStore(fpi?.getters?.LOCATION_DETAILS);
  const pincodeDetails = useGlobalStore(fpi?.getters?.PINCODE_DETAILS);
  const { fulfillment_option } = useGlobalStore(fpi?.getters?.APP_FEATURES);
  const { isServiceabilityModalOpen = false, selectedAddress } = useGlobalStore(
    fpi?.getters?.CUSTOM_VALUE
  );
  const isOpenPending = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [productData, setProductData] = useState({
    product: {},
    productPrice: {},
  });
  const [slug, setSlug] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [currentPincode, setCurrentPincode] = useState(
    (pincodeDetails?.localityValue ?? locationDetails?.pincode) || ""
  );
  const [pincodeErrorMessage, setPincodeErrorMessage] = useState("");
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [currentFO, setCurrentFO] = useState({});
  const [fulfillmentOptions, setFulfillmentOptions] = useState([]);
  const [productVariants, setProductVariants] = useState([]);

  // Get retainedVariants from global store
  const retainedVariants = useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.retainedVariants || {};

  // Initialize utility functions
  const areObjectsEqual = useCallback(areObjectsEqualUtils, []);
  const getVariantIdsObject = useCallback(getVariantIdsObjectUtils, []);

  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const { getFormattedPromise } = useDeliverPromise({ fpi });
  const { isServiceability } = useThemeFeature({ fpi });
  const { onUpdateCartItems, isCartUpdating, cartItems } = useCart(fpi, false);
  const isMto = useMemo(
    () => productData?.product?.custom_order?.is_custom_order || false,
    [productData?.product]
  );

  const fetchProductPrice = useCallback(
    async (size, productSlug) => {
      try {
        const productPriceWithFO = await fpi.executeGQL(
          FULFILLMENT_OPTIONS,
          {
            slug: productSlug || slug,
            pincode: currentPincode || "",
            size:
              size ||
              selectedSize ||
              productData?.product?.sizes?.sizes[0]?.value,
          },
          { skipStoreUpdate: false }
        );

        const productPriceList =
          productPriceWithFO?.data?.productsPriceWithFulfillmentOption?.items ||
          [];

        const selectedProductPrice =
          productPriceList.find(
            (foItem) => foItem?.fulfillment_option?.is_default
          ) ||
          productPriceList[0] ||
          {};

        setCurrentFO(selectedProductPrice?.fulfillment_option || {});
        setFulfillmentOptions(productPriceList);

        if (isEmptyOrNull(selectedProductPrice)) {
          setPincodeErrorMessage(
            productPriceWithFO?.errors?.[0]?.message ||
            t("resource.product.product_not_serviceable")
          );
        } else {
          setPincodeErrorMessage("");
        }

        return selectedProductPrice;
      } catch (error) {
        console.error(error);
      }
    },
    [slug, currentPincode, selectedSize, productData?.product, fpi]
  );

  const compareVariants = useCallback((productVariantsData) => {
    if (!productVariantsData || !productVariantsData.length) {
      setProductVariants([]);
      fpi.custom.setValue("retainedVariants", {});
      return;
    }

    const presentVariantIds = getVariantIdsObject(productVariantsData);

    if (!Object.keys(retainedVariants)?.length) {
      // First time or no retained variants, store current variants
      fpi.custom.setValue("retainedVariants", productVariantsData);
      setProductVariants(productVariantsData);
      return;
    } else if (Object.keys(retainedVariants)?.length) {
      const retainedVariantIds = getVariantIdsObject(retainedVariants);
      const hasSameVariants = areObjectsEqual(presentVariantIds, retainedVariantIds);

      if (hasSameVariants) {
        // Variants are the same, use retained order
        setProductVariants(retainedVariants);
      } else {
        // Variants are different, update retained variants
        fpi.custom.setValue("retainedVariants", productVariantsData);
        setProductVariants(productVariantsData);
      }
    }
  }, [retainedVariants, areObjectsEqual, getVariantIdsObject, fpi]);

  const fetchProductData = useCallback(
    async (productSlug) => {
      try {
        const productDetails = await fpi.executeGQL(
          GET_QUICK_VIEW_PRODUCT_DETAILS,
          { slug: productSlug },
          { skipStoreUpdate: false }
        );

        const product = productDetails?.data?.product || {};

        // Handle variants retention
        if (product?.has_variant && product?.variants) {
          compareVariants(product.variants);
        } else {
          setProductVariants([]);
          fpi.custom.setValue("retainedVariants", {});
        }

        const isSingleSize =
          product?.sizes?.sizes?.length === 1;
        const isSizeCollapsed = pageConfig?.hide_single_size && isSingleSize;
        const preSelectFirstOfMany = true;
        if (
          isSizeCollapsed ||
          (preSelectFirstOfMany &&
            product?.sizes !== undefined)
        ) {
          const productPriceData = await fetchProductPrice(
            product?.sizes?.sizes[0]?.value,
            product?.slug
          );
          setSelectedSize(
            product?.sizes?.sizes[0]?.value
          );
          setProductData({
            productPrice: productPriceData || {},
            product: product,
          });
        } else {
          setProductData({
            productPrice: {},
            product: product,
          });
        }
        
        return product; // Return product for max quantity check
      } catch (error) {
        console.error(error);
        return null;
      }
    },
    [fetchProductPrice, fpi, compareVariants]
  );

  const handleAddToCart = useCallback(
    async (productSlug) => {
      setIsLoading(true);
      setSlug(productSlug);
      if (
        isServiceability &&
        pageConfig?.mandatory_pincode &&
        !selectedAddress
      ) {
        fpi.custom.setValue("isServiceabilityModalOpen", true);
        isOpenPending.current = true;
        await fetchProductData(productSlug);
        
        setIsLoading(false);
      } else {
        await fetchProductData(productSlug);
      
        setIsLoading(false);
        setIsOpen(true);
      }
    },
    [fetchProductData, selectedAddress, fpi, pageConfig, isServiceability]
  );

  const onSizeSelection = useCallback(
    async (sizeValue) => {
      const size = productData?.product?.sizes?.sizes?.find(
        (size) => size.value === sizeValue
      );
      if (size?.quantity === 0 && !isMto) {
        return;
      }
      setSelectedSize(sizeValue);
      setSizeError(false);

      const productPriceData = await fetchProductPrice(sizeValue);
      setProductData((prevData) => ({
        ...prevData,
        productPrice: productPriceData || {},
      }));
    },
    [isMto, fetchProductPrice]
  );

  const handleClose = useCallback(() => {
    if (!showSizeGuide) {
      setIsOpen(false);
      setIsLoading(false);
      setProductData({ product: {}, productPrice: {} });
      setSelectedSize("");
      setPincodeErrorMessage("");
      setSlug("");
      setProductVariants([]);
    }
  }, [showSizeGuide]);

  const checkPincode = useCallback(
    async (postCode, productSlug) => {
      try {
        const localityData = await fpi.executeGQL(LOCALITY, {
          locality: `pincode`,
          localityValue: `${postCode}`,
        });

        if (localityData?.data?.locality) {
          const productPriceData = await fetchProductPrice("", productSlug);

          setProductData((prevData) => ({
            ...prevData,
            productPrice: productPriceData || {},
          }));
        } else {
          setPincodeErrorMessage(
            localityData?.errors?.[0]?.message ||
            t("resource.common.address.pincode_verification_failure")
          );
        }
      } catch (error) {
        console.error(error);
      }
    },
    [fetchProductPrice, fpi]
  );

  const handleSlugChange = useCallback(
    async (productSlug) => {
      setSlug(productSlug);
      setSelectedSize("");
      await fetchProductData(productSlug, true);
    },
    [fetchProductData, currentPincode, checkPincode]
  );

  const handleViewMore = useCallback(() => {
    navigate(`/product/${productData?.product?.slug}`);
  }, [navigate, productData]);

  const updatePincode = useCallback((code) => {
    setPincodeErrorMessage("");
    setCurrentPincode(code);
  }, []);

  const handleCloseSizeGuide = useCallback((event) => {
    event?.preventDefault();
    event?.stopPropagation();
    setShowSizeGuide(false);
  }, []);

  const handleShowSizeGuide = useCallback(() => {
    setShowSizeGuide(true);
  }, []);

  const addProductForCheckout = useCallback(
    async (event, size, buyNow = false, quantity = null) => {
      if (isAddingToCart) {
        return; // Prevent multiple requests
      }
      
      // Set loading state IMMEDIATELY to prevent concurrent requests
      setIsAddingToCart(true);
      
      try {
        if (event) {
          event.stopPropagation();
        }

        if (
          pageConfig?.mandatory_pincode &&
          (currentPincode?.length !== 6 || pincodeErrorMessage.length)
        ) {
          setPincodeErrorMessage(t("resource.product.enter_valid_location"));
          return;
        }
        if (
          !pageConfig?.mandatory_pincode &&
          ((currentPincode?.length > 0 && currentPincode?.length < 6) ||
            pincodeErrorMessage.length)
        ) {
          setPincodeErrorMessage(t("resource.product.enter_valid_location"));
          return;
        }
        if (
          !pageConfig?.mandatory_pincode &&
          (!currentPincode?.length || currentPincode?.length === 6) &&
          !pincodeErrorMessage.length
        ) {
          setPincodeErrorMessage("");
        }

        if (!size) {
          setSizeError(true);
          return;
        }

        // Check max quantity limit before proceeding
        const productUid = productData?.product?.uid;
        if (productUid) {
          const isMaxQtyReached = isProductQuantityLimitReached({
            cartItems,
            productUid,
          });

          if (isMaxQtyReached) {
            showSnackbar(
              getMaxQtyMessage(t),
              "error"
            );
            return;
          }
        }

        if (productData?.productPrice !== null) {
        let finalQuantity;

        // If quantity is not provided (null/undefined), calculate based on MOQ (backward compatibility)
        if (quantity === null || quantity === undefined) {
          const moq = productData?.product?.moq || false;
          const availableQty = selectedSize?.quantity;
          if (moq) {
            finalQuantity =
              availableQty > moq?.increment_unit
                ? moq?.increment_unit
                : (moq?.minimum ?? 1);
          } else {
            finalQuantity = 1;
          }
        } else {
          // Use the explicitly passed quantity if it's valid (> 0)
          finalQuantity = quantity > 0 ? quantity : 1;
        }

        const payload = {
          buyNow,
          areaCode: currentPincode?.toString(),
          addCartRequestInput: {
            items: [
              {
                article_assignment: {
                  level: `${productData?.productPrice?.article_assignment?.level}`,
                  strategy: `${productData?.productPrice?.article_assignment?.strategy}`,
                },
                article_id: productData?.productPrice?.article_id?.toString(),
                item_id: productData?.product?.uid,
                item_size: size?.toString(),
                quantity: finalQuantity,
                seller_id: productData?.productPrice?.seller?.uid,
                store_id: productData?.productPrice?.store?.uid,
                fulfillment_option_slug: currentFO?.slug || "",
              },
            ],
          },
        };

          const outRes = await fpi.executeGQL(ADD_TO_CART, payload);
          if (outRes?.data?.addItemsToCart?.success) {
            if (!buyNow) await fetchCartDetails(fpi);
            showSnackbar(
              translateDynamicLabel(outRes?.data?.addItemsToCart?.message, t) ||
              t("resource.common.add_to_cart_success"),
              "success"
            );
            if (buyNow) {
              navigate(
                `/cart/checkout/?buy_now=true&id=${outRes?.data?.addItemsToCart?.cart?.id}`
              );
            }
          } else {
            showSnackbar(
              translateDynamicLabel(outRes?.data?.addItemsToCart?.message, t) ||
              t("resource.common.add_cart_failure"),
              "error"
            );
          }
          return outRes;
        }
      } catch (error) {
        console.error("Error in addProductForCheckout:", error);
      } finally {
        setIsAddingToCart(false);
      }
    },
    [
      pageConfig,
      currentPincode,
      pincodeErrorMessage,
      sizeError,
      productData,
      selectedSize,
      fpi,
      fetchCartDetails,
      showSnackbar,
      navigate,
      cartItems,
      t,
      handleClose,
      isAddingToCart,
    ]
  );

  const selectedItemDetails = useMemo(() => {
    let currentItemDetails = {};

    if (selectedSize) {
      const cartItemsKey = Object.keys(cartItems || {});
      const selectedItemKey = `${productData?.product?.uid}_${selectedSize}_${currentFO?.slug}_${productData?.productPrice?.store?.uid}`;

      cartItemsKey.some((item, index) => {
        const itemKeyWithoutItemIndex = item.substring(
          0,
          item.lastIndexOf("_")
        );

        if (itemKeyWithoutItemIndex === selectedItemKey) {
          currentItemDetails = { ...cartItems[item], itemIndex: index };
          return true;
        }

        return false;
      });
    }

    return currentItemDetails;
  }, [selectedSize, cartItems, productData]);

  const selectedSizeDetails = useMemo(() => {
    return productData?.product?.sizes?.sizes?.find(
      ({ value }) => selectedSize === value
    );
  }, [selectedSize]);

  const tatMessage = useMemo(() => {
    if (!productData?.productPrice?.delivery_promise) return "";
    return getFormattedPromise(productData.productPrice.delivery_promise);
  }, [
    productData?.productPrice?.delivery_promise,
    countryCode,
    getFormattedPromise,
  ]);

  const moq = productData?.product?.moq;
  const incrementDecrementUnit = moq?.increment_unit ?? 1;
  const minCartQuantity = moq?.minimum || 1;
  const maxCartQuantity = Math.min(
    moq?.maximum || Number.POSITIVE_INFINITY,
    selectedSizeDetails?.quantity || 0
  );

  const cartUpdateHandler = async (event, quantity, operation) => {
    let totalQuantity = (selectedItemDetails?.quantity || 0) + quantity;

    if (operation === "edit_item") {
      totalQuantity = quantity;
    }

    if (!isMto) {
      if (totalQuantity > maxCartQuantity) {
        totalQuantity = maxCartQuantity;
        showSnackbar(
          `${t("resource.product.max_quantity")} ${maxCartQuantity}.`,
          "error"
        );
      }

      if (totalQuantity < minCartQuantity) {
        if (operation === "edit_item") {
          totalQuantity = minCartQuantity;
          showSnackbar(
            `${t("resource.product.min_quantity")} ${minCartQuantity}.`,
            "error"
          );
        } else if (selectedItemDetails?.quantity > minCartQuantity) {
          totalQuantity = minCartQuantity;
        } else {
          totalQuantity = 0;
        }
      }
    }

    if (selectedItemDetails?.quantity !== totalQuantity) {
      onUpdateCartItems(
        event,
        selectedItemDetails,
        selectedSize,
        totalQuantity,
        selectedItemDetails?.itemIndex,
        "update_item"
      );
    }
  };

  useEffect(() => {
    setCurrentPincode(
      (pincodeDetails?.localityValue ?? locationDetails?.pincode) || ""
    );
  }, [pincodeDetails, locationDetails]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentPincode(
        (pincodeDetails?.localityValue ?? locationDetails?.pincode) || ""
      );
    }
  }, [isOpen]);

  useEffect(() => {
    if (fulfillmentOptions?.length && currentFO?.slug) {
      const currentProductPrice = fulfillmentOptions.find(
        (foItem) => foItem?.fulfillment_option?.slug === currentFO?.slug
      );

      setProductData((prevData) => ({
        ...prevData,
        productPrice: currentProductPrice || {},
      }));
    }
  }, [currentFO?.slug]);

  useEffect(() => {
    const handlePlaceSelection = async () => {
      setIsOpen(true);
      const isSingleSize = productData?.product?.sizes?.sizes?.length === 1;
      const isSizeCollapsed = pageConfig?.hide_single_size && isSingleSize;
      const preSelectFirstOfMany = pageConfig?.preselect_size;
      if (
        isSizeCollapsed ||
        (preSelectFirstOfMany && productData?.product?.sizes !== undefined)
      ) {
        const productPriceData = await fetchProductPrice(
          productData?.product?.sizes?.sizes[0]?.value,
          slug
        );
        setSelectedSize(productData?.product?.sizes?.sizes[0]?.value);
        setProductData((prevData) => ({
          ...prevData,
          productPrice: productPriceData || {},
        }));
      }
      isOpenPending.current = false;
    };
    if (
      !isServiceabilityModalOpen &&
      selectedAddress &&
      isOpenPending.current
    ) {
      handlePlaceSelection();
    }
  }, [selectedAddress, isServiceabilityModalOpen]);

  useEffect(() => {
    if (!isServiceabilityModalOpen) {
      isOpenPending.current = false;
    }
  }, [isServiceabilityModalOpen]);

  // Merge productVariants with productData
  const productDataWithVariants = useMemo(() => {
    if (!productData?.product) return productData;

    return {
      ...productData,
      product: {
        ...productData.product,
        ...(productVariants?.length ? { variants: productVariants } : {}),
      },
    };
  }, [productData, productVariants]);

  return {
    isOpen,
    isLoading,
    productData: productDataWithVariants,
    pageConfig,
    slug,
    selectedSize,
    showSizeGuide,
    sizeError,
    deliverInfoProps: useMemo(
      () => ({
        pincode: currentPincode,
        setPincode: setCurrentPincode,
        tatMessage,
        isServiceability,
        pincodeErrorMessage,
        setPincodeErrorMessage,
        availableFOCount: fulfillment_option?.count || 1,
        checkPincode,
      }),
      [
        currentPincode,
        tatMessage,
        pincodeErrorMessage,
        fulfillmentOptions,
        checkPincode,
      ]
    ),
    selectedItemDetails,
    isCartUpdating,
    cartUpdateHandler,
    maxCartQuantity,
    incrementDecrementUnit,
    minCartQuantity,
    handleClose,
    handleAddToCart,
    handleSlugChange,
    onSizeSelection,
    addProductForCheckout,
    handleViewMore,
    handleCloseSizeGuide,
    handleShowSizeGuide,
    fulfillmentOptions,
    currentFO,
    setCurrentFO,
    availableFOCount: fulfillment_option?.count || 1,
    getDeliveryPromise: getFormattedPromise,
    isAddingToCart,
  };
};

export default useAddToCartModal;
