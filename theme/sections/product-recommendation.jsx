import React, { useEffect, useMemo, useRef, useState, Suspense } from "react";
import Slider from "react-slick";
import { FDKLink } from "fdk-core/components";
import { useFPI, useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import ProductCard from "../components/product-card/product-card";
import ProductCardSkeleton from "../components/core/skeletons/pages/product-listing/product-card-skeleton";
import { useAccounts, useWishlist, useViewport } from "../helper/hooks";
import styles from "../styles/sections/product-recommendation.less";
import {
  SliderNextArrow,
  SliderPrevArrow,
} from "../components/slider-arrow/slider-arrow";
import { getProductImgAspectRatio } from "../helper/utils";
import useLocaleDirection from "../helper/hooks/useLocaleDirection";
import { PLP_PRODUCTS } from "../queries/plpQuery";
import useAddToCartModal from "../page-layouts/plp/useAddToCartModal";
import "@gofynd/theme-template/page-layouts/plp/Components/size-guide/size-guide.css";
import "@gofynd/theme-template/page-layouts/plp/Components/add-to-cart/add-to-cart.css";

const Modal = React.lazy(() => import("../components/core/modal/modal"));
const AddToCartModalDesktop = React.lazy(
  () =>
    import(
      "../page-layouts/plp/Components/AddToCartModaldesktop/addToCartModalDesktop"
    ),
);
const SizeGuide = React.lazy(
  () =>
    import(
      "@gofynd/theme-template/page-layouts/plp/Components/size-guide/size-guide"
    ),
);

const getExtWrapper = (template) => {
  switch (template) {
    case "brand":
      return "brand";
    case "recently-launched":
      return "recently-launched";
    case "wishlisted-products":
      return "wishlisted-products";
    case "category":
      return "category";
    case "most-compared":
      return "most-compared";
    case "similar-products":
      return "similar-products";
    case "bought-together":
      return "bought-together";
    case "trending-products":
      return "trending";
    case "price":
      return "price";
    case "vendor":
      return "vendor";
    case "wishlisted":
      return "wishlisted";
    case "specification":
      return "specification";
    case "cross-sell":
      return "cross-sell";
    case "up-sell":
      return "up-sell";
    default:
      return null;
  }
};

const normalizeVariantGroup = (variantGroup) => {
  if (!variantGroup || typeof variantGroup !== "object") return null;

  const normalizedItems = Array.isArray(variantGroup?.items)
    ? variantGroup.items
    : [];
  const normalizedDisplayType =
    variantGroup?.display_type === "text"
      ? "color"
      : variantGroup?.display_type;

  return {
    ...variantGroup,
    display_type: normalizedDisplayType,
    items: normalizedItems.map((variant) => ({
      ...variant,
      media: variant?.media || variant?.medias || [],
    })),
    total: variantGroup?.total || normalizedItems.length,
  };
};

const normalizeVariantGroups = (variantsData) => {
  if (Array.isArray(variantsData)) {
    return variantsData
      .map((group) => normalizeVariantGroup(group))
      .filter(Boolean);
  }

  const normalizedGroup = normalizeVariantGroup(variantsData);
  return normalizedGroup ? [normalizedGroup] : [];
};

const normalizeRecommendedProducts = (items = []) =>
  (Array.isArray(items) ? items : [])
    .map((item) => {
      const normalizedUpdatedVariants = normalizeVariantGroups(
        item?.updated_variants,
      );
      const variants =
        normalizedUpdatedVariants.length > 0
          ? normalizedUpdatedVariants
          : normalizeVariantGroups(item?.variants);

      return {
        ...item,
        media: item?.media || item?.medias || [],
        variants,
        sizes:
          item?.sizes && Array.isArray(item.sizes)
            ? { sellable: item?.sellable, sizes: item.sizes }
            : item?.sizes || {},
      };
    })
    .filter((item) => item?.slug || item?.uid);

function ProductRecommendationCard({
  product,
  globalConfig,
  actionButtonText,
  onWishlistClick,
  followedIdList = [],
  onProductNavigation = () => {},
  handleDesktopModal,
}) {
  return (
    <FDKLink
      className={styles.productLink}
      to={`/product/${product?.slug || ""}`}
    >
      <ProductCard
        product={product}
        listingPrice="range"
        columnCount={{ desktop: 4, tablet: 3, mobile: 2 }}
        aspectRatio={57 / 71}
        isBrand={true}
        isPrice={true}
        isSaleBadge={false}
        imgSrcSet={[{ breakpoint: { min: 481 }, width: 474, height: 592 }]}
        isWishlistIcon={true}
        followedIdList={followedIdList}
        onWishlistClick={onWishlistClick}
        showColorVariants={globalConfig?.show_color_variants}
        showAddToCart={true}
        actionButtonText={actionButtonText}
        showImageOnHover={false}
        imageBackgroundColor=""
        imagePlaceholder=""
        onClick={onProductNavigation}
        isLcp={false}
        isSlider
        handleDesktopModal={handleDesktopModal}
      />
    </FDKLink>
  );
}

export function Component({ props = {}, globalConfig = {} }) {
  const fpi = useFPI();
  const { t } = useGlobalTranslation("translation");
  const { isRTL } = useLocaleDirection();
  const { toggleWishlist, followedIdList } = useWishlist({ fpi });
  const { isLoggedIn, openLogin } = useAccounts({ fpi });
  const PRODUCT = useGlobalStore(fpi?.getters?.PRODUCT) || {};
  const isTablet = useViewport(0, 768);
  const {
    handleAddToCart,
    isOpen: isAddToCartOpen,
    showSizeGuide,
    handleCloseSizeGuide,
    ...restAddToModalProps
  } = useAddToCartModal({ fpi, pageConfig: {} });
  const latestFetchIdRef = useRef(0);

  const rawPageContext = props?.page_context?.value || "pdp";
  const pageContext = rawPageContext === "plp" ? "other" : rawPageContext;
  const wrapperName = props?.wrapper_name?.value || "similar-products";
  const wrapper = getExtWrapper(wrapperName) || wrapperName;
  const sectionTitle = props?.title?.value;
  const titleAlignment = props?.title_alignment?.value || "center";
  const titleSizeDesktop =
    props?.title_size_desktop?.value || props?.title_size?.value || 28;
  const titleSizeMobile = props?.title_size_mobile?.value || 22;
  const titleVerticalPadding = props?.title_vertical_padding?.value || 0;
  const [productSlug] = useState(PRODUCT?.product_details?.slug || "");

  const handleWishlistClick = (data) => {
    if (!isLoggedIn) {
      openLogin({
        wishlistIntent: { productUid: data?.product?.uid },
      });
      return;
    }
    toggleWishlist(data);
  };

  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [fullProducts, setFullProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!wrapper) {
      setRecommendedProducts([]);
      setFullProducts([]);
      setIsLoading(false);
      return;
    }
    if (pageContext === "pdp" && !productSlug) {
      setRecommendedProducts([]);
      setFullProducts([]);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const fetchId = ++latestFetchIdRef.current;
    setIsLoading(true);
    setRecommendedProducts([]);
    setFullProducts([]);
    const requestUrl =
      pageContext === "other"
        ? `/ext/reco-extension/reco?recommendation_slug=${wrapper}`
        : `/ext/reco-extension/reco?recommendation_slug=${wrapper}&slug=${encodeURIComponent(
            productSlug,
          )}`;

    const fetchRecommendationProducts = async () => {
      try {
        const response = await fetch(requestUrl);
        const recommendationResponse = await response.json();
        const recommendationItems = Array.isArray(recommendationResponse?.items)
          ? recommendationResponse.items
          : [];

        const recommendationSlugs = [
          ...new Set(
            recommendationItems
              .map((item) => item?.slug)
              .filter((slug) => typeof slug === "string" && slug.trim()),
          ),
        ];
        if (isMounted && fetchId === latestFetchIdRef.current) {
          setRecommendedProducts(recommendationSlugs);
        }

        if (!recommendationSlugs.length) {
          if (isMounted && fetchId === latestFetchIdRef.current) {
            setFullProducts([]);
          }
          return;
        }

        const slugFilterQuery = recommendationSlugs
          .map((slug) => `slug:${slug}`)
          .join(":::");
        const productsResponse = await fpi.executeGQL(
          PLP_PRODUCTS,
          {
            first: recommendationSlugs.length,
            pageNo: 1,
            pageType: "number",
            filterQuery: slugFilterQuery,
          },
          { skipStoreUpdate: true },
        );
        const fetchedFullProducts =
          productsResponse?.data?.products?.items || [];

        const productsBySlug = new Map();
        fetchedFullProducts.forEach((product) => {
          if (product?.slug) {
            productsBySlug.set(product.slug, product);
          }
        });

        const orderedProducts = recommendationSlugs
          .map((slug) => productsBySlug.get(slug))
          .filter(Boolean);
        const normalizedFullProducts =
          normalizeRecommendedProducts(orderedProducts);

        if (isMounted && fetchId === latestFetchIdRef.current) {
          setFullProducts(normalizedFullProducts);
        }
      } catch (error) {
        if (isMounted && fetchId === latestFetchIdRef.current) {
          setRecommendedProducts([]);
          setFullProducts([]);
        }
      } finally {
        if (isMounted && fetchId === latestFetchIdRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchRecommendationProducts();

    return () => {
      isMounted = false;
    };
  }, [fpi, pageContext, productSlug, wrapper]);

  const sliderConfig = useMemo(() => {
    const desktopCount = 4;
    const tabletCount = 3;
    const mobileCount = 2;
    const hasDesktopOverflow = fullProducts.length > desktopCount;
    const hasTabletOverflow = fullProducts.length > tabletCount;

    return {
      dots: false,
      infinite: false,
      speed: 400,
      slidesToShow: desktopCount,
      slidesToScroll: 1,
      swipeToSlide: true,
      arrows: hasDesktopOverflow,
      nextArrow: <SliderNextArrow nextArrowStyles={styles.nextArrowStyles} />,
      prevArrow: <SliderPrevArrow prevArrowStyles={styles.prevArrowStyles} />,
      responsive: [
        {
          breakpoint: 1024,
          settings: {
            arrows: hasTabletOverflow,
            infinite: false,
            slidesToShow: tabletCount,
            slidesToScroll: 1,
          },
        },
        {
          breakpoint: 768,
          settings: {
            arrows: false,
            infinite: false,
            slidesToShow: mobileCount,
            slidesToScroll: 1,
          },
        },
      ],
      rtl: isRTL,
    };
  }, [fullProducts.length, isRTL]);

  const skeletonCount = 4;

  if (isLoading && !recommendedProducts.length) return null;

  if (isLoading) {
    return (
      <section
        className={styles.sectionWrapper}
        data-recommendation-id={wrapper}
        data-show-price={globalConfig?.show_price !== false}
      >
        <h2
          className={`fx-title fontHeader ${styles.sectionHeading}`}
          style={{
            textAlign: titleAlignment,
            "--title-size-desktop": `${titleSizeDesktop}px`,
            "--title-size-mobile": `${titleSizeMobile}px`,
            "--title-vertical-padding": `${titleVerticalPadding}px`,
          }}
        >
          {sectionTitle}
        </h2>
        <div className={styles.sliderWrapper}>
          <div className={styles.skeletonGrid}>
            {Array.from({ length: skeletonCount }).map((_, index) => (
              <div
                key={`recommendation-skeleton-${index}`}
                className={styles.slideItem}
              >
                <ProductCardSkeleton
                  className={styles.skeletonCard}
                  aspectRatio={getProductImgAspectRatio(globalConfig)}
                  showWishlist={false}
                  showAddToCart={false}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!fullProducts.length) return null;

  return (
    <>
      <section
        className={styles.sectionWrapper}
        data-recommendation-id={wrapper}
        data-show-price={globalConfig?.show_price !== false}
      >
        <h2
          className={`fx-title fontHeader ${styles.sectionHeading}`}
          style={{
            textAlign: titleAlignment,
            "--title-size-desktop": `${titleSizeDesktop}px`,
            "--title-size-mobile": `${titleSizeMobile}px`,
            "--title-vertical-padding": `${titleVerticalPadding}px`,
          }}
        >
          {sectionTitle}
        </h2>
        <div className={styles.sliderWrapper}>
          <Slider {...sliderConfig}>
            {fullProducts.map((product) => (
              <div
                key={product?.slug || product?.uid}
                className={styles.slideItem}
              >
                <ProductRecommendationCard
                  product={product}
                  globalConfig={globalConfig}
                  actionButtonText={t("Add to Bag")}
                  onWishlistClick={handleWishlistClick}
                  followedIdList={followedIdList}
                  handleDesktopModal={handleAddToCart}
                />
              </div>
            ))}
          </Slider>
        </div>
      </section>
      {isAddToCartOpen && (
        <Suspense fallback={<div />}>
          <Modal
            isOpen={isAddToCartOpen}
            hideHeader={!isTablet}
            bodyClassName={styles.addToCartBody}
            containerClassName={styles.addToCartContainer}
            title={
              isTablet ? restAddToModalProps?.productData?.product?.name : ""
            }
            closeDialog={restAddToModalProps?.handleClose}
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
  );
}

export const settings = {
  label: "Product Recommendation",
  props: [
    {
      type: "select",
      id: "page_context",
      default: "pdp",
      label: "Page Context",
      options: [
        { value: "pdp", text: "PDP" },
        { value: "other", text: "Other" },
      ],
    },
    {
      type: "select",
      id: "wrapper_name",
      default: "similar-products",
      label: "Recommendation Type",
      options: [
        { value: "similar-products", text: "Similar Products" },
        { value: "brand", text: "Brand" },
        { value: "recently-launched", text: "Recently Launched" },
        { value: "wishlisted-products", text: "Wishlisted Products" },
        { value: "category", text: "Category" },
        { value: "most-compared", text: "Most Compared" },
        { value: "bought-together", text: "Bought Together" },
        { value: "trending-products", text: "Trending Products" },
        { value: "price", text: "Price" },
        { value: "vendor", text: "Vendor" },
        { value: "specification", text: "Specification" },
        { value: "cross-sell", text: "Cross Sell" },
        { value: "up-sell", text: "Up Sell" },
      ],
    },
    {
      id: "title",
      type: "text",
      default: "You may also like",
      label: "Title",
    },
    {
      id: "title_alignment",
      type: "select",
      options: [
        {
          value: "left",
          text: "Left",
        },
        {
          value: "center",
          text: "Center",
        },
        {
          value: "right",
          text: "Right",
        },
      ],
      default: "center",
      label: "Title Alignment",
    },
    {
      id: "title_size_desktop",
      type: "range",
      min: 12,
      max: 64,
      step: 1,
      unit: "px",
      default: 28,
      label: "Title Size (Desktop)",
    },
    {
      id: "title_size_mobile",
      type: "range",
      min: 12,
      max: 48,
      step: 1,
      unit: "px",
      default: 22,
      label: "Title Size (Mobile)",
    },
    {
      id: "title_vertical_padding",
      type: "range",
      min: 0,
      max: 64,
      step: 1,
      unit: "px",
      default: 0,
      label: "Title Vertical Padding",
    },
  ],
};

export default Component;
