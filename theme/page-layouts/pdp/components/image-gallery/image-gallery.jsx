import React, { useState, useEffect, useRef, Suspense } from "react";
import PicZoom from "../pic-zoom/pic-zoom";
// import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
// import "@gofynd/theme-template/components/core/fy-image/fy-image.css";
import {
  getProductImgAspectRatio,
  isRunningOnClient,
} from "../../../../helper/utils";
import styles from "./image-gallery.less";
import MobileSlider from "../mobile-slider/mobile-slider";
import VideoPlayIcon from "../../../../assets/images/video-play.svg";
import ThreeDIcon from "../../../../assets/images/3D.svg";
import CarouselNavArrowIcon from "../../../../assets/images/carousel-nav-arrow.svg";
import ArrowLeftIcon from "../../../../assets/images/arrow-left.svg";
import ArrowRightIcon from "../../../../assets/images/arrow-right.svg";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";
import { Skeleton } from "../../../../components/core/skeletons";
import FyImage from "../../../../components/core/fy-image/fy-image";
// import LightboxImage from "@gofynd/theme-template/page-layouts/plp/Components/lightbox-image/lightbox-image";
// //import "@gofynd/theme-template/page-layouts/plp/Components/lightbox-image/lightbox-image.css";
const LightboxImage = React.lazy(
  () =>
    import(
      "../../../../page-layouts/pdp/components/lightbox-image/lightbox-image"
    ),
);

