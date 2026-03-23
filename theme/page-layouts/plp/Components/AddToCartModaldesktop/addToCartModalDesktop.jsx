import React, { useMemo, useState, useEffect, useRef } from "react";
import styles from "./addToCartModalDesktop.less";
import ImageGallery from "../image-gallery/image-gallery";
import ProductVariants from "../product-variants/product-variants";
import VerticalThumbnailSlider from "../vertical-thumbnail-slider/vertical-thumbnail-slider";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import FyButton from "../../../../components/core/fy-button/fy-button";
import DeliveryInfo from "../delivery-info/delivery-info";
import QuantityControl from "../../../../components/quantity-control/quantity-control";
import FyDropdown from "../../../../components/core/fy-dropdown/fy-dropdown-lib";
import {
    currencyFormat,
    isEmptyOrNull,
    formatLocale,
    lockBodyScroll,
    unlockBodyScroll,
    getHexForColor,
} from "../../../../helper/utils";
import { DEFAULT_COLOR_HEX_MAP } from "../../../../helper/constant";
import RadioIcon from "../../../../assets/images/radio";
import TruckIcon from "../../../../assets/images/truck-icon.svg";
import CartIcon from "../../../../assets/images/cart.svg";
import BuyNowIcon from "../../../../assets/images/buy-now.svg";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";
import RightBlackIcon from "../../../../assets/images/right-black.svg";
import {
    getProductQuantityFromCartData,
    getMaxQtyMessage,
    HARD_CODED_MAX_QTY,
} from "../../../../helper/cartHelpers";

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
    isAddingToCart = false,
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
    // Get cart data to check max quantity
    const cartData = useGlobalStore(fpi?.getters?.CART);

    const { button_options, disable_cart, show_price, show_quantity_control } =
        globalConfig;

    const { media, name, short_description, variants, sizes, brand } = product;

    const colorHexMap = useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.colorHexMap || DEFAULT_COLOR_HEX_MAP;
    const hasColorVariant = variants?.some((v) => v.display_type === "color");
    const primaryColor = product.attributes?.primary_color;
    const isAvailable = product.attributes?.is_available;
    const hex = product.attributes?.primary_color_hex;
    const variantsToRender = !hasColorVariant && primaryColor && isAvailable
      ? [
          ...(variants || []),
          {
            display_type: "color",
            header:"Colors",
            key:"primary_color",
            items: [{ uid: product.uid, slug: product.slug, color: getHexForColor(colorHexMap, primaryColor?.toUpperCase(), hex), color_name: primaryColor, is_available: isAvailable }],
          },
        ]
      : variants;

    const isMto = product?.custom_order?.is_custom_order || false;
    const { price_per_piece } = productPrice;

    // const isSizeSelectionBlock = pageConfig?.size_selection_style === "block";
    const isSizeSelectionBlock = true;
    const isSingleSize = sizes?.sizes?.length === 1;
    const isSizeCollapsed = pageConfig?.hide_single_size && isSingleSize;
    const preSelectFirstOfMany = pageConfig?.preselect_size;
    const [selectedQuantity, setSelectedQuantity] = useState(1);
    const [showMaxQtyExceededError, setShowMaxQtyExceededError] = useState(false);
    const [isErrorExiting, setIsErrorExiting] = useState(false);
    const prevErrorStateRef = useRef(false);

    // Calculate max quantity restrictions (per selected size)
    const productUid = product?.uid;
    const currentCartQuantity = useMemo(() => {
        if (!productUid) return 0;
        return getProductQuantityFromCartData(
            cartData,
            productUid,
            selectedSize
        );
    }, [productUid, cartData, selectedSize]);

    // Calculate remaining quantity that can be added for this size
    const remainingMaxQty = useMemo(() => {
        return Math.max(0, HARD_CODED_MAX_QTY - currentCartQuantity);
    }, [currentCartQuantity]);

    // Check if adding selectedQuantity would exceed max quantity
    const wouldExceedMaxQty = useMemo(() => {
        if (!productUid || isMto) return false;
        const totalAfterAdd = currentCartQuantity + selectedQuantity;
        return totalAfterAdd > HARD_CODED_MAX_QTY;
    }, [currentCartQuantity, selectedQuantity, productUid, isMto]);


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

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const productImages = slug && media?.length ? media : [
        {
            alt: "image",
            type: "image",
            url: "https://hdn-1.fynd.com/company/884/applications/000000000000000000000001/theme/pictures/free/original/theme-image-1623307821127.png",
        },
    ];

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [productImages]);

    // Reset selectedQuantity when product changes or size changes
    useEffect(() => {
        setSelectedQuantity(minCartQuantity || 1);
        setShowMaxQtyExceededError(false);
        setIsErrorExiting(false);
        prevErrorStateRef.current = false;
    }, [slug, selectedSize, minCartQuantity]);

    // Handle exit animation for error message
    useEffect(() => {
        if (showMaxQtyExceededError) {
            setIsErrorExiting(false);
            prevErrorStateRef.current = true;
        } else if (prevErrorStateRef.current && !showMaxQtyExceededError) {
            // Only start exit animation if error was previously showing
            prevErrorStateRef.current = false;
            setIsErrorExiting(true);
            const timer = setTimeout(() => {
                setIsErrorExiting(false);
            }, 300); // Match animation duration
            return () => clearTimeout(timer);
        }
    }, [showMaxQtyExceededError]);

    const handleImageSelect = (index) => {
        setCurrentImageIndex(index);
    };

    const handleDecrementQuantity = (e) => {
        e.stopPropagation();
        e.preventDefault();
        const newQty = Math.max(
            minCartQuantity || 1,
            selectedQuantity - incrementDecrementUnit
        );
        setSelectedQuantity(newQty);
    };

    const handleIncrementQuantity = (e) => {
        e.stopPropagation();
        e.preventDefault();
        const newQty = selectedQuantity + incrementDecrementUnit;
        if (newQty < minCartQuantity) {
            setSelectedQuantity(minCartQuantity);
        } else {
            setSelectedQuantity(newQty);
        }
    };

    const handleInputQuantityChange = (e, quantity) => {
        e?.stopPropagation();
        e?.preventDefault();
        // QuantityControl passes (event, quantity) on blur
        const inputValue = quantity !== undefined ? quantity : (parseInt(e?.target?.value, 10) || minCartQuantity || 1);
        
        if (inputValue < minCartQuantity) {
            setSelectedQuantity(minCartQuantity);
        } else {
            setSelectedQuantity(inputValue);
        }
    };

    // Handle add to cart with max quantity check
    const handleAddToCart = (e) => {
        if (isAddingToCart || isCartUpdating) return; // Prevent multiple clicks
        
        if (wouldExceedMaxQty) {
            // Set quantity to remaining allowed quantity (maxQty - currentCartQuantity)
            const allowedQuantity = Math.max(minCartQuantity || 1, remainingMaxQty);
            setSelectedQuantity(allowedQuantity);
            setShowMaxQtyExceededError(true);
            setTimeout(() => setShowMaxQtyExceededError(false), 5000);
            return;
        }
        setShowMaxQtyExceededError(false);
        addProductForCheckout(
            e,
            selectedSize,
            false,
            selectedQuantity
        );
    };


    return (
        <div className={styles.productDescContainer}>
            <div className={styles.left}>
                <VerticalThumbnailSlider
                    images={productImages}
                    currentIndex={currentImageIndex}
                    onImageSelect={handleImageSelect}
                    globalConfig={globalConfig}
                />
                <div className={styles.imgWrap}>
                    <ImageGallery
                        key={slug}
                        images={productImages}
                        product={product}
                        globalConfig={globalConfig}
                        hiddenDots={true}
                        slideTabCentreNone={true}
                        hideImagePreview={true}
                        isArrowsVisible={false}
                        controlledImageIndex={currentImageIndex}
                        onImageIndexChange={setCurrentImageIndex}
                    />
                </div>
            </div>
            <div className={styles.right}>
                <div className={styles.productInfo}>
                    <div className={styles.product}>
                        <div className={styles.crossIcon} onClick={handleClose}>
                            <SvgWrapper svgSrc="cross-black" />
                        </div>

                        {/* ---------- Product Name ----------  */}
                        <h1 className={styles.product__title}>{slug && name}</h1>
                        <div className={styles.product__brand}>{brand?.name}</div>

                        {/* ---------- Product Price ---------- */}
                        {show_price && sizes?.sellable && (
                            <div className={styles.product__price}>
                                <h4
                                    className={`${styles["product__price--effective"]} ${sizes?.discount ? styles["product__price--effective--discount"] : ""}`}
                                >
                                    {getProductPrice("effective")}
                                </h4>
                                <div className={styles.mrpStrike}>
                                    {getProductPrice("effective") !==
                                        getProductPrice("marked") && (
                                            <span
                                                className={
                                                    styles["product__price--marked"]
                                                }
                                            >
                                                {getProductPrice("marked")}
                                            </span>
                                        )}
                                </div>
                                {sizes?.discount && (
                                    <span
                                        className={
                                            styles["product__price--discount"]
                                        }
                                    >
                                        {sizes?.discount}
                                    </span>
                                )}
                            </div>
                        )}
                        {/* ---------- Product Tax Label ---------- */}
                        {/* {pageConfig?.tax_label && show_price && sizes?.sellable && (
                            <div className={styles.taxLabel}>({pageConfig?.tax_label})</div>
                        )} */}

                        {/* ---------- Short Description ----------  */}
                        {/* {short_description?.length > 0 && (
                            <p
                                className={`${styles.b2} ${styles.fontBody} ${styles.shortDescription}`}
                            >
                                {slug && short_description}
                            </p>
                        )} */}


                        {/* ---------- Size Container ---------- */}
                        {isSizeSelectionBlock && !isSizeCollapsed && (
                            <div className={`${styles.sizeSelection} mt-[20px] flex flex-col gap-[8px]`}>
                                <div className={`${styles.sizeHeaderContainer} flex justify-between items-center`}>
                                    <p>
                                        <span className="font-poppins font-normal text-[14.5px] leading-[20.71px] tracking-[0%] text-[#222222]">
                                            {t("resource.common.size")}
                                            {/* {Boolean(selectedSize) &&
                                                `${t("resource.common.size")} (${selectedSize})`} */}
                                        </span>
                                    </p>
                                    {pageConfig?.show_size_guide &&
                                        // isSizeGuideAvailable() &&
                                        sizes?.sellable && (
                                            <FyButton
                                                variant="text"
                                                onClick={handleShowSizeGuide}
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

                                <div className={styles.sizeSelection__wrapper}>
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
                                            onClick={() => onSizeSelection(size?.value)}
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
                        )}
                        {/* ---------- Size Dropdown And Action Buttons ---------- */}
                        {/* {!isSizeSelectionBlock && !isSizeCollapsed && (
                            <div className={styles.sizeCartContainer}>
                                <FyDropdown
                                    options={sizes?.sizes || []}
                                    value={selectedSize}
                                    onChange={onSizeSelection}
                                    placeholder={t("resource.common.select_size_caps")}
                                    valuePrefix={`${t("resource.common.size")}:`}
                                    dataKey="value"
                                    containerClassName={styles.dropdownContainer}
                                    dropdownListClassName={styles.dropdown}
                                    valueClassName={styles.sizeValue}
                                    disabledOptions={disabledSizeOptions}
                                    disabledOptionClassName={styles.disabledOption}
                                    disableSearch={true}
                                />
                                {pageConfig?.show_size_guide &&
                                    // isSizeGuideAvailable() &&
                                    sizes?.sellable && (
                                        <FyButton
                                            variant="text"
                                            onClick={handleShowSizeGuide}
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
                        )} */}
                        {sizeError && (
                            <div className={styles.sizeError}>
                                {t("resource.product.please_select_size")}
                            </div>
                        )}
                        {/* {sizes?.sellable && selectedSize && (
                            <DeliveryInfo {...deliverInfoProps} />
                        )} */}




                        {/* ---------- Product Variants ----------  */}
                        {slug && variantsToRender?.length > 0 && (
                            <ProductVariants
                                product={product}
                                variants={variantsToRender}
                                currentSlug={slug}
                                globalConfig={globalConfig}
                                preventRedirect
                                setSlug={handleSlugChange}
                            />
                        )}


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


                    </div>
                    {/* ---------- Buy Now and Add To Cart ---------- */}
                    <div className={`${styles.actionButtons} flex flex-col justify-between items-start gap-[33px]`}>
                        {true && sizes?.sellable && (
                            <>
                                {true && (
                                    <>
                                        <div className="flex flex-col items-start gap-[10px]">
                                            <div className="flex items-center">
                                                <span className="text-[14.5px] leading-[21.75px] !font-normal font-poppins tracking-[0%] text-[#222222]">Quantity:</span>
                                            </div>
                                            <QuantityControl
                                                isCartUpdating={isCartUpdating}
                                                count={selectedQuantity}
                                                onDecrementClick={handleDecrementQuantity}
                                                onIncrementClick={handleIncrementQuantity}
                                                onQtyChange={handleInputQuantityChange}
                                                maxCartQuantity={maxCartQuantity}
                                                minCartQuantity={minCartQuantity}
                                                containerClassName={styles.qtyContainer}
                                                inputClassName={styles.inputContainer}
                                            />
                                        </div>

                                        {/* Max quantity error message */}
                                        {(showMaxQtyExceededError || isErrorExiting) && (
                                            <div className={`${styles.maxQtyErrorContainer} ${isErrorExiting ? styles.maxQtyErrorContainerExiting : ''}`}>
                                                <span className={styles.maxQtyErrorText}>
                                                    {getMaxQtyMessage(t)}
                                                </span>
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            className={`${styles.addToCartButton} text-[14.5px] leading-[21.75px] !font-normal font-poppins tracking-[0%] text-[#222222]`}
                                            onClick={handleAddToCart}
                                            disabled={isAddingToCart || isCartUpdating}
                                        >
                                            {isAddingToCart ? "Adding..." : "Add to Cart"}
                                        </button>
                                        <div className="text-[14.5px] leading-[19.2px] !font-norma tracking-normal 
                                        font-poppins text-[#0f0f0f] underline flex justify-center items-center gap-[5px] cursor-pointer">
                                            <span onClick={handleViewMore}>
                                                {t("resource.product.view_full_details")}
                                            </span>
                                            <RightBlackIcon
                                            />
                                        </div>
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
                            <FyButton variant="outlined" disabled size="medium">
                                {t("resource.common.product_not_available")}
                            </FyButton>
                        )}
                    </div>
                </div>
            </div >
        </div >
    );
};

const FullfillmentOption = ({
    foItem,
    fulfillmentOptions,
    currentFO,
    setCurrentFO,
    getDeliveryPromise,
}) => {
    const formattedPromise = getDeliveryPromise(foItem?.delivery_promise);
    return (
        <div
            className={styles.fulfillmentOption}
            onClick={() => setCurrentFO(foItem?.fulfillment_option || {})}
        >
            {fulfillmentOptions.length === 1 ? (
                <TruckIcon className={styles.fulfillmentOption} />
            ) : (
                <RadioIcon
                    checked={foItem?.fulfillment_option?.slug === currentFO?.slug}
                />
            )}

            <div className={styles.foDetails}>
                {!!formattedPromise && (
                    <p className={styles.promiseLabel}>{formattedPromise}</p>
                )}
                <p className={styles.foLabel}>{foItem?.fulfillment_option?.name}</p>
            </div>
        </div>
    );
};

export default AddToCart;
