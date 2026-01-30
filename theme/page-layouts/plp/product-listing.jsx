import React, { useMemo, useState } from "react";
import { FDKLink } from "fdk-core/components";
import styles from "../../styles/product-listing.less";
import InfiniteLoader from "../../components/infinite-loader/infinite-loader";
import Breadcrumb from "../../components/breadcrumb/breadcrumb";
import ProductCard from "../../components/product-card/product-card";
import Sort from "../../page-layouts/plp/Components/sort/sort";
import FilterItem from "../../page-layouts/plp/Components/filter-item/filter-item";
import StickyColumn from "../../page-layouts/plp/Components/sticky-column/sticky-column";
import Pagination from "../../page-layouts/plp/Components/pagination/pagination";
import FilterTags from "../../page-layouts/plp/Components/filter-tags/filter-tags";
import SortModal from "../../components/sort-modal/sort-modal";
import FilterModal from "../../components/filter-modal/filter-modal";
import ScrollTop from "../../components/scroll-top/scroll-top";
import EmptyState from "../../components/empty-state/empty-state";
import FyImage from "../../components/core/fy-image/fy-image";
import { isRunningOnClient } from "../../helper/utils";
import Modal from "../../components/core/modal/modal";
import AddToCart from "../../page-layouts/plp/Components/add-to-cart/add-to-cart";
import AddToCartModaldesktop from "../../page-layouts/plp/Components/AddToCartModaldesktop/addToCartModalDesktop";
import { useViewport } from "../../helper/hooks";
import OutsideClickHandler from "react-outside-click-handler";
import SizeGuide from "../../page-layouts/plp/Components/size-guide/size-guide";
import FilterIcon from "../../assets/images/filter-icon.svg";
import SortIcon from "../../assets/images/sort.svg";
import TwoGridIcon from "../../assets/images/grid-two.svg";
import FourGridIcon from "../../assets/images/grid-four.svg";
import TwoGridMobIcon from "../../assets/images/grid-two-mob.svg";
import OneGridMobIcon from "../../assets/images/grid-one-mob.svg";
import { useGlobalTranslation } from "fdk-core/utils";
import CrossBoldIcon from "../../assets/images/cross-bold.svg";
import SingleViewIcon from "../../assets/images/single-view.svg";
import SingleViewIconInactive from "../../assets/images/single-view-inactive.svg";
import GridViewIcon from "../../assets/images/gridview.svg";
import GridViewIconInactive from "../../assets/images/gridview-inactive.svg";

