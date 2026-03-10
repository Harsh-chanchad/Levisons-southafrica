import React, { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { FDKLink } from "fdk-core/components";
import { useGlobalStore, useFPI, useGlobalTranslation } from "fdk-core/utils";
import Slider from "react-slick";
import ProductCard from "../components/product-card/product-card";
import styles from "../styles/sections/collection-slideshow.less";
import FyImage from "../components/core/fy-image/fy-image";
import { FEATURED_COLLECTION } from "../queries/collectionsQuery";
// import { getProductImgAspectRatio } from "../helper/utils";
import useLocaleDirection from "../helper/hooks/useLocaleDirection";
import Strip from "../components/Strip/strip";
import SvgWrapper from "../components/core/svgWrapper/SvgWrapper";
import SliderRightIcon from "../assets/images/glide-arrow-right.svg";
import SliderLeftIcon from "../assets/images/glide-arrow-left.svg";
import SliderDots from "../components/slider-dots/slider-dots";
import useAddToCartModal from "../page-layouts/plp/useAddToCartModal";
import { isRunningOnClient } from "../helper/utils";

import { useViewport } from "../helper/hooks";
const Modal = React.lazy(
    () => import("../components/core/modal/modal")
);
const AddToCartModalDesktop = React.lazy(
    () =>
        import(
            "../page-layouts/plp/Components/AddToCartModaldesktop/addToCartModalDesktop"
        )
);
const SizeGuide = React.lazy(
    () =>
        import(
            "../page-layouts/plp/Components/size-guide/size-guide"
        )
);

export function Component({ props, globalConfig }) {
    const fpi = useFPI();
    const { t } = useGlobalTranslation("translation");
    const CONFIGURATION = useGlobalStore(fpi.getters.CONFIGURATION);
    const listingPrice =
        CONFIGURATION?.app_features?.common?.listing_price?.value || "range";

    // Extract values from props
    const titleValue = props?.title?.value ?? "";
    const subtitleValue = props?.subtitle?.value ?? "";
    const buttonTextValue = props?.button_text?.value ?? "";
    const buttonLinkValue = props?.button_link?.value ?? "";
    const sliderTextValue = props?.slider_text?.value ?? "";
    const isTablet = useViewport(0, 768);


    const columnCount = {
        desktop: 4,
        tablet: 3,
        mobile: 2,
    };

    // Handle image_picker - could be string URL or object with url property (Desktop)
    const bannerImageProp = props?.banner_image;
    const bannerValue = useMemo(() => {
        if (!bannerImageProp) return "";
        if (typeof bannerImageProp?.value === "string" && bannerImageProp.value) {
            return bannerImageProp.value;
        }
        if (bannerImageProp?.value && typeof bannerImageProp.value === "object") {
            return (
                bannerImageProp.value?.url ||
                bannerImageProp.value?.secure_url ||
                bannerImageProp.value?.src ||
                bannerImageProp.value?.original ||
                ""
            );
        }
        return "";
    }, [bannerImageProp]);

    // Handle mobile image_picker - could be string URL or object with url property (Mobile)
    const mobileBannerImageProp = props?.mobile_image;
    const mobileBannerValue = useMemo(() => {
        if (!mobileBannerImageProp) return "";
        if (typeof mobileBannerImageProp?.value === "string" && mobileBannerImageProp.value) {
            return mobileBannerImageProp.value;
        }
        if (mobileBannerImageProp?.value && typeof mobileBannerImageProp.value === "object") {
            return (
                mobileBannerImageProp.value?.url ||
                mobileBannerImageProp.value?.secure_url ||
                mobileBannerImageProp.value?.src ||
                mobileBannerImageProp.value?.original ||
                ""
            );
        }
        return "";
    }, [mobileBannerImageProp]);

    const collectionValue = props?.collection?.value ?? "";
    const maxCountValue = Number(props?.max_count?.value ?? 10);
    const isWishlistIconValue = props?.show_wishlist_icon?.value ?? false;
    const sliderRef = useRef(null);
    const sliderRefMobile = useRef(null);
    const { isRTL } = useLocaleDirection();
    const customValues = useGlobalStore(fpi?.getters?.CUSTOM_VALUE);

    // Get collection data
    const getGallery =
        customValues?.[`collectionSlideshowData-${collectionValue}`]?.data
            ?.collection?.products?.items ?? [];

    // Initialize isLoading: false if data exists (from SSR), true if collection exists but no data
    const [isLoading, setIsLoading] = useState(() => {
        if (!collectionValue) return false;
        const existingData = customValues?.[`collectionSlideshowData-${collectionValue}`]?.data;
        return !existingData;
    });
    const [currentSlide, setCurrentSlide] = useState(0);
    const [currentSlideMobile, setCurrentSlideMobile] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const slug =
        customValues?.[`collectionSlideshowData-${collectionValue}`]?.data
            ?.collection?.slug ?? collectionValue ?? "";

    // Slice products based on max_count
    const productsToShow = useMemo(() => {
        if (!getGallery || getGallery.length === 0) return [];
        return getGallery.slice(0, maxCountValue);
    }, [getGallery, maxCountValue]);

    // Fetch collection data
    useEffect(() => {
        if (collectionValue) {
            // Only set loading if data doesn't already exist
            const existingData = customValues?.[`collectionSlideshowData-${collectionValue}`]?.data;
            
            if(!!existingData){
                setIsLoading(false);
                return;
            }
            if (!existingData) {
                setIsLoading(true);
            }
            setCurrentSlide(0); // Reset slide when collection changes
            setCurrentSlideMobile(0); // Reset mobile slide when collection changes
            const payload = {
                slug: collectionValue,
                first: 20,
                pageNo: 1,
            };
            fpi.executeGQL(FEATURED_COLLECTION, payload)
                .then((res) => {
                    setIsLoading(false);
                    return fpi.custom.setValue(
                        `collectionSlideshowData-${collectionValue}`,
                        res
                    );
                })
                .catch(() => {
                    setIsLoading(false);
                });
        }
    }, [collectionValue, fpi, customValues]);

    // Handler for after change (keep state in sync with slick, incl. swipe)
    const handleAfterChange = (index) => {
        // react-slick can sometimes emit fractional indices; normalize & clamp
        const total = productsToShow?.length || 0;
        const normalized = Math.min(
            Math.max(Math.round(index), 0),
            Math.max(total - 1, 0)
        );
        setCurrentSlide(normalized);
    };

    // Handler for mobile slider before change - immediate update
    const handleBeforeChangeMobile = React.useCallback((oldIndex, newIndex) => {
        setIsDragging(true);
        // Update currentSlide immediately for responsive UI
        if (newIndex !== undefined) {
            const roundedIndex = Math.round(newIndex);
            setCurrentSlideMobile(roundedIndex);
        }
    }, []);

    // Handler for mobile slider after change
    const handleAfterChangeMobile = React.useCallback((index) => {
        // Round to nearest integer to handle fractional indices from swipeToSlide
        const roundedIndex = Math.round(index);
        setCurrentSlideMobile(roundedIndex);
        setTimeout(() => {
            setIsDragging(false);
        }, 100);
    }, []);

    // Image sources for banner
    function getBannerImgSrcSet() {
        if (globalConfig?.img_hd) {
            return [];
        }
        return [
            { breakpoint: { min: 1728 }, width: 1691 },
            { breakpoint: { min: 1512 }, width: 1487 },
            { breakpoint: { min: 1296 }, width: 1282 },
            { breakpoint: { min: 1080 }, width: 1069 },
            { breakpoint: { min: 900 }, width: 897 },
            { breakpoint: { min: 720 }, width: 720 },
            { breakpoint: { min: 540 }, width: 540 },
            { breakpoint: { min: 360 }, width: 360 },
            { breakpoint: { min: 180 }, width: 360 },
        ];
    }

    // Product image sources
    const productImgSrcSet = useMemo(() => {
        if (globalConfig?.img_hd) {
            return [];
        }
        return [
            { breakpoint: { min: 481 }, width: 300 },
            { breakpoint: { max: 480 }, width: 300 },
        ];
    }, [globalConfig?.img_hd]);

    // Desktop slider configuration - using custom arrows with conditional visibility
    const sliderConfig = useMemo(
        () => ({
            speed: 500,
            slidesToShow: 1,
            slidesToScroll: 1,
            infinite: false,
            swipeToSlide: true,
            pauseOnHover: true,
            cssEase: "linear",
            arrows: false, // We'll use custom arrows with conditional visibility
            dots: productsToShow?.length > 1, // Show dots when there are multiple products
            adaptiveHeight: false, // Disabled to prevent height: 0 issue
            afterChange: (index) => {
                handleAfterChange(index);
            },
            rtl: isRTL,
            responsive: [
                {
                    breakpoint: 768,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 1,
                        infinite: false,
                        adaptiveHeight: false, // Ensure it's disabled in responsive too
                        dots: false, // Hide dots on tablet and below
                    },
                },
                {
                    breakpoint: 600,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 1,
                        infinite: false,
                        adaptiveHeight: false,
                        dots: false,
                    },
                },
                {
                    breakpoint: 480,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1,
                        infinite: false,
                        adaptiveHeight: false,
                        dots: false,
                    },
                },
            ],
        }),
        [isRTL, productsToShow?.length]
    );

    // Mobile slider configuration - carousel type with centerMode and responsive breakpoints
    const sliderConfigMobile = useMemo(
        () => ({
            speed: 500,
            slidesToShow: 1.23,
            slidesToScroll: 1,
            infinite: false,
            swipeToSlide: true,
            swipe: true,
            draggable: true,
            touchMove: true,
            touchThreshold: 5,
            pauseOnHover: false,
            cssEase: "linear",
            arrows: false,
            dots: false,
            centerMode: false,
            centerPadding: "20px",
            adaptiveHeight: false,
            beforeChange: handleBeforeChangeMobile,
            afterChange: handleAfterChangeMobile,
            rtl: isRTL,
            responsive: [
                {
                    breakpoint: 768,
                    settings: {
                        arrows: false,
                        dots: false,
                        slidesToShow: 3,
                        slidesToScroll: 1,
                    },
                },
                {
                    breakpoint: 500,
                    settings: {
                        dots: false,
                        arrows: false,
                        slidesToShow: 1.2,
                        slidesToScroll: 1,
                        infinite: false,
                        centerMode: false,
                        centerPadding: "0px",
                    },
                },
            ],
        }),
        [productsToShow?.length, isRTL, handleBeforeChangeMobile, handleAfterChangeMobile]
    );

    const collectionLink = slug ? `/collection/${slug}` : buttonLinkValue || "#";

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
        handleAddToCart,
        isOpen: isAddToCartOpen,
        showSizeGuide,
        handleCloseSizeGuide,
        ...restAddToModalProps
    } = addToCartModalProps;



    return (
        <>
            <section className={styles.collectionSlideshowSection}>
                <div className={styles.collectionSlideshowContainer}>
                    <div className={styles.subContainer}>
                        <h1 className={styles.title}> {titleValue}</h1>
                        <h2 className={styles.subtitle}>{subtitleValue}</h2>
                        <FDKLink to={collectionLink} className={styles.buttonLink}>
                            {buttonTextValue}
                        </FDKLink>
                    </div>

                    <div className={styles.bannerContainer}>
                        <div className={styles.collectionItemContainer}>
                            <div className={styles.collectionItemContent}>

                                <h2 className={styles.aboveSliderText}>{sliderTextValue}</h2>
                                <Strip />
                            </div>

                            <div className={styles.productSliderWrapper}>
                                {isLoading ? (
                                    <div className={styles.loadingState}>
                                        {t("resource.common.loading") || "Loading..."}
                                    </div>
                                ) : productsToShow?.length > 0 ? (
                                    <>
                                        {!isRunningOnClient() ? (
                                            <>
                                                {/* SSR: same UI as client – one slide, same wrappers and classes */}
                                                <div className={styles.desktopSliderContainer}>
                                                    <div className={styles.productSliderContainer}>
                                                        <div className={`${styles.productSlider} ${styles.productSliderSsr}`}>
                                                            {productsToShow.map((product, index) => (
                                                                <div key={product?.uid || index} className={styles.sliderItem}>
                                                                    <FDKLink
                                                                        action={{
                                                                            ...(product?.action || {}),
                                                                            page: {
                                                                                ...(product?.action?.page || {}),
                                                                                query: {
                                                                                    ...(product?.action?.page?.query || {}),
                                                                                    ...(product?.sizes && { size: product?.sizes[0] }),
                                                                                },
                                                                            },
                                                                        }}
                                                                        state={{
                                                                            product: {
                                                                                ...product,
                                                                                sizes: { sellable: product?.sellable, sizes: product?.sizes },
                                                                            },
                                                                        }}
                                                                        className={styles.productCardLink}
                                                                    >
                                                                        <ProductCard
                                                                            product={product}
                                                                            listingPrice={listingPrice}
                                                                            isSaleBadge={true}
                                                                            showBadge={true}
                                                                            columnCount={columnCount}
                                                                            isWishlistIcon={isWishlistIconValue}
                                                                            isPrice={globalConfig?.show_price}
                                                                            aspectRatio={0.8}
                                                                            mobileAspectRatio={0.8}
                                                                            imagePlaceholder={""}
                                                                            showAddToCart={true}
                                                                            imgSrcSet={productImgSrcSet}
                                                                            isSlider={true}
                                                                            customClass={[]}
                                                                            isAutoplay={true}
                                                                            isAutoplaySlider={true}
                                                                            showImageArrows={false}
                                                                            handleDesktopModal={handleAddToCart}
                                                                            showColorVariants={globalConfig?.show_color_variants}
                                                                        />
                                                                    </FDKLink>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className={styles.mobileSliderContainer}>
                                                    <div className={`${styles.productSliderMobile} ${styles.productSliderSsr}`}>
                                                        {productsToShow.map((product, index) => (
                                                            <div key={product?.uid || index} className={styles.sliderItemMobile}>
                                                                <FDKLink
                                                                    action={{
                                                                        ...(product?.action || {}),
                                                                        page: {
                                                                            ...(product?.action?.page || {}),
                                                                            query: {
                                                                                ...(product?.action?.page?.query || {}),
                                                                                ...(product?.sizes && { size: product?.sizes[0] }),
                                                                            },
                                                                        },
                                                                    }}
                                                                    state={{
                                                                        product: {
                                                                            ...product,
                                                                            sizes: { sellable: product?.sellable, sizes: product?.sizes },
                                                                        },
                                                                    }}
                                                                    className={styles.productCardLink}
                                                                >
                                                                    <ProductCard
                                                                        product={product}
                                                                        listingPrice={listingPrice}
                                                                        isSaleBadge={true}
                                                                        showBadge={true}
                                                                        columnCount={columnCount}
                                                                        isWishlistIcon={isWishlistIconValue}
                                                                        isPrice={globalConfig?.show_price}
                                                                        aspectRatio={0.8}
                                                                        imagePlaceholder={""}
                                                                        showAddToCart={true}
                                                                        mobileAspectRatio={0.8}
                                                                        imgSrcSet={productImgSrcSet}
                                                                        isSlider={true}
                                                                        customClass={[]}
                                                                        isAutoplay={true}
                                                                        isAutoplaySlider={true}
                                                                        showImageArrows={false}
                                                                        handleDesktopModal={handleAddToCart}
                                                                        showColorVariants={globalConfig?.show_color_variants}
                                                                    />
                                                                </FDKLink>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className={styles.desktopSliderContainer}>
                                                    <div className={styles.productSliderContainer}>
                                                        {productsToShow.length > 1 && (
                                                            <button
                                                                className={styles.customPrevBtn}
                                                                onClick={() => {
                                                                    if (!sliderRef.current) return;
                                                                    const prevIndex = Math.max(currentSlide - 1, 0);
                                                                    setCurrentSlide(prevIndex);
                                                                    sliderRef.current.slickGoTo(prevIndex);
                                                                }}
                                                                aria-label="Previous"
                                                                disabled={currentSlide === 0}
                                                            >
                                                                <SliderLeftIcon />
                                                            </button>
                                                        )}

                                                        <Slider {...sliderConfig} ref={sliderRef} className={styles.productSlider}>
                                                            {productsToShow.map((product, index) => (
                                                                <div key={product?.uid || index} className={styles.sliderItem}>
                                                                    <FDKLink
                                                                        action={{
                                                                            ...(product?.action || {}),
                                                                            page: {
                                                                                ...(product?.action?.page || {}),
                                                                                query: {
                                                                                    ...(product?.action?.page?.query || {}),
                                                                                    ...(product?.sizes && { size: product?.sizes[0] }),
                                                                                },
                                                                            },
                                                                        }}
                                                                        state={{
                                                                            product: {
                                                                                ...product,
                                                                                sizes: { sellable: product?.sellable, sizes: product?.sizes },
                                                                            },
                                                                        }}
                                                                        className={styles.productCardLink}
                                                                    >
                                                                        <ProductCard
                                                                            product={product}
                                                                            listingPrice={listingPrice}
                                                                            isSaleBadge={true}
                                                                            showBadge={true}
                                                                            columnCount={columnCount}
                                                                            isWishlistIcon={isWishlistIconValue}
                                                                            isPrice={globalConfig?.show_price}
                                                                            aspectRatio={0.8}
                                                                            mobileAspectRatio={0.8}
                                                                            imagePlaceholder={""}
                                                                            showAddToCart={true}
                                                                            imgSrcSet={productImgSrcSet}
                                                                            isSlider={true}
                                                                            customClass={[]}
                                                                            isAutoplay={true}
                                                                            isAutoplaySlider={true}
                                                                            showImageArrows={false}
                                                                            handleDesktopModal={handleAddToCart}
                                                                            showColorVariants={globalConfig?.show_color_variants}
                                                                        />
                                                                    </FDKLink>
                                                                </div>
                                                            ))}
                                                        </Slider>
                                                        {productsToShow.length > 1 && (
                                                            <button
                                                                className={styles.customNextBtn}
                                                                onClick={() => {
                                                                    if (!sliderRef.current) return;
                                                                    const lastIndex = Math.max(productsToShow.length - 1, 0);
                                                                    const nextIndex = Math.min(currentSlide + 1, lastIndex);
                                                                    setCurrentSlide(nextIndex);
                                                                    sliderRef.current.slickGoTo(nextIndex);
                                                                }}
                                                                aria-label="Next"
                                                                disabled={currentSlide === productsToShow.length - 1}
                                                            >
                                                                <SliderRightIcon />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className={styles.mobileSliderContainer}>
                                                    <Slider {...sliderConfigMobile} ref={sliderRefMobile} className={styles.productSliderMobile}>
                                                        {productsToShow.map((product, index) => (
                                                            <div key={product?.uid || index} className={styles.sliderItemMobile}>
                                                                <FDKLink
                                                                    action={{
                                                                        ...(product?.action || {}),
                                                                        page: {
                                                                            ...(product?.action?.page || {}),
                                                                            query: {
                                                                                ...(product?.action?.page?.query || {}),
                                                                                ...(product?.sizes && { size: product?.sizes[0] }),
                                                                            },
                                                                        },
                                                                    }}
                                                                    state={{
                                                                        product: {
                                                                            ...product,
                                                                            sizes: { sellable: product?.sellable, sizes: product?.sizes },
                                                                        },
                                                                    }}
                                                                    className={styles.productCardLink}
                                                                >
                                                                    <ProductCard
                                                                        product={product}
                                                                        listingPrice={listingPrice}
                                                                        isSaleBadge={true}
                                                                        showBadge={true}
                                                                        columnCount={columnCount}
                                                                        isWishlistIcon={isWishlistIconValue}
                                                                        isPrice={globalConfig?.show_price}
                                                                        aspectRatio={0.8}
                                                                        imagePlaceholder={""}
                                                                        showAddToCart={true}
                                                                        mobileAspectRatio={0.8}
                                                                        imgSrcSet={productImgSrcSet}
                                                                        isSlider={true}
                                                                        customClass={[]}
                                                                        isAutoplay={true}
                                                                        isAutoplaySlider={true}
                                                                        showImageArrows={false}
                                                                        handleDesktopModal={handleAddToCart}
                                                                        showColorVariants={globalConfig?.show_color_variants}
                                                                    />
                                                                </FDKLink>
                                                            </div>
                                                        ))}
                                                    </Slider>
                                                </div>
                                                {productsToShow?.length > 1 && (
                                                    <div className={styles.sliderDotsWrapper}>
                                                        <SliderDots
                                                            currentSlide={currentSlideMobile}
                                                            totalSlides={productsToShow.length}
                                                            onDotClick={(index) => {
                                                                sliderRefMobile.current?.slickGoTo(index);
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <div className={styles.emptyState}>
                                        {t("resource.common.no_products") || "No products available"}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className={styles.bannerImageContainer}>
                            {/* Desktop Banner Image - hidden on mobile */}
                            <FDKLink to={collectionLink} className={styles.bannerImageLink}>
                                <FyImage
                                    src={bannerValue || ""}
                                    sources={getBannerImgSrcSet()}
                                    aspectRatio={0.97}
                                    mobileAspectRatio={1.06}
                                    globalConfig={globalConfig}
                                    customClass={`${styles.bannerImage} ${styles.desktopBannerImage}`}
                                />
                            </FDKLink>
                            {/* Mobile Banner Image - hidden on desktop */}
                            <FDKLink to={collectionLink} className={styles.bannerImageLink}>
                                <FyImage
                                    src={mobileBannerValue || bannerValue || ""}
                                    sources={getBannerImgSrcSet()}
                                    aspectRatio={0.97}
                                    mobileAspectRatio={1.06}
                                    globalConfig={globalConfig}
                                    customClass={`${styles.bannerImage} ${styles.mobileBannerImage}`}
                                />
                            </FDKLink>

                        </div>
                    </div>

                </div>
            </section>
            {true && (
                <>
                    {isAddToCartOpen && (
                        <Suspense fallback={<div />}>
                            <Modal
                                isOpen={isAddToCartOpen}
                                hideHeader={!isTablet}
                                bodyClassName={styles.addToCartBody}
                                title={
                                    isTablet
                                        ? restAddToModalProps?.productData?.product?.name
                                        : ""
                                }
                                closeDialog={restAddToModalProps?.handleClose}
                                containerClassName={styles.addToCartContainer}
                            >
                                <AddToCartModalDesktop
                                    {...restAddToModalProps}
                                    globalConfig={globalConfig}
                                />
                            </Modal>
                        </Suspense>
                    )}
                    {showSizeGuide && (
                        <Suspense fallback={<div />}>
                            <SizeGuide
                                isOpen={showSizeGuide}
                                onCloseDialog={handleCloseSizeGuide}
                                productMeta={restAddToModalProps?.productData?.product?.sizes}
                            />
                        </Suspense>
                    )}
                </>
            )}
        </>

    );
}

export const settings = {
    label: "Collection Slideshow",
    props: [
        {
            type: "text",
            id: "title",
            label: "Title",
            default: "",
        },
        {
            type: "text",
            id: "subtitle",
            label: "Subtitle",
            default: "",
        },
        {
            type: "text",
            id: "button_text",
            label: "Button Text",
            default: "SHOP ALL",
        },
        {
            type: "url",
            id: "button_link",
            label: "Button Link",
            default: "",
        },
        {
            type: "text",
            id: "slider_text",
            label: "Slider Text",
            default: "SHOP THE LOOK",
        },
        {
            type: "image_picker",
            id: "banner_image",
            label: "Banner Image Poster (Desktop)",
            default: "",
            info: "Upload an image for desktop screens",
            options: {
                aspect_ratio: "7:10",
            },
        },
        {
            type: "image_picker",
            id: "mobile_image",
            label: "Banner Image Poster (Mobile)",
            default: "",
            info: "Upload an image for mobile screens (below 768px)",
            options: {
                aspect_ratio: "7:10",
            },
        },
        {
            type: "collection",
            id: "collection",
            label: "Collection",
            default: "",
        },
        {
            type: "range",
            id: "max_count",
            label: "Max Products",
            default: 10,
            min: 1,
            max: 20,
        },
        {
            type: "checkbox",
            id: "show_wishlist_icon",
            label: "Show Wishlist Icon",
            default: false,
        },
    ],
    blocks: [],
};

Component.serverFetch = async ({ fpi, props, id }) => {
    try {
        const payload = {
            slug: props.collection.value,
            first: 20,
            pageNo: 1,
        };
        await fpi.executeGQL(FEATURED_COLLECTION, payload).then((res) => {
            return fpi.custom.setValue(
                `collectionSlideshowData-${props.collection.value}`,
                res
            );
        });
    } catch (err) {
        console.log(err);
    }
};

export default Component;


