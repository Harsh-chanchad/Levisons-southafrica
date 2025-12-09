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
 * @param {Function} [props.WishlistIconComponent=() => <SvgWrapper svgSrc="wishlist-plp" />] - Custom component for the wishlist icon.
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

import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { currencyFormat, formatLocale } from "../../helper/utils";
import { useMobile } from "../../helper/hooks/useMobile"
import FyImage from "../core/fy-image/fy-image";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import styles from "./product-card.less";
import FyButton from "../core/fy-button/fy-button";
import { useGlobalStore, useFPI, useGlobalTranslation, useNavigate } from "fdk-core/utils";
import { useThemeConfig } from "../../helper/hooks";
import ForcedLtr from "../forced-ltr/forced-ltr";
import Slider from "react-slick";
import useLocaleDirection from "../../helper/hooks/useLocaleDirection";
import Modal from "../core/modal/modal";
import { addToCart } from "../../helper/copilot-utils";
import { useSnackbar, useViewport } from "../../helper/hooks/hooks";
import AddToCart from "../../page-layouts/plp/Components/add-to-cart/add-to-cart";
import useAddToCartModal from "../../page-layouts/plp/useAddToCartModal";
import CartIcon from "../../assets/images/cart.svg";
import { FDKLink } from "fdk-core/components";
import OutsideClickHandler from "react-outside-click-handler";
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
  WishlistIconComponent = () => <SvgWrapper svgSrc="wishlist-plp" />,
  isRemoveIcon = false,
  RemoveIconComponent = () => (
    <SvgWrapper svgSrc="item-close" className={styles.removeIcon} />
  ),
  actionButtonText,
  followedIdList = [],
  onWishlistClick = () => { },
  handleAddToCart = () => { },
  onRemoveClick = () => { },
  centerAlign = false,
  showAddToCart = false,
  showBadge = true,
  showColorVariants = false,
  isSlider = false,
  onClick = () => { },
  isAutoplay = true,
  isAutoplaySlider = true,
  handleDesktopModal = () => { },
}) => {


  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const i18nDetails = useGlobalStore(fpi?.getters?.i18N_DETAILS) || {};
  const locale = i18nDetails?.language?.locale || "en";
  const countryCode = i18nDetails?.countryCode || "IN";
  const isMobile = useMobile();
  const locationDetails = useGlobalStore(fpi?.getters?.LOCATION_DETAILS);
  const pincodeDetails = useGlobalStore(fpi?.getters?.PINCODE_DETAILS);
  const [isImageHover, setIsImageHover] = useState(false);
  const [isHoverOnProductCard, setIsHoverOnProductCard] = useState(false);
  const mediaSliderRef = useRef(null);
  const { isRTL } = useLocaleDirection();
  const [currentMediaSlide, setCurrentMediaSlide] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const isTablet = useViewport(0, 768);
  const { globalConfig } = useThemeConfig({ fpi });


  const addToCartConfigs = {
    mandatory_pincode: false,
    hide_single_size: false,
    preselect_size: false,
  };

  const addToCartModalProps = useAddToCartModal({ fpi, pageConfig: addToCartConfigs });
  const { handleAddToCart: handleAddToCartModal, isOpen: isAddToCartOpen, showSizeGuide, handleCloseSizeGuide, ...restAddToModalProps } = addToCartModalProps;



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
          formatLocale(locale, countryCode, true)
        );
        break;
      case "max":
        price = currencyFormat(
          priceDetails.max,
          priceDetails.currency_symbol,
          formatLocale(locale, countryCode, true)
        );
        break;
      case "range":
        price =
          priceDetails.min !== priceDetails.max
            ? `${currencyFormat(
              priceDetails.min,
              priceDetails.currency_symbol,
              formatLocale(locale, countryCode, true)
            )} - ${currencyFormat(
              priceDetails.max,
              priceDetails.currency_symbol,
              formatLocale(locale, countryCode, true)
            )}`
            : currencyFormat(
              priceDetails.min,
              priceDetails.currency_symbol,
              formatLocale(locale, countryCode, true)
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
        variant.display_type === "color" || variant.display_type === "image" || variant.display_type === "text"
    );
    if (!variants?.items?.length) {
      return { items: [], count: 0, defaultVariant: null, hasVariants: false };
    }
    const defaultVariant = variants.items.find(
      (variant) => product.slug === variant.slug
    );
    return {
      items: variants.items,
      count: variants.items.length,
      defaultVariant,
      hasVariants: true,
    };
  }, [product.variants, product.slug]);

  // Optimized state management for selected variant
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Current active variant with fallback
  const currentShade = selectedVariant || colorVariants.defaultVariant;

  const displayedProduct = useMemo(() => {
    if (!currentShade) return product;
    return {
      ...product,
      uid: currentShade.uid ?? product.uid,
      slug: currentShade.slug ?? product.slug,
      name: currentShade.name ?? product.name,
      media: currentShade.medias?.length ? currentShade.medias : product.media,
      price: currentShade.price ?? product.price,
      discount: currentShade.discount ?? product.discount,
      brand: currentShade.brand ?? product.brand,
    };
  }, [product, currentShade]);

  // Optimized image processing with memoization
  const getProductImages = useCallback(
    (variant = null) => {
      // Priority: variant medias -> product media -> empty array
      if (variant?.medias?.length) {
        return variant.medias.filter((media) => media.type === "image");
      }
      return product?.media?.filter((media) => media.type === "image") || [];
    },
    [product?.media]
  );

  // Reset image index when variant changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [currentShade?.uid]);

  // Navigation functions for image arrows
  const handlePreviousImage = useCallback((e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setCurrentImageIndex((prev) => {
      const images = getProductImages(currentShade);
      return prev > 0 ? prev - 1 : images.length - 1;
    });
  }, [currentShade, getProductImages]);

  const handleNextImage = useCallback((e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setCurrentImageIndex((prev) => {
      const images = getProductImages(currentShade);
      return prev < images.length - 1 ? prev + 1 : 0;
    });
  }, [currentShade, getProductImages]);

  // Memoized image data based on current index
  const imageData = useMemo(() => {
    const currentImages = getProductImages(currentShade);
    const fallbackImages = getProductImages();
    const images = currentImages.length > 0 ? currentImages : fallbackImages;

    const currentImage = images[currentImageIndex] || images[0];
    const nextImage = images[currentImageIndex + 1] || images[0];

    return {
      url: currentImage?.url || imagePlaceholder,
      alt:
        currentImage?.alt ||
        `${product?.brand?.name} | ${product?.name}`,
      hoverUrl: nextImage?.url || "",
      hoverAlt:
        nextImage?.alt ||
        `${product?.brand?.name} | ${product?.name}`,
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



  // Determine if autoplay should be active
  const shouldAutoplay = useMemo(() => {
    return isImageHover && isAutoplay && !isMobile && allMediaImages.length > 1;
  }, [isImageHover, isAutoplay, isMobile, allMediaImages.length]);

  // Track slide changes for progress bar animation reset
  const [progressKey, setProgressKey] = useState(0);
  const previousSlideRef = useRef(0);
  const animationCycleRef = useRef(0);

  // Handle slide change to reset progress bar (called after slide has changed)
  const handleSlideChange = useCallback((currentSlide) => {
    const normalizedCurrent = ((currentSlide % allMediaImages.length) + allMediaImages.length) % allMediaImages.length;
    const normalizedPrevious = ((previousSlideRef.current % allMediaImages.length) + allMediaImages.length) % allMediaImages.length;

    // Detect if we looped back (went from last slide to first)
    const loopedBack = normalizedPrevious > normalizedCurrent && normalizedCurrent === 0;

    previousSlideRef.current = currentSlide;

    // Increment animation cycle for the new active slide to force animation restart
    // Use requestAnimationFrame to ensure smooth animation without lag
    if (loopedBack) {
      // On loop back, reset all progress bars
      animationCycleRef.current = 0;
      setProgressKey((prev) => prev + 1);
    } else {
      // For normal progression, increment cycle to restart animation for new active slide
      // Use requestAnimationFrame to sync with browser paint for smooth animation
      requestAnimationFrame(() => {
        animationCycleRef.current += 1;
        setProgressKey((prev) => prev + 1);
      });
    }
  }, [allMediaImages.length]);

  //  media slider config
  const sliderConfig = useMemo(
    () => ({
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      infinite: true,
      swipeToSlide: true,
      autoplay: shouldAutoplay, // Controlled by flags
      autoplaySpeed: 2000,
      pauseOnHover: false,
      cssEase: "linear",
      arrows: false,
      dots: false,
      centerMode: false,
      centerPadding: "0px",
      adaptiveHeight: false,
      beforeChange: (oldIndex, newIndex) => {
        // Update current slide immediately for UI responsiveness
        setCurrentMediaSlide(newIndex);
      },
      afterChange: handleSlideChange,

      // nextArrow: <SliderNextArrow nextArrowStyles={styles.nextArrowStyles} />,
      // prevArrow: <SliderPrevArrow prevArrowStyles={styles.prevArrowStyles} />,
      responsive: [
        {
          breakpoint: 800,
          settings: {
            arrows: false,
            pauseOnHover: false,
            swipe: false,
            swipeToSlide: false,
            touchThreshold: 80,
            draggable: false,
            touchMove: true,
            autoplay: false, // Disable autoplay on mobile
          },
        },
      ],
      rtl: isRTL,
    }),
    [isRTL, shouldAutoplay, handleSlideChange]
  );

  // Control autoplay programmatically when flags change
  // This ensures autoplay updates even if react-slick doesn't respond to prop changes
  useEffect(() => {
    if (!mediaSliderRef.current || allMediaImages.length <= 1) return;

    const timer = setTimeout(() => {
      try {
        const slider = mediaSliderRef.current;
        const innerSlider = slider?.innerSlider;

        if (innerSlider && typeof innerSlider.autoPlay === 'function') {
          if (shouldAutoplay) {
            // Start or resume autoplay
            innerSlider.autoPlay("play");
          } else {
            // Pause autoplay
            innerSlider.autoPlay("pause");
          }
        }
      } catch (error) {
        // Silently handle - autoplay might not be critical
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [shouldAutoplay, allMediaImages.length]);

  // Reset slider when hover ends and initialize when hover starts
  useEffect(() => {
    if (!isImageHover && mediaSliderRef.current) {
      mediaSliderRef.current.slickGoTo(0);
      setCurrentMediaSlide(0);
      // Reset progress bars when hover ends
      setProgressKey(0);
      animationCycleRef.current = 0;
    } else if (isImageHover && allMediaImages.length > 1) {
      // Ensure slider starts at slide 0 when hover begins
      if (mediaSliderRef.current) {
        mediaSliderRef.current.slickGoTo(0);
      }
      setCurrentMediaSlide(0);
      setProgressKey(1); // Set to 1 to trigger fresh animation start
      previousSlideRef.current = 0;
      animationCycleRef.current = 1;
    }
  }, [isImageHover, allMediaImages.length]);

  const hasDiscount = useMemo(() => {
    const productToUse = displayedProduct || product;
    if (!productToUse.price) return false;
    return productToUse.price.effective?.min !== productToUse.price.marked?.min ||
      productToUse.price.effective?.max !== productToUse.price.marked?.max;
  }, [displayedProduct, product]);

  const isFollowed = useMemo(() => {
    return !!followedIdList?.includes(product?.uid);
  }, [followedIdList, product]);

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onWishlistClick({ product, isFollowed });
  };

  const handleRemoveClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onRemoveClick({ product, isFollowed });
  };


  const gridClass = useMemo(
    () =>
      `${columnCount?.mobile === 2 ? styles["mob-grid-2-card"] : styles["mob-grid-1-card"]} ${columnCount?.tablet === 1 ? styles["tablet-grid-1-card"] : styles["tablet-grid-3-card"]} ${columnCount?.desktop === 2 ? styles["desktop-grid-2-card"] : styles["desktop-grid-4-card"]}`,
    [columnCount?.desktop, columnCount?.tablet, columnCount?.mobile]
  );

  const handleAddToCartClick = (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    // Use handleAddToCartModal to open the modal (which uses ADD_TO_CART with full product details)
    // OR use handleAddToCart prop if it's provided (which uses PLP_ADD_TO_CART)
    if (handleAddToCartModal) {
      handleAddToCartModal(displayedProduct?.slug || product?.slug);
    } else if (handleAddToCart) {
      // Check if product has sizes - if yes, we should open modal, but for now use direct call
      const hasSizes = (product?.sizes?.sizes?.length > 0) || (product?.sizes?.length > 0);
      if (hasSizes) {
        // If sizes exist, open modal
        handleAddToCartModal(displayedProduct?.slug || product?.slug);
      } else {
        // If no sizes, directly add to cart
        handleAddToCart(displayedProduct);
      }
    }
  };

  // Optimized variant click handler with useCallback
  const handleVariantClick = useCallback(
    (event, variant) => {
      event?.preventDefault();
      event?.stopPropagation();

      // Only update if different variant is selected
      if (variant.uid !== currentShade?.uid) {
        setSelectedVariant(variant);
      }
      console.log("variant", variant);
    },
    [currentShade?.uid]
  );

  // const handleCardClick = (e) => {
  //   // Don't trigger card onClick if modal is open
  //   if (isAddToCartOpen) {
  //     e?.preventDefault();
  //     e?.stopPropagation();
  //     return;
  //   }
  //   onClick(e);
  // };



  return (
    <div
      className={`${styles.productCard} ${!product.sellable ? styles.disableCursor : ""
        } ${styles[customClass[0]]} ${styles[customClass[1]]} ${styles[customClass[2]]
        } ${styles.animate} ${gridClass} ${isSlider ? styles.sliderCard : ""}`}

      onMouseEnter={handleMouseEnterInProductCard}
      onMouseLeave={handleMouseLeaveInProductCard}
    >
      <div
        className={`${styles.imageContainer} ${customImageContainerClass}`}
        onMouseEnter={handleImageMouseEnter}
        onMouseLeave={handleImageMouseLeave}
      >

        <FDKLink to={`/product/${displayedProduct.slug}`}>
          {!isMobile && showImageOnHover && imageData.hoverUrl && (
            <div
            >
              <FyImage
                src={imageData.hoverUrl}
                alt={imageData.hoverAlt}
                aspectRatio={aspectRatio}
                isImageFill={isImageFill}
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
              className={`${styles.imageWrapper} relative ${isImageHover && allMediaImages.length > 1 ? styles.imageWrapperHover : ""
                }`}
            >
              {/* Left Arrow */}
              {allMediaImages.length > 1 && (
                <button
                  type="button"
                  className={`absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all ${isHoverOnProductCard ? 'opacity-100' : 'opacity-0'}`}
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
                  isImageFill={isImageFill}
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
                  className={`absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all ${isHoverOnProductCard ? 'opacity-100' : 'opacity-0'}`}
                  onClick={handleNextImage}
                  onMouseDown={(e) => e.stopPropagation()}
                  aria-label="Next image"
                >
                  <SvgWrapper svgSrc="arrow-right" />
                </button>
              )}



              {/* {allMediaImages.length > 1 && (
                <div
                  className={`${styles.mediaSliderContainer} ${styles.hideOnTablet} ${isImageHover && isAutoplaySlider ? styles.mediaSliderContainerHover : ""}`}
                >

                  {shouldAutoplay && (
                    <div className={styles.progressBarsContainer}>
                      {allMediaImages.map((media, index) => {

                        const normalizedSlide = ((currentMediaSlide % allMediaImages.length) + allMediaImages.length) % allMediaImages.length;

                        const isActive = index === normalizedSlide;
                        const isCompleted = normalizedSlide > index;

                        const progressBarKey = isActive
                          ? `active-${index}-${progressKey}-${animationCycleRef.current}`
                          : `inactive-${index}-${progressKey}`;

                        return (
                          <div
                            key={progressBarKey}
                            className={`${styles.sliderProgressBar} ${isActive ? styles.active : ""} ${isCompleted ? styles.completed : ""}`}
                          />
                        );
                      })}
                    </div>
                  )}
                  <Slider
                    {...sliderConfig}
                    ref={mediaSliderRef}
                  >
                    {allMediaImages.map((media, index) => (
                      <div key={index} className={styles.mediaSlide}>
                        <FyImage
                          src={media.url}
                          alt={media.alt || `${product?.brand?.name} | ${product?.name}`}
                          aspectRatio={aspectRatio}
                          mobileAspectRatio={mobileAspectRatio}
                          isImageFill={isImageFill}
                          backgroundColor={imageBackgroundColor}
                          isFixedAspectRatio={true}
                          customClass={styles.productImage}
                          sources={imgSrcSet}
                          defer={index === 0 ? false : true}
                        />
                      </div>
                    ))}
                  </Slider>
                </div>
              )} */}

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
                        globalConfig={globalConfig}
                      />
                    </Modal>
                  </OutsideClickHandler>
                </div>
              )}
            </div>


            <div className={`${styles.addToCartContainer} ${styles.hideOnTablet} relative flex justify-center items-center`}>
              {showAddToCart && isHoverOnProductCard && (
                <>
                  <button
                    // className={styles.addToCart}
                    className="flex items-center gap-2 bg-[#222222] text-white px-4 py-2 cursor-pointer w-full h-[40px] justify-center"
                    onClick={handleAddToCartClick}
                  >

                    <CartIcon width={20} height={20} fill="#ffffff" />
                    <span className="text-[14.5px] leading-[20.71px] tracking-normal font-normal">Select options</span>
                    <div>

                    </div>
                  </button>
                  <div className="cursor-pointer bg-[#ffffff] flex flex-shrink-0 items-center justify-center w-[40px] h-[40px] border-[1px] border-[#222222] box-border "
                    onClick={
                      (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (handleDesktopModal) {
                          handleDesktopModal(displayedProduct?.slug || product?.slug);
                        }
                      }
                    }
                  >
                    <SvgWrapper svgSrc="eye-button-icon" />
                  </div>
                </>

              )}

            </div>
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
            <h3 className={styles.productBrand}>{displayedProduct.brand.name}</h3>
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
                <span
                  className={`${styles["productPrice--regular"]}`}
                >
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
            </div>
          )}

          {/* OPTIMIZED COLOR VARIANTS SECTION */}
          {colorVariants.hasVariants && true && (
            <div className={styles.productVariants}>
              <div className={styles.colorVariants}>
                {orderedVariants.slice(0, 4).map((variant) => {
                  const isSelected = currentShade?.uid === variant.uid;
                  // Check if color is white (handle various formats: fff, ffffff, FFF, FFFFFF)
                  const colorHex = variant.color?.toLowerCase() || "";
                  const isWhite = colorHex === "fff" || colorHex === "ffffff" || colorHex === "white" || colorHex === "";

                  return (
                    <div
                      key={variant.uid}
                      className={`${styles.colorDot} ${isSelected ? styles.currentColor : ""} ${isWhite ? styles.whiteColor : ""}`}
                      style={{ "--color": `#${variant.color}` }}
                      title={variant.color_name || "Color variant"}
                      onClick={(e) => handleVariantClick(e, variant)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${variant.color_name || "color variant"}`}
                    />
                  );
                })}

                {colorVariants.count > 4 && (
                  <span className={styles.moreColors}>
                    +{colorVariants.count - 4}
                  </span>
                )}
              </div>
            </div>
          )}


        </div>

      </div>
    </div>
  );
};

export default ProductCard;
