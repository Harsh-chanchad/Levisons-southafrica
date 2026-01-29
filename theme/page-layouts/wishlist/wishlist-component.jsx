import React, { useMemo } from "react";
import styles from "../../styles/wishlist-component.less";
import { FDKLink } from "fdk-core/components";
import InfiniteLoader from "../../components/infinite-loader/infinite-loader";
import ProductCard from "../../components/product-card/product-card";
import { useGlobalTranslation } from "fdk-core/utils";
import Modal from "../../components/core/modal/modal";
import AddToCartModalDesktop from "../../page-layouts/plp/Components/AddToCartModaldesktop/addToCartModalDesktop";
import SizeGuide from "../../page-layouts/plp/Components/size-guide/size-guide";
import { useViewport } from "../../helper/hooks";
import useWishlistShare from "./useWishlistShare";
import ShareBlock from "../../components/share-block/share-block";

const Wishlist = ({
  breadcrumb = [],
  title,
  productList = [],
  totalCount = 0,
  isBrand = true,
  isSaleBadge = true,
  isPrice = true,
  imgSrcSet,
  aspectRatio,
  isProductOpenInNewTab = false,
  showImageOnHover = false,
  listingPrice = "range",
  RemoveIconComponent,
  isImageFill,
  imageBackgroundColor,
  hasNext = false,
  isLoading = false,
  EmptyStateComponent,
  onLoadMore = () => { },
  onRemoveClick = () => { },
  imagePlaceholder = "",
  addToCartModalProps = {},
  showAddToCart = false,
  actionButtonText,
  globalConfig = {},
  fpi,
  isSharedWishlist = false,
  onWishlistClick = () => { },
  followedIdList: propFollowedIdList,
  isLoggedIn = false,
}) => {
  const countLabel = totalCount > 1 ? `${totalCount}` : "";

  const followedIdList = useMemo(() => {
    if (propFollowedIdList) {
      return propFollowedIdList;
    }
    return (productList || [])
      .filter((m) => m && m.uid)
      .map((m) => m.uid);
  }, [propFollowedIdList, productList]);
  const isTablet = useViewport(0, 768);
  const {
    handleAddToCart,
    isOpen: isAddToCartOpen,
    showSizeGuide,
    handleCloseSizeGuide,
    ...restAddToModalProps
  } = addToCartModalProps;

  const { shareLink, shareDescription } = useWishlistShare({
    fpi,
    productList,
  });

  if (!productList?.length) {
    return <EmptyStateComponent />;
  }

  return (
    <div className={styles.wishlistContainer}>
      <div className={styles.contentWrapper}>
        <div className={styles.headerWrapper}>
          <div
            className={`${styles.titleWrapper} ${isLoggedIn ? styles.loggedIn : ""}`}
          >
            <h1 className={styles.title}>
              {title || "My Wishlist"}
              {countLabel && (
                <span className={styles.wishlistCount}>{`(${countLabel})`}</span>
              )}
            </h1>

            {/* {!isSharedWishlist && ( */}
            <div className={styles.shareWrapper}>
              <ShareBlock
                shareUrl={shareLink}
                shareDescription={shareDescription}
              />
            </div>
            {/* )} */}
          </div>
          {!isLoggedIn && (
            <div className={styles.signinCreateText}>
              You can also{" "}
              <FDKLink to="/auth/login" className={styles.loginLink}>
                Sign In
              </FDKLink>
              or{"  "}
              <FDKLink to="/auth/register" className={styles.createAccountLink}>
                Create An Account
              </FDKLink>
            </div>
          )}
        </div>

        <InfiniteLoader
          hasNext={hasNext}
          isLoading={isLoading}
          loadMore={onLoadMore}
        >
          <div
            className={styles.productGrid}
            style={{
              "--desktop-col": 3,
              "--tablet-col": 3,
              "--mobile-col": 2,
            }}
          >
            {productList.map((product, index) => (
              <WishlistProductCard
                key={product?.uid}
                index={index}
                {...{
                  product,
                  isBrand,
                  isSaleBadge,
                  isPrice,
                  imgSrcSet,
                  aspectRatio,
                  isProductOpenInNewTab,
                  showImageOnHover,
                  listingPrice,
                  RemoveIconComponent,
                  isImageFill,
                  imageBackgroundColor,
                  followedIdList,
                  imagePlaceholder,
                  actionButtonText,
                  showAddToCart,
                  onRemoveClick,
                  handleAddToCart,
                  isSharedWishlist,
                  onWishlistClick,
                }}
              />
            ))}
          </div>
        </InfiniteLoader>
      </div>

      {showAddToCart && (
        <>
          <Modal
            isOpen={isAddToCartOpen}
            hideHeader={!isTablet}
            containerClassName={styles.addToCartContainer}
            bodyClassName={styles.addToCartBody}
            titleClassName={styles.addToCartTitle}
            title={
              isTablet ? restAddToModalProps?.productData?.product?.name : ""
            }
            closeDialog={restAddToModalProps?.handleClose}
          >
            <AddToCartModalDesktop {...restAddToModalProps} globalConfig={globalConfig} />
          </Modal>
          <SizeGuide
            isOpen={showSizeGuide}
            onCloseDialog={handleCloseSizeGuide}
            productMeta={restAddToModalProps?.productData?.product?.sizes}
          />
        </>
      )}
    </div>
  );
};