const ProductListing = ({
    breadcrumb = [],
    isProductCountDisplayed = true,
    productCount = 0,
    title = "",
    description = "",
    isScrollTop = true,
    filterList = [],
    selectedFilters = [],
    sortList = [],
    sortModalProps = {},
    filterModalProps = {},
    addToCartModalProps = {},
    desktopModalProps = {},
    loadingOption = "pagination",
    paginationProps = {},
    isProductLoading = false,
    isPageLoading = false,
    productList = [],
    columnCount = { desktop: 3, tablet: 3, mobile: 2 },
    isProductOpenInNewTab = false,
    isBrand = true,
    isSaleBadge = true,
    isPrice = true,
    globalConfig = {},
    imgSrcSet,
    isImageFill = false,
    showImageOnHover = false,
    isResetFilterDisable = false,
    imageBackgroundColor = "",
    imagePlaceholder = "",
    aspectRatio,
    isWishlistIcon,
    WishlistIconComponent,
    followedIdList = [],
    listingPrice = "range",
    banner = {},
    showAddToCart = false,
    showColorVariants = false,
    actionButtonText,
    stickyFilterTopOffset = 0,
    onColumnCountUpdate = () => { },
    onResetFiltersClick = () => { },
    onFilterUpdate = () => { },
    onSortUpdate = () => { },
    onFilterModalBtnClick = () => { },
    onSortModalBtnClick = () => { },
    onWishlistClick = () => { },
    onViewMoreClick = () => { },
    onLoadMoreProducts = () => { },
    onProductNavigation = () => { },
    EmptyStateComponent,
}) => {



    const { t } = useGlobalTranslation("translation");
    const isDesktop = useViewport(0, 1023);
    const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false);
    const {
        handleAddToCart,
        isOpen: isAddToCartOpen,
        showSizeGuide,
        handleCloseSizeGuide,
        ...restAddToModalProps
    } = addToCartModalProps;

    const {
        handleAddToCart: handleDesktopModal,
        isOpen: isDesktopModalOpen,
        showSizeGuide: showDesktopSizeGuide,
        handleCloseSizeGuide: handleCloseDesktopSizeGuide,
        ...restDesktopModalProps
    } = desktopModalProps;

    const handleFilterToggle = () => {
        if (isDesktop) {
            // On mobile/tablet, use the modal
            onFilterModalBtnClick();
        } else {
            // On desktop, toggle the sidebar
            setIsFilterSidebarOpen(!isFilterSidebarOpen);
        }
    };

    return (
        <div className={styles.plpWrapper}>
            {isRunningOnClient() && isPageLoading ? (
                <div className={styles.loader}></div>
            ) : productList?.length === 0 && !(isPageLoading || isPageLoading) ? (
                <div>
                    {EmptyStateComponent ? (
                        EmptyStateComponent
                    ) : (
                        <EmptyState
                            title={t("resource.common.sorry_we_couldnt_find_any_results")}
                        />
                    )}
                </div>
            ) : (
                <>

                    {/* <div className={styles.breadcrumbWrapper}>
                        <Breadcrumb breadcrumb={breadcrumb} />
                    </div> */}

                    {/* Collection hero - matches levisons.co.za structure */}
                    <section className={styles.collectionHeroSection}>
                        {/* Hero image - full bleed, aspect ratio ~2.28:1 */}
                        {(() => {
                            const collectionImages = banner?.collectionBannerImages || [];
                            const desktopBanner = banner?.desktopBanner;
                            const mobileBanner = banner?.mobileBanner;
                            const redirectLink = banner?.redirectLink;
                            const hasCollectionImages = collectionImages?.length > 0;
                            const hasConfigBanners = desktopBanner || mobileBanner;

                            if (hasCollectionImages || hasConfigBanners) {
                                return (
                                    <div className={styles.collectionHero}>
                                        {hasCollectionImages ? (
                                            <div className={styles.collectionHeroGrid} style={{ "--hero-col-count": collectionImages.length }}>
                                                {collectionImages.map((item, idx) => {
                                                    const content = (
                                                        <div className={styles.imageHeroFrame}>
                                                            <div className={styles.imageHeroPane}>
                                                                <img
                                                                    src={item.url}
                                                                    alt={title || "Collection"}
                                                                    className={styles.collectionHeroImage}
                                                                    loading="eager"
                                                                    fetchPriority="high"
                                                                    sizes="100vw"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                    if (item.target) {
                                                        const isFullUrl = /^https?:\/\//i.test(item.target);
                                                        return isFullUrl ? (
                                                            <a key={idx} href={item.target} className={styles.collectionHeroLink}>
                                                                {content}
                                                            </a>
                                                        ) : (
                                                            <FDKLink key={idx} to={item.target} className={styles.collectionHeroLink}>
                                                                {content}
                                                            </FDKLink>
                                                        );
                                                    }
                                                    return <div key={idx} className={styles.collectionHeroLink}>{content}</div>;
                                                })}
                                            </div>
                                        ) : (
                                            <>
                                                <div className={`${styles.bannerContainer} ${styles.desktopBanner}`}>
                                                    <FDKLink to={redirectLink || "#"} className={styles.redirectionLink}>
                                                        <div className={styles.imageHeroFrame}>
                                                            <div className={styles.imageHeroPane}>
                                                                <img src={desktopBanner} alt={title} className={styles.collectionHeroImage} loading="eager" sizes="100vw" />
                                                            </div>
                                                        </div>
                                                    </FDKLink>
                                                </div>
                                                {mobileBanner && (
                                                    <div className={`${styles.bannerContainer} ${styles.mobileBanner}`}>
                                                        <FDKLink to={redirectLink || "#"} className={styles.redirectionLink}>
                                                            <div className={styles.imageHeroFrame}>
                                                                <div className={styles.imageHeroPane}>
                                                                    <img src={mobileBanner} alt={title} className={styles.collectionHeroImage} loading="eager" sizes="100vw" />
                                                                </div>
                                                            </div>
                                                        </FDKLink>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                );
                            }
                            return null;
                        })()}

                        {/* Text content - heading + description, 36px spacing from hero */}
                        {(title || description) && (
                            <div className={styles.collectionTextContent}>
                                <div className={styles.collectionHeading}>
                                    {title && <h1 className={styles.collectionTitle}>{title}</h1>}
                                    {description && (
                                        <div className={styles.collectionDescription}>
                                            {description}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </section>

                    <div className={`${styles.contentWrapper} ${isFilterSidebarOpen ? styles.filterSidebarOpen : ""}`}>

                        <div className={`${styles.rightHeader} flex justify-between items-center lg:py-5`}>

                            {/* Filter Button - Order: 2 on mobile, 1 on desktop */}
                            <div className="flex items-center gap-[24px] order-2 lg:order-1 lg:justify-start justify-end  max-w-[50%] lg:max-w-full py-[12px] px-[16px] lg:px-0 lg:py-0 w-full lg:w-fit">
                                <button
                                    className={`flex  items-center gap-[10px] cursor-pointer flex-row-reverse lg:flex-row w-full lg:w-fit sm:justify-start justify-between lg:justify-start`}
                                    onClick={handleFilterToggle}
                                >
                                    <div className="flex justify-center items-center">
                                        <div className="hidden lg:block w-[20px] h-[20px]">

                                            {
                                                isFilterSidebarOpen ? <CrossBoldIcon /> : <FilterIcon />
                                            }
                                        </div>
                                        <div className="block lg:hidden">
                                            <FilterIcon
                                                className="w-[20px] h-[20px] flex justify-center items-center"
                                            />
                                        </div>


                                    </div>


                                    <span className="font-poppins font-normal text-[13.5px] leading-[19.5px] tracking-[0%] text-[#222222] block lg:hidden ">
                                        Refined By
                                    </span>
                                    <span className="font-poppins font-normal text-[14px] leading-[20.71px] tracking-[0%] text-[#222222] hidden lg:block">
                                        {t("resource.common.filter")}
                                    </span>
                                </button>
                            </div>

                            {/* Product Count - Hidden on mobile, Order: 2 on desktop */}
                            {isProductCountDisplayed && (
                                <span className="text-[#222222] text-[14.5px] leading-[20.71px] tracking-[0%] hidden lg:block order-3 lg:order-2 font-poppins font-normal">
                                    {`${productCount} ${productCount > 1 ? "products" : "product"}`}
                                </span>
                            )}

                            {/* Sort - Order: 1 on mobile, 3 on desktop */}
                            <div className={`${styles.headerRight} ${styles.sortWrapper} flex items-center order-1 lg:order-3 font-poppins text-[14.5px] leading-[20.71px] tracking-[0%] text-[#222222] font-normal lg:justify-end justify-start py-[12px] px-[16px] lg:px-0 lg:py-0 max-w-[50%] lg:max-w-full`}>
                                <Sort sortList={sortList} onSortUpdate={onSortUpdate} />
                            </div>

                        </div>
                        <div className={styles.right}>
                            {/* need to render selected tags */}



                            {filterList?.length !== 0 && isFilterSidebarOpen && (
                                <div className="flex-col max-w-[22.5%] pr-4 w-full hidden lg:flex lg:mr-[16px] ">
                                    <div className={`${selectedFilters?.length !== 0 ? styles.filterTagsContainer : ""} ${selectedFilters?.length !== 0 ? "pb-[28px]" : "pb-0"}`}>
                                        <FilterTags
                                            selectedFilters={selectedFilters}
                                            onFilterUpdate={onFilterUpdate}
                                            onResetFiltersClick={onResetFiltersClick}
                                        />
                                    </div>

                                    {filterList?.map((filter, idx) => (
                                        <FilterItem
                                            isMobileView={false}
                                            key={idx + "-desktop" + filter.key.display}
                                            filter={filter}
                                            onFilterUpdate={onFilterUpdate}
                                        />
                                    ))}
                                </div>
                            )}

                            <div className={`${styles.mobileHeader}`}>
                                <div className={styles.headerLeft}>
                                    {isProductCountDisplayed && productCount > 0 && (
                                        <span className="text-[#222222] text-[14.5px] leading-[20.71px] tracking-[0%]">
                                            {`${productCount} ${productCount > 1 ? "products" : "product"}`}
                                        </span>
                                    )}
                                </div>
                                <div className={styles.headerRight}>
                                    {/* <button
                                        className={`${styles.colIconBtn} ${styles.mobile} ${columnCount?.mobile === 1 ? styles.active : ""
                                            }`}
                                        onClick={() =>
                                            onColumnCountUpdate({ screen: "mobile", count: 1 })
                                        }
                                        title={t("resource.product.mobile_grid_one")}
                                    >
                                        {columnCount?.mobile === 1 ? <SingleViewIcon /> : <SingleViewIconInactive />}
                                    </button> */}
                                    <button
                                        className={`${styles.colIconBtn} ${styles.mobile} ${columnCount?.mobile === 2 ? styles.active : ""
                                            }`}
                                        onClick={() =>
                                            onColumnCountUpdate({ screen: "mobile", count: 2 })
                                        }
                                        title={t("resource.product.mobile_grid_two")}
                                    >
                                        {columnCount?.mobile === 2 ? <GridViewIcon /> : <GridViewIconInactive />}
                                    </button>
                                    {/* <button
                                        className={`${styles.colIconBtn} ${styles.tablet} ${columnCount?.tablet === 2 ? styles.active : ""
                                            }`}
                                        onClick={() =>
                                            onColumnCountUpdate({ screen: "tablet", count: 1 })
                                        }
                                        title={t("resource.product.tablet_grid_two")}
                                    >
                                        {columnCount?.tablet === 1 ? <SingleViewIcon /> : <SingleViewIconInactive />}
                                    </button> */}
                                    {/* <button
                                        className={`${styles.colIconBtn} ${styles.tablet} ${columnCount?.tablet === 3 ? styles.active : ""
                                            }`}
                                        onClick={() =>
                                            onColumnCountUpdate({ screen: "tablet", count: 3 })
                                        }
                                        title={t("resource.product.tablet_grid_four")}
                                    >
                                        {columnCount?.tablet === 3 ? <GridViewIcon /> : <GridViewIconInactive />}
                                    </button> */}
                                </div>
                            </div>

                            {/* {selectedFilters?.length > 0 && (
                                <div className={styles.filterTags}>
                                    <FilterTags
                                        selectedFilters={selectedFilters}
                                        onFilterUpdate={onFilterUpdate}
                                        onResetFiltersClick={onResetFiltersClick}
                                    />
                                </div>
                            )} */}

                            <div className={styles["plp-container"]}>
                                {loadingOption === "infinite" ? (
                                    <InfiniteLoader
                                        hasNext={paginationProps.hasNext}
                                        isLoading={isProductLoading}
                                        loadMore={onLoadMoreProducts}
                                    >
                                        <ProductGrid
                                            {...{
                                                isProductOpenInNewTab,
                                                productList,
                                                columnCount,
                                                isBrand,
                                                isSaleBadge,
                                                isPrice,
                                                aspectRatio,
                                                isWishlistIcon,
                                                WishlistIconComponent,
                                                followedIdList,
                                                listingPrice,
                                                showAddToCart,
                                                showColorVariants,
                                                actionButtonText:
                                                    actionButtonText ?? t("resource.common.add_to_cart"),
                                                onWishlistClick,
                                                isImageFill,
                                                showImageOnHover,
                                                imageBackgroundColor,
                                                imagePlaceholder,
                                                handleAddToCart,
                                                imgSrcSet,
                                                onProductNavigation,
                                                isFilterSidebarOpen,
                                                handleDesktopModal,
                                            }}
                                        />
                                    </InfiniteLoader>
                                ) : (
                                    <ProductGrid
                                        {...{
                                            isProductOpenInNewTab,
                                            productList,
                                            columnCount,
                                            isBrand,
                                            isSaleBadge,
                                            isPrice,
                                            aspectRatio,
                                            isWishlistIcon,
                                            WishlistIconComponent,
                                            followedIdList,
                                            listingPrice,
                                            showAddToCart,
                                            showColorVariants,
                                            actionButtonText:
                                                actionButtonText ?? t("resource.common.add_to_cart"),
                                            onWishlistClick,
                                            isImageFill,
                                            showImageOnHover,
                                            imageBackgroundColor,
                                            isProductLoading,
                                            imagePlaceholder,
                                            handleAddToCart,
                                            imgSrcSet,
                                            onProductNavigation,
                                            isFilterSidebarOpen,
                                            handleDesktopModal,
                                        }}
                                    />
                                )}
                                {loadingOption === "pagination" && (
                                    <div className={styles.paginationWrapper}>
                                        <Pagination {...paginationProps} />
                                    </div>
                                )}
                                {loadingOption === "view_more" && paginationProps.hasNext && (
                                    <div className={styles.viewMoreWrapper}>
                                        <button
                                            className={styles.viewMoreBtn}
                                            onClick={onViewMoreClick}
                                            tabIndex="0"
                                            disabled={isProductLoading}
                                        >
                                            {t("resource.facets.view_more")}
                                        </button>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                    <SortModal {...sortModalProps} />
                    <FilterModal {...{ isResetFilterDisable, productCount, ...filterModalProps }} />

                    {/* Desktop Quick View Modal */}
                    {isDesktopModalOpen && (
                        <Modal
                            isOpen={isDesktopModalOpen}
                            closeDialog={restDesktopModalProps?.handleClose}
                            containerClassName={styles.addToCartContainer}
                            hideHeader={true}
                            disableScrollLock={false}
                            isCancellable={true}
                            notCloseOnclickOutside={false}
                        >
                            <AddToCartModaldesktop
                                {...restDesktopModalProps}
                                globalConfig={globalConfig}
                            />
                        </Modal>
                    )}

                    {/* {isScrollTop && <ScrollTop />} */}
                    {/* {showAddToCart && (
                        <>
                            {isAddToCartOpen && (
                                <Modal
                                    isOpen={isAddToCartOpen}
                                    hideHeader={!isTablet}
                                    containerClassName={styles.addToCartContainer}
                                    bodyClassName={styles.addToCartBody}
                                    titleClassName={styles.addToCartTitle}
                                    title={
                                        isTablet
                                            ? restAddToModalProps?.productData?.product?.name
                                            : ""
                                    }
                                    closeDialog={restAddToModalProps?.handleClose}
                                >
                                    <AddToCart
                                        {...restAddToModalProps}
                                        globalConfig={globalConfig}
                                    />
                                </Modal>
                            )}
                            <SizeGuide
                                isOpen={showSizeGuide}
                                onCloseDialog={handleCloseSizeGuide}
                                productMeta={restAddToModalProps?.productData?.product?.sizes}
                            />
                        </>
                    )} */}
                </>
            )
            }
        </div >
    );
};

export default ProductListing;

function ProductGrid({
    columnCount = { desktop: 3, tablet: 3, mobile: 2 },
    productList = [],
    isFilterSidebarOpen = false,
    ...restProps
}) {
    // Dynamic desktop column count based on filter sidebar state
    // 1024px to 1440px: 3 columns when filter open, 4 columns when filter closed
    // const desktopColCount = isFilterSidebarOpen ? 3 : 4;

    console.log("columnCount in product grid", columnCount);
    return (
        <div
            className={styles.productContainer}
            style={{
                "--desktop-col": columnCount?.desktop,
                "--tablet-col": columnCount?.tablet,
                "--mobile-col": columnCount?.mobile,
            }}
        >

            {productList?.length > 0 &&
                productList.map((product) => (
                    <ProductGridItem
                        key={product?.uid}
                        product={product}
                        columnCount={columnCount}
                        {...restProps}
                    />
                ))}
        </div>
    );
}

function ProductGridItem({
    product,
    isBrand = true,
    isSaleBadge = true,
    isPrice = true,
    isWishlistIcon = false,
    imgSrcSet,
    aspectRatio,
    WishlistIconComponent,
    isProductOpenInNewTab = false,
    columnCount = { desktop: 3, tablet: 3, mobile: 2 },
    followedIdList = [],
    listingPrice = "range",
    isImageFill = false,
    showImageOnHover = false,
    showAddToCart = false,
    showColorVariants = false,
    actionButtonText,
    imageBackgroundColor = "",
    imagePlaceholder = "",
    onWishlistClick = () => { },
    handleAddToCart = () => { },
    onProductNavigation = () => { },
    handleDesktopModal = () => { },
}) {
    console.log("showColorVariants in product grid item", showColorVariants);
    const { t } = useGlobalTranslation("translation");


    const getProductLinkProps = useMemo(() => {
        const isMto = product?.custom_order?.is_custom_order || false;
        let sizeToSelect;
        let state = { product };
        if (!!product?.sizes?.sizes?.length) {
            let firstAvailableSize = product.sizes.sizes.find(
                (size) => size.quantity > 0 || isMto
            );
            if (firstAvailableSize) sizeToSelect = firstAvailableSize.value;
        } else if (!!product?.sizes?.length) {
            sizeToSelect = product.sizes[0];
            state = {
                product: {
                    ...product,
                    sizes: { sellable: product.sellable, sizes: product.sizes },
                },
            };
        }

        return {
            action: {
                ...product.action,
                page: {
                    ...product.action.page,
                    query: {
                        ...product.action.page.query,
                        ...(sizeToSelect && { size: sizeToSelect }),
                    },
                },
            },
            state,
        };
    }, [product]);

    return (
        <div
            className={styles["product-wrapper"]}
            {...getProductLinkProps}
            target={isProductOpenInNewTab ? "_blank" : "_self"}
            style={{
                display: "block",
            }}
        >
            <ProductCard
                product={product}
                listingPrice={listingPrice}
                columnCount={columnCount}
                aspectRatio={1}
                mobileAspectRatio={1}
                isBrand={isBrand}
                isPrice={isPrice}
                isSaleBadge={isSaleBadge}
                imgSrcSet={imgSrcSet}
                isWishlistIcon={isWishlistIcon || false}
                WishlistIconComponent={WishlistIconComponent}
                followedIdList={followedIdList}
                showAddToCart={showAddToCart}
                showColorVariants={showColorVariants}
                actionButtonText={actionButtonText ?? t("resource.common.add_to_cart")}
                onWishlistClick={onWishlistClick}
                isImageFill={isImageFill}
                showImageOnHover={showImageOnHover}
                imageBackgroundColor={imageBackgroundColor}
                imagePlaceholder={imagePlaceholder}
                handleAddToCart={handleAddToCart}
                onClick={onProductNavigation}
                isSlider={true}
                isAutoplaySlider={true}
                isAutoplay={true}
                handleDesktopModal={handleDesktopModal}
            />
        </div>
    );
}
