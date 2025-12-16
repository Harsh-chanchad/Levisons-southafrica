import React, { useRef, useCallback, useMemo } from "react";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import FyImage from "../../../../components/core/fy-image/fy-image";
import VideoPlayIcon from "../../../../assets/images/video-play.svg";
import ThreeDIcon from "../../../../assets/images/3D.svg";
import styles from "./vertical-thumbnail-slider.less";
import ArrowDownIcon from "../../../../assets/images/arrow-down.svg";

const VerticalThumbnailSlider = ({
  images = [],
  currentIndex = 0,
  onImageSelect = () => { },
  globalConfig = {},
  iconColor = "",
  className = "",
}) => {
  const itemWrapperRef = useRef(null);

  // Calculate visible images - show 4 at a time
  const visibleImages = useMemo(() => {
    if (!images || images.length === 0) return [];

    // Determine the starting index to show 4 images
    // Try to keep currentIndex in the middle if possible
    let startIndex = Math.max(0, currentIndex - 1);

    // Adjust startIndex if we're near the end
    if (startIndex + 4 > images.length) {
      startIndex = Math.max(0, images.length - 4);
    }

    return images.slice(startIndex, startIndex + 4);
  }, [images, currentIndex]);

  // Check if buttons should be disabled
  const canGoUp = useMemo(() => currentIndex > 0, [currentIndex]);
  const canGoDown = useMemo(() => currentIndex < images.length - 1, [currentIndex, images.length]);

  const hasEnoughImages = useMemo(() => images?.length > 4, [images?.length]);

  const getImageURL = useCallback((srcUrl) => {
    if (!srcUrl) return "";
    return `http://img.youtube.com/vi/${srcUrl?.substr(srcUrl?.lastIndexOf("/") + 1)}/0.jpg`;
  }, []);

  // Handle arrow navigation - change active index
  const handleArrowClick = useCallback((direction) => {
    if (direction === "down" && canGoDown) {
      const newIndex = currentIndex + 1;
      if (newIndex < images.length) {
        onImageSelect(newIndex);
      }
    } else if (direction === "up" && canGoUp) {
      const newIndex = currentIndex - 1;
      if (newIndex >= 0) {
        onImageSelect(newIndex);
      }
    }
  }, [currentIndex, canGoUp, canGoDown, images.length, onImageSelect]);

  const handleThumbnailClick = useCallback((e, actualIndex) => {
    e.preventDefault();
    if (actualIndex >= 0 && actualIndex < images.length) {
      onImageSelect(actualIndex);
    }
  }, [images.length, onImageSelect]);

  // Calculate the actual index in the full images array from visible index
  const getActualIndex = useCallback((visibleIndex) => {
    // Determine the starting index of visible images
    let startIndex = Math.max(0, currentIndex - 1);
    if (startIndex + 4 > images.length) {
      startIndex = Math.max(0, images.length - 4);
    }
    return startIndex + visibleIndex;
  }, [currentIndex, images.length]);


  if (!images || images.length === 0) {
    return null;
  }

  return (
    <div className={`${styles.verticalThumbSlider} ${className}`}>
      <div className={styles.thumbWrapper}>
        {/* Up scroll button */}


        <ul
          ref={itemWrapperRef}
          className={`${styles.thumbnailList} ${styles.scrollbarHidden} relative`}

        >
          {images.length > 4 && (
            <button
              type="button"
              className="absolute top-[-10%] left-1/2 -translate-x-1/2 flex items-center 
            justify-center w-6 h-6 bg-[#E9E9E9] border border-[#E9E9E9] rounded-full transition-all duration-300 ease-in-out z-10
             disabled:bg-[#F6F6F7]  disabled:cursor-not-allowed disabled:pointer-events-none rotate-180"
              onClick={() => handleArrowClick("up")}
              aria-label="Previous Image"
              disabled={!canGoUp}
            >
              <SvgWrapper
                svgSrc="arrow-down"
                className={`${!canGoUp ? '[&_svg_path]:fill-[#FFFFFF]' : '[&_svg_path]:fill-[#000000]'}`}
              />
            </button>
          )}
          {visibleImages.map((item, visibleIndex) => {
            const actualIndex = getActualIndex(visibleIndex);
            return (
              <li
                key={`${item?.url || item?.uid || actualIndex}-${actualIndex}`}
                onClick={(e) => handleThumbnailClick(e, actualIndex)}
                className={`${styles.thumbnail} ${item.type === "video" ? styles.flexAlign : ""
                  } ${currentIndex === actualIndex ? styles.active : ""}`}
                style={{ "--icon-color": iconColor }}
              >
                {item.type === "image" && (
                  <FyImage
                    customClass={styles["thumbnailList--item"]}
                    src={item?.url}
                    alt={item?.alt}
                    aspectRatio={0.75}
                    sources={[{ width: 200 }]}
                    globalConfig={globalConfig}
                    isImageCover={true}
                  />
                )}

                {item.type === "video" && (
                  <>
                    {item.url?.includes("youtube") ? (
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
              </li>
            );
          })}
          {images.length > 4 && (
            <button
              type="button"
              className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 flex items-center justify-center w-6 h-6 bg-[#E9E9E9] border border-[#E9E9E9] rounded-full transition-all duration-300 ease-in-out z-10
             disabled:bg-[#F6F6F7]  disabled:cursor-not-allowed disabled:pointer-events-none"
              onClick={() => handleArrowClick("down")}
              aria-label="Next Image"
              disabled={!canGoDown}
            >
              <ArrowDownIcon className="fill-[#000000] disabled:fill-[#F6F6F7]" />
            </button>
          )}
        </ul>


      </div>
    </div>
  );
};

export default VerticalThumbnailSlider;