function PdpImageGallery({
  isLoading,
  images = [],
  displayThumbnail = true,
  isCustomOrder = false,
  iconColor = "",
  globalConfig = {},
  followed,
  removeFromWishlist,
  addToWishList,
  hiddenDots = false,
  slideTabCentreNone = true,
  hideImagePreview = false,
  handleShare,
  showShareIcon = true,
  imgSources = [],
  isDataLoad = false,
  // Sale tag props (configuration-based)
  showSaleTag = false,
  displayMode = "carousel", // "carousel", "vertical", or "vertical-with-thumbnail"
  onLightboxStateChange, // Callback to notify parent about lightbox state
  handleSearchIconClick, // Callback to trigger search icon click
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [enableLightBox, setEnableLightBox] = useState(false);
  const [resumeVideo, setResumeVideo] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const { t } = useGlobalTranslation("translation");
  const itemWrapperRef = useRef(null);
  const thumbnailSidebarRef = useRef(null);
  const mainImagesRefs = useRef([]);
  const verticalContainerRef = useRef(null);
  const onLightboxStateChangeRef = useRef(onLightboxStateChange);
  onLightboxStateChangeRef.current = onLightboxStateChange;
  const fpi = useFPI();
  const product = useGlobalStore(fpi.getters.PRODUCT);
  const productDetails = product.product_details;
  const handleVerticalContainerWheel = (event) => {
    const container = verticalContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const { deltaY } = event;
    const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
    const pageAtTop = window.scrollY <= 0;

    // Prefer scrolling the page first when scrolling up
    if (deltaY < 0) {
      if (!pageAtTop) {
        event.preventDefault();
        window.scrollBy({ top: deltaY, left: 0 });
        return;
      }
      // Page is already at top; allow container to process upward scroll
      return;
    }

    // When scrolling down and container reached bottom, pass scroll to page
    if (deltaY > 0 && atBottom) {
      event.preventDefault();
      window.scrollBy({ top: deltaY, left: 0 });
    }
  };

  const currentMedia = {
    src: images?.[currentImageIndex]?.url || "",
    type: images?.[currentImageIndex]?.type || "",
    alt: images?.[currentImageIndex]?.alt || "",
  };

  useEffect(() => {
    if (isRunningOnClient()) {
      const classList = document.body?.classList;

      if (enableLightBox && classList) {
        classList.add("remove-scroll");
      } else {
        classList.remove("remove-scroll");
      }

      // Hide copilot widget when lightbox is open (widget may use inline styles or live in a different context)
      const copilotEl = document.getElementById("widget-copilot");
      if (copilotEl) {
        if (enableLightBox) {
          copilotEl.style.setProperty("display", "none", "important");
        } else {
          copilotEl.style.removeProperty("display");
        }
      }
    }

    // Notify parent component about lightbox state change (use ref to avoid re-running when callback identity changes)
    onLightboxStateChangeRef.current?.(enableLightBox);
  }, [enableLightBox]);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [images]);

  // Track thumbnail overflow availability
  useEffect(() => {
    const container = itemWrapperRef.current;
    if (!container || hiddenDots) return;

    // Initial check with delay to ensure images are loaded and container has final dimensions
    const checkScrollState = () => {
      // Use requestAnimationFrame to ensure DOM is fully rendered
      requestAnimationFrame(() => {
        setTimeout(() => {
          updateThumbScrollState();
        }, 50);
      });
    };

    // Immediate check
    updateThumbScrollState();

    // Delayed check to catch late-loading images
    checkScrollState();

    // Additional check after a longer delay for edge cases
    const delayedCheck = setTimeout(() => {
      updateThumbScrollState();
    }, 300);

    const handleScroll = () => updateThumbScrollState();
    container.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", checkScrollState);

    // Listen for image load events to recalculate scroll state
    const imageElements = container.querySelectorAll("img");
    const imageLoadHandlers = [];
    imageElements.forEach((img) => {
      const handler = () => {
        checkScrollState();
      };
      img.addEventListener("load", handler);
      imageLoadHandlers.push({ img, handler });
      // If image is already loaded, trigger check
      if (img.complete) {
        checkScrollState();
      }
    });

    // Use ResizeObserver to detect container size changes
    const resizeObserver = new ResizeObserver(() => {
      checkScrollState();
    });
    resizeObserver.observe(container);

    return () => {
      clearTimeout(delayedCheck);
      container.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", checkScrollState);
      imageLoadHandlers.forEach(({ img, handler }) => {
        img.removeEventListener("load", handler);
      });
      resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images?.length, hiddenDots, isLoading]);

  // Auto-scroll active thumbnail into view for vertical-with-thumbnail mode
  useEffect(() => {
    if (
      displayMode === "vertical-with-thumbnail" &&
      thumbnailSidebarRef.current
    ) {
      const activeThumbnail =
        thumbnailSidebarRef.current.querySelector(".activeThumbnail");
      if (activeThumbnail) {
        activeThumbnail.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
      }
    }
  }, [currentImageIndex, displayMode]);

  // Intersection observer to auto-update currentImageIndex based on container scroll
  useEffect(() => {
    if (displayMode !== "vertical-with-thumbnail" || !isRunningOnClient()) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.imageIndex, 10);
            if (!Number.isNaN(index)) {
              setCurrentImageIndex(index);
            }
          }
        });
      },
      {
        root: verticalContainerRef.current,
        rootMargin: "-50% 0px -50% 0px", // Trigger when image is in center of container viewport
        threshold: 0,
      },
    );

    const currentRefs = mainImagesRefs.current;
    currentRefs.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      currentRefs.forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, [displayMode, images]);

  // Rely on CSS overscroll-behavior to prevent page scroll chaining

  const setMainImage = (e, index) => {
    e.preventDefault();
    if (index >= 0) {
      setCurrentImageIndex(index);
    }
  };

  const getImageURL = (srcUrl) =>
    /* eslint-disable no-unsafe-optional-chaining */
    `http://img.youtube.com/vi/${srcUrl?.substr(srcUrl?.lastIndexOf("/") + 1)}/0.jpg`;

  // Thumbnail horizontal scroll helpers
  const updateThumbScrollState = () => {
    const container = itemWrapperRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    // Use a more lenient threshold to account for sub-pixel rendering
    const threshold = 1;
    const isOverflow = scrollWidth > clientWidth + threshold;
    setCanScrollLeft(isOverflow && scrollLeft > threshold);
    setCanScrollRight(
      isOverflow && scrollLeft + clientWidth < scrollWidth - threshold,
    );
  };

  const prevSlide = () => {
    if (currentImageIndex === 0) {
      return;
    } // cannot move backward
    if (!hiddenDots && itemWrapperRef.current) {
      itemWrapperRef.current.scrollLeft -= 75;
      updateThumbScrollState();
    }
    setCurrentImageIndex((prevIndex) => prevIndex - 1);
  };

  const nextSlide = () => {
    if (currentImageIndex === images.length - 1) {
      return;
    } // cannot move forward
    if (!hiddenDots && itemWrapperRef.current) {
      itemWrapperRef.current.scrollLeft += 75;
      updateThumbScrollState();
    }
    setCurrentImageIndex((prevIndex) => prevIndex + 1);
  };

  const scrollThumbsLeft = () => {
    const container = itemWrapperRef.current;
    if (!container) return;
    container.scrollBy({ left: -120, behavior: "smooth" });
  };

  const scrollThumbsRight = () => {
    const container = itemWrapperRef.current;
    if (!container) return;
    container.scrollBy({ left: 120, behavior: "smooth" });
  };

  const openGallery = (index = 0) => {
    setSelectedImageIndex(index);
    setEnableLightBox(true);
  };

  const openGalleryFromCarousel = () => {
    setSelectedImageIndex(currentImageIndex);
    setEnableLightBox(true);
  };

  const renderTag = () => {
    // Check conditions in order of priority
    if (!productDetails.sizes?.sellable) {
      // Out of stock
      return (
        <div className={`${styles.saleTag} `}>
          <span>{t("resource.common.out_of_stock")}</span>
        </div>
      );
    } else if (productDetails.teaser_tag && showSaleTag) {
      // Teaser tag
      return (
        <div className={styles.saleTag}>
          <span>{productDetails.teaser_tag.substring(0, 14)}</span>
        </div>
      );
    } else if (
      (productDetails.discount || productDetails.attributes?.discount) &&
      productDetails.sizes?.sellable &&
      showSaleTag
    ) {
      // Sale badge
      return (
        <div className={`${styles.saleTag} `}>
          <span>{t("resource.common.sale")}</span>
        </div>
      );
    }
    return null;
  };
  // Render Carousel Mode
  const renderCarouselMode = () => (
    <div className={`${styles.imageGallery} ${styles.desktop}`}>
      <div className={styles.flexAlignCenter}>
        {/* <div
          className={`${styles.carouselArrow} ${
            styles["carouselArrow--left"]
          } ${currentImageIndex <= 0 ? styles.disableArrow : ""}`}
          onClick={prevSlide}
        >
          <CarouselNavArrowIcon />
        </div> */}
        <div className={styles.imageBox}>
          {isLoading ? (
            <Skeleton
              width={"100%"}
              aspectRatio={getProductImgAspectRatio(globalConfig)}
            />
          ) : (
            <PicZoom
              customClass={styles.imageItem}
              source={currentMedia.src}
              type={currentMedia.type}
              alt={currentMedia.alt}
              currentIndex={currentImageIndex}
              sources={imgSources}
              onClickImage={openGalleryFromCarousel}
              resumeVideo={resumeVideo}
              globalConfig={globalConfig}
              followed={followed}
              removeFromWishlist={removeFromWishlist}
              addToWishList={addToWishList}
              hideImagePreview={hideImagePreview}
              showWishlist={true}
              handleSearchIconClick={handleSearchIconClick}
            />
          )}
          <div className={styles.saleTagContainer}>
            {isDataLoad ? (
              <Skeleton width={"44px"} className={styles.skeletonSaleTag} />
            ) : (
              renderTag()
            )}
          </div>
          {isCustomOrder && (
            <div className={`${styles.badge} ${styles.b4}`}>
              {t("resource.product.made_to_order")}
            </div>
          )}
        </div>
        {/* <div
          className={`${styles.carouselArrow} ${currentImageIndex >= images.length - 1 ? styles.disableArrow : ""
            }`}
          onClick={nextSlide}
        >
          <CarouselNavArrowIcon />
        </div> */}
      </div>

      {!hiddenDots && (
        <div
          className={`${styles.thumbSlider} ${
            displayThumbnail ? "" : styles.hidden
          }}`}
        >
          <div
            className={`${styles.thumbWrapper} ${
              images && images.length < 5 ? styles.removeWidth : ""
            } relative`}
          >
            {canScrollLeft && (
              <button
                type="button"
                aria-label={t("resource.facets.prev")}
                onClick={() => {
                  scrollThumbsLeft();
                  prevSlide();
                }}
                className={`hidden md:flex justify-center items-center absolute left-0 top-1/2 -translate-y-1/2 
                  z-10 shadow-md border border-[#d4d1d1] hover:bg-white transition duration-200 w-[20px] h-full border-r-0
                  bg-gradient-to-l from-transparent via-white/80 to-white ${!canScrollLeft ? "opacity-40 cursor-not-allowed" : ""}`}
                disabled={!canScrollLeft}
                style={{ display: canScrollLeft ? undefined : "none" }}
              >
                <div className="w-full h-full flex items-center justify-center">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 15 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9.5625 3.625L5.9375 7.25L9.5625 10.875"
                      stroke="#424242"
                      stroke-width="1.20833"
                      stroke-miterlimit="10"
                      stroke-linecap="square"
                    />
                  </svg>
                </div>
              </button>
            )}

            <ul
              ref={itemWrapperRef}
              className={`${styles.thumbnailList} ${
                styles.scrollbarHidden
              } ${images && images?.length < 5 ? styles.fitContent : ""} relative`}
            >
              {/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */}
              {images.map((item, index) =>
                isLoading ? (
                  <Skeleton
                    width={"100%"}
                    aspectRatio={getProductImgAspectRatio(globalConfig)}
                  />
                ) : (
                  <li
                    key={index}
                    onClick={(e) => setMainImage(e, index)}
                    className={`${styles.thumbnail} ${
                      item.type === "video" ? styles.flexAlign : ""
                    } ${currentImageIndex === index ? styles.active : ""}`}
                    style={{ "--icon-color": iconColor }}
                  >
                    <div className={styles.thumbnailMedia}>
                      {item.type === "image" && (
                        <FyImage
                          customClass={`${styles["thumbnailList--item"]}`}
                          src={item?.url}
                          alt={item?.alt}
                          aspectRatio={getProductImgAspectRatio(globalConfig)}
                          sources={[{ width: 200 }]}
                          globalConfig={globalConfig}
                          isImageFill={globalConfig?.img_fill}
                        />
                      )}
                      {item.type === "video" && (
                        <>
                          {item.url.includes("youtube") ? (
                            <img
                              className={`${styles["thumbnailList--item"]} ${styles.videoThumbnail}`}
                              src={getImageURL(item.url)}
                              alt={item.alt}
                            />
                          ) : (
                            <video
                              className={`${styles["thumbnailList--item"]} ${styles.videoThumbnail}`}
                              src={item?.url}
                            />
                          )}
                          <VideoPlayIcon className={styles.videoPlayIcon} />
                        </>
                      )}
                      {item.type === "3d_model" && (
                        <ThreeDIcon className={styles.modelIcon} />
                      )}
                    </div>
                  </li>
                ),
              )}
            </ul>

            {canScrollRight && (
              <button
                type="button"
                aria-label={t("resource.facets.next")}
                onClick={() => {
                  scrollThumbsRight();
                  nextSlide();
                }}
                className={`hidden md:flex justify-center items-center absolute right-0 
                  top-1/2 -translate-y-1/2 z-10 shadow-md border border-[#d4d1d1] hover:bg-white transition duration-200 w-[20px] h-full border-r-0
                  bg-gradient-to-r from-transparent via-white/80 to-white ${!canScrollRight ? "opacity-40 cursor-not-allowed" : ""}`}
                disabled={!canScrollRight}
                style={{ display: canScrollRight ? undefined : "none" }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5.4375 10.875L9.0625 7.25L5.4375 3.625"
                    stroke="#424242"
                    stroke-width="1.20833"
                    stroke-miterlimit="10"
                    stroke-linecap="square"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // Render Vertical Mode
  const renderVerticalMode = () => (
    <div className={`${styles.imageGallery} ${styles.desktop}`}>
      <div className={styles.verticalImageContainer}>
        {images.map((item, index) => (
          <div key={index} className={styles.verticalImageItem}>
            <PicZoom
              customClass={styles.imageItem}
              source={item.url}
              type={item.type}
              alt={item.alt}
              currentIndex={index}
              sources={imgSources}
              onClickImage={openGallery.bind(null, index)}
              resumeVideo={resumeVideo}
              globalConfig={globalConfig}
              followed={followed}
              removeFromWishlist={removeFromWishlist}
              addToWishList={addToWishList}
              hideImagePreview={hideImagePreview}
              showWishlist={false}
              handleSearchIconClick={handleSearchIconClick}
            />
            {/* Sale Tag - Configuration-based */}
            {/* {showSaleTag && (
              <div>
                <span className={styles.saleTag}>
                  {t("resource.common.sale")}
                </span>
              </div>
            )} */}
            <div className={styles.saleTagContainer}>
              {index === 0 && !isDataLoad ? (
                renderTag()
              ) : (
                <Skeleton width={"44px"} className={styles.skeletonSaleTag} />
              )}
            </div>
            {isCustomOrder && index === 0 && (
              <div className={`${styles.badge} ${styles.b4}`}>
                {t("resource.product.made_to_order")}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // Render Vertical with Thumbnail Mode
  const renderVerticalWithThumbnailMode = () => (
    <div
      className={`${styles.imageGallery} ${styles.desktop} ${styles.verticalWithThumbnailLayout}`}
    >
      <div
        className={styles.verticalWithThumbnailContainer}
        ref={verticalContainerRef}
        onWheel={handleVerticalContainerWheel}
      >
        {/* Thumbnail Sidebar */}
        <div className={styles.thumbnailSidebar} ref={thumbnailSidebarRef}>
          <div className={styles.thumbnailListVertical}>
            {images.map((item, index) => (
              <div
                key={index}
                className={`${styles.thumbnailItem} ${
                  currentImageIndex === index ? styles.activeThumbnail : ""
                }`}
                onClick={() => {
                  setCurrentImageIndex(index);
                  // Smooth scroll to corresponding main image
                  if (
                    displayMode === "vertical-with-thumbnail" &&
                    mainImagesRefs.current[index]
                  ) {
                    mainImagesRefs.current[index].scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                  }
                }}
                style={{ "--icon-color": iconColor }}
              >
                {item.type === "image" && (
                  <FyImage
                    customClass={styles.thumbnailImage}
                    src={item?.url}
                    alt={item?.alt}
                    aspectRatio={getProductImgAspectRatio(globalConfig)}
                    sources={[{ width: 200 }]}
                    globalConfig={globalConfig}
                    isImageFill={globalConfig?.img_fill}
                  />
                )}
                {item.type === "video" && (
                  <div className={styles.thumbnailVideoContainer}>
                    {item.url.includes("youtube") ? (
                      <img
                        className={styles.thumbnailImage}
                        src={getImageURL(item.url)}
                        alt={item.alt}
                      />
                    ) : (
                      <video
                        className={styles.thumbnailImage}
                        src={item?.url}
                      />
                    )}
                    <VideoPlayIcon className={styles.videoPlayIcon} />
                  </div>
                )}
                {item.type === "3d_model" && (
                  <div className={styles.thumbnail3DContainer}>
                    <ThreeDIcon className={styles.modelIcon} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main Images Vertical Line */}
        <div className={styles.mainImagesArea}>
          <div className={styles.mainImagesVertical}>
            {images.map((item, index) => (
              <div
                key={index}
                className={styles.mainImageItem}
                ref={(el) => {
                  mainImagesRefs.current[index] = el;
                }}
                data-image-index={index}
              >
                <PicZoom
                  customClass={styles.imageItem}
                  source={item.url}
                  type={item.type}
                  alt={item.alt}
                  currentIndex={index}
                  sources={imgSources}
                  onClickImage={openGallery.bind(null, index)}
                  resumeVideo={resumeVideo}
                  globalConfig={globalConfig}
                  followed={followed}
                  removeFromWishlist={removeFromWishlist}
                  addToWishList={addToWishList}
                  hideImagePreview={hideImagePreview}
                  showWishlist={false}
                  handleSearchIconClick={handleSearchIconClick}
                />
                <div className={styles.saleTagContainer}>
                  {index === 0 && !isDataLoad ? (
                    renderTag()
                  ) : (
                    <Skeleton
                      width={"44px"}
                      className={styles.skeletonSaleTag}
                    />
                  )}
                </div>
                {isCustomOrder && index === 0 && (
                  <div className={`${styles.badge} ${styles.b4}`}>
                    {t("resource.product.made_to_order")}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderByMode = () => {
    if (displayMode === "carousel") {
      return renderCarouselMode();
    }
    if (displayMode === "vertical-with-thumbnail") {
      return renderVerticalWithThumbnailMode();
    }
    return renderVerticalMode();
  };

  return (
    <div className={styles.galleryBox}>
      {renderByMode()}

      <div className={styles.mobile}>
        {isLoading ? (
          <Skeleton
            width={"100%"}
            aspectRatio={getProductImgAspectRatio(globalConfig)}
          />
        ) : (
          <MobileSlider
            images={images}
            onImageClick={() => openGallery()}
            isCustomOrder={isCustomOrder}
            resumeVideo={resumeVideo}
            globalConfig={globalConfig}
            followed={followed}
            sources={imgSources}
            removeFromWishlist={removeFromWishlist}
            addToWishList={addToWishList}
            setCurrentImageIndex={setCurrentImageIndex}
            slideTabCentreNone={slideTabCentreNone}
            handleShare={handleShare}
            showShareIcon={showShareIcon}
            showSaleTag={showSaleTag}
            renderTag={renderTag}
            isDataLoad={isDataLoad}
          />
        )}
      </div>

      {enableLightBox && (
        <Suspense fallback={<div />}>
          <LightboxImage
            images={images}
            showCaption={false}
            showLightBox={enableLightBox}
            iconColor={iconColor}
            toggleResumeVideo={() => setResumeVideo((prev) => !prev)}
            globalConfig={globalConfig}
            closeGallery={() => setEnableLightBox(false)}
            currentIndex={selectedImageIndex}
            imgSources={imgSources}
          />
        </Suspense>
      )}
    </div>
  );
}

export default PdpImageGallery;