const WishlistProductCard = ({
  product,
  index,
  isBrand = true,
  isSaleBadge = true,
  isPrice = true,
  imgSrcSet,
  aspectRatio,
  isProductOpenInNewTab = false,
  showImageOnHover = false,
  listingPrice = "range",
  RemoveIconComponent,
  isImageFill,
  imageBackgroundColor,
  followedIdList,
  imagePlaceholder,
  actionButtonText,
  showAddToCart,
  onRemoveClick = () => { },
  handleAddToCart,
  isSharedWishlist = false,
  onWishlistClick = () => { },
}) => {
  const { t } = useGlobalTranslation("translation");

  const getProductAction = useMemo(() => {
    const isMto = product?.custom_order?.is_custom_order || false;
    const firstAvailableSize = product?.sizes?.sizes?.find(
      (sizeOption) => sizeOption.quantity > 0 || isMto
    );

    return {
      ...product.action,
      page: {
        ...product.action.page,
        query: {
          ...product.action.page.query,
          ...(firstAvailableSize && { size: firstAvailableSize.value }),
        },
      },
    };
  }, [product]);

  return (
    <FDKLink
      className={styles.productWrapper}
      action={getProductAction}
      state={{
        product: product,
      }}
      target={isProductOpenInNewTab ? "_blank" : "_self"}
    >
      <ProductCard
        product={product}
        listingPrice={listingPrice}
        imgSrcSet={imgSrcSet}
        aspectRatio={aspectRatio}
        isBrand={isBrand}
        isPrice={isPrice}
        isSaleBadge={isSaleBadge}
        isWishlistIcon={true}
        // isRemoveIcon={!isSharedWishlist}
        RemoveIconComponent={RemoveIconComponent}
        onRemoveClick={(event) => onRemoveClick(event, index)}
        onWishlistClick={onWishlistClick}
        followedIdList={followedIdList}
        isImageFill={isImageFill}
        imageBackgroundColor={imageBackgroundColor}
        showImageOnHover={showImageOnHover}
        imagePlaceholder={imagePlaceholder}
        columnCount={{ desktop: 4, tablet: 3, mobile: 2 }}
        showAddToCart={showAddToCart}
        actionButtonText={actionButtonText ?? t("resource.common.add_to_cart")}
        handleAddToCart={handleAddToCart}
        handleDesktopModal={handleAddToCart}
        showColorVariants={false}
      />
    </FDKLink>
  );
};

export default Wishlist;
