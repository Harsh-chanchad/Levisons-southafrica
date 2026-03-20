import React, { useState, useEffect, useRef } from "react";
import { useGlobalTranslation } from "fdk-core/utils";
import { motion, useInView } from "framer-motion";
import styles from "./fy-image.less";
import { ImageSkeleton } from "../skeletons";
import { isRunningOnClient, transformImage } from "../../../helper/utils";

const IMAGE_SIZES = [
  "original",
  "30x0",
  "44x0",
  "50x0",
  "60x60",
  "66x0",
  "75x0",
  "90x90",
  "100x0",
  "130x200",
  "135x0",
  "270x0",
  "312x480",
  "360x0",
  "400x0",
  "500x0",
  "540x0",
  "720x0",
  "resize-(w|h)?:[0-9]+(,)?(w|h)*(:)?[0-9]*",
];

function searchStringInArray(str, strArray) {
  if (typeof str !== "string") return "";
  for (let j = 0; j < strArray.length; j += 1) {
    if (str?.match(new RegExp(`/${strArray[j]}/`))) return strArray[j];
  }
  return "";
}

function getValidAspectRatio(value) {
  const ratio = Number(value);
  return ratio > 0 ? ratio : 1;
}

function getIntrinsicDimensions(sources = [], aspectRatio = 1) {
  const availableWidths = sources
    .map((source) => Number(source?.width))
    .filter((width) => Number.isFinite(width) && width > 0);
  const width =
    availableWidths.length > 0 ? Math.max(...availableWidths) : 1000;
  const ratio = getValidAspectRatio(aspectRatio);
  const height = Math.max(1, Math.round(width / ratio));
  return { width, height };
}

function buildSizesAttribute(sources = []) {
  if (!Array.isArray(sources) || sources.length === 0) {
    return "100vw";
  }

  const rules = sources
    .map((source) => {
      const width = Number(source?.width);
      if (!Number.isFinite(width) || width <= 0) return "";
      const min = source?.breakpoint?.min;
      const max = source?.breakpoint?.max;

      if (Number.isFinite(min) && Number.isFinite(max)) {
        return `(min-width: ${min}px) and (max-width: ${max}px) ${width}px`;
      }
      if (Number.isFinite(min)) {
        return `(min-width: ${min}px) ${width}px`;
      }
      if (Number.isFinite(max)) {
        return `(max-width: ${max}px) ${width}px`;
      }
      return `${width}px`;
    })
    .filter(Boolean);

  if (rules.length === 0) {
    return "100vw";
  }

  if (!rules.some((rule) => !rule.includes(")"))) {
    const fallbackWidth = Number(sources[sources.length - 1]?.width);
    rules.push(
      Number.isFinite(fallbackWidth) && fallbackWidth > 0
        ? `${fallbackWidth}px`
        : "100vw",
    );
  }

  return rules.join(", ");
}

const FyImage = ({
  backgroundColor = "#ffffff",
  src = "",
  placeholder = "",
  alt = "",
  aspectRatio = 1,
  mobileAspectRatio = 1,
  showSkeleton = false,
  showOverlay = false,
  overlayColor = "#ffffff",
  sources = [
    { breakpoint: { min: 1980 }, width: 1024 },
    { breakpoint: { min: 1024 }, width: 780 },
    { breakpoint: { min: 780 }, width: 600 },
    { breakpoint: { min: 600 }, width: 480 },
    { breakpoint: { max: 361 }, width: 361 },
  ],
  isLazyLoaded = true,
  priority = false,
  blurWidth = 50,
  isFixedAspectRatio = true,
  customClass,
  imgClassName,
  wrapperStyle,
  overlayCustomClass,
  globalConfig,
  defer = true,
  isImageCover = false,
  renderMode = "default",
  onImageError = null,
  isImageCoverCenter = false,
}) => {
  const shouldSkipTransform = (url) => {
    return !!(url && /cdn\.pixelbin\.io/i.test(url));
  };

  const resolvedSkipTransform = shouldSkipTransform(src);

  const { t } = useGlobalTranslation("translation");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const imgWrapperRef = useRef(null);
  // const THEME = useGlobalStore(fpi.getters.THEME);
  // const globalConfig = THEME?.config?.list[0]?.global_config?.custom?.props;
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true });
  const shouldLazyLoad =
    isLazyLoaded && !priority && defer !== false && renderMode !== "imgOnly";
  const shouldAnimate = isClient && !priority;
  const imageSizes = buildSizesAttribute(sources);
  const { width: intrinsicWidth, height: intrinsicHeight } =
    getIntrinsicDimensions(sources, aspectRatio);
  useEffect(() => {
    if (isRunningOnClient()) {
      setIsClient(true);
    }
    const handleIntersection = (entries) => {
      if (entries?.[0]?.isIntersecting) {
        setIsIntersecting(true);
      }
    };

    const observer = new IntersectionObserver(handleIntersection);

    if (shouldLazyLoad && renderMode !== "imgOnly") {
      const target = imgWrapperRef.current;
      if (target instanceof Element) {
        observer.observe(target);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [shouldLazyLoad, renderMode]);

  useEffect(() => {
    setIsError(false);
    setIsLoading(true);
  }, [src]);

  const dynamicStyles = {
    "--aspect-ratio-desktop": `${aspectRatio}`,
    "--aspect-ratio-mobile": `${mobileAspectRatio}`,
    "--bg-color": `${globalConfig?.img_container_bg || backgroundColor}`,
  };

  const overlayStyles = {
    "--overlay-bgcolor": overlayColor,
  };

  const getSrc = () => {
    if (resolvedSkipTransform) {
      return isError ? placeholder : src;
    }

    if (!isResizable()) {
      return isError ? placeholder : src;
    }

    const key = searchStringInArray(src, IMAGE_SIZES);

    if (shouldLazyLoad && !isIntersecting) {
      return transformImage(src, key, blurWidth);
    }

    if (isError) {
      return placeholder;
    } else {
      return transformImage(src);
    }
  };

  function getImageType() {
    return src.split(/[#?]/)[0].split(".").pop().trim();
  }

  function isResizable() {
    const notResizableFormat = ["gif", "svg"];
    return !notResizableFormat.includes(getImageType().toLowerCase());
  }

  const fallbackSrcset = () => {
    let url = src;

    if (shouldLazyLoad && !isIntersecting) {
      return "";
    }

    if (isError) {
      url = placeholder;
    }

    if (resolvedSkipTransform) {
      return sources.map((s) => `${url} ${s.width}w`).join(", ");
    }

    const key = searchStringInArray(url, IMAGE_SIZES);

    return sources
      .map((s) => {
        let src = url;

        if (key) {
          src = transformImage(url, key, s.width);
        }

        return `${src} ${s.width}w`;
      })
      .join(", ");
  };

  const getLazyLoadSources = () =>
    sources?.map((source) => {
      source.media = getMedia(source);
      source.srcset = getUrl(
        source.blurWidth ?? blurWidth,
        source.url,
        source.blurHeight,
      );
      return source;
    });

  const getSources = () => {
    // if (isLazyLoaded && !isIntersecting) {
    //   return getLazyLoadSources();
    // }

    return getLazyLoadSources().map((source) => {
      source.srcset = getUrl(source.width, source.url);
      return source;
    });
  };

  const getMedia = (source) => {
    if (source.breakpoint) {
      const min =
        (source.breakpoint.min && `(min-width: ${source.breakpoint.min}px)`) ||
        "";
      const max =
        (source.breakpoint.max && `(max-width: ${source.breakpoint.max}px)`) ||
        "";

      if (min && max) {
        return `${min} ${t("resource.common.and")} ${max}`;
      } else {
        return min || max;
      }
    } else {
      return "";
    }
  };

  const getUrl = (width, url = src) => {
    if (isError) {
      url = placeholder;
    }

    if (resolvedSkipTransform) {
      return url;
    }

    const key = searchStringInArray(url, IMAGE_SIZES);

    if (key) {
      return transformImage(url, key, width);
    }
    return transformImage(url);
  };

  const onError = () => {
    if (shouldLazyLoad && !isIntersecting) {
      return;
    }
    if (typeof onImageError === "function") {
      onImageError();
    }
    setIsError(true);
    setIsLoading(false);
  };

  const onLoad = (e) => {
    setIsLoading(false);
    // You can emit events or perform any other actions here
  };

  if (renderMode === "imgOnly") {
    return (
      <img
        className={`${styles.fyImg} ${imgClassName || ""}`}
        srcSet={fallbackSrcset()}
        sizes={imageSizes}
        src={getSrc()}
        width={intrinsicWidth}
        height={intrinsicHeight}
        alt={alt}
        onError={onError}
        onLoad={onLoad}
        loading={priority || defer === false ? "eager" : "lazy"}
        fetchpriority={priority || defer === false ? "high" : "low"}
        decoding="async"
      />
    );
  }

  return (
    <div
      className={`${styles.imageWrapper} ${
        globalConfig?.img_fill || isImageCover ? styles.fill : ""
      } ${!isFixedAspectRatio ? styles.noFixedAspect : ""} ${
        customClass || ""
      }${isImageCoverCenter ? ` ${styles.fillCenter}` : ""}
      `}
      style={{ ...dynamicStyles, ...(wrapperStyle || {}) }}
      ref={imgWrapperRef}
    >
      {showOverlay && (
        <div
          className={`${styles.overlay} ${overlayCustomClass}`}
          style={overlayStyles}
        ></div>
      )}
      <motion.div
        ref={ref}
        initial={shouldAnimate ? { opacity: 0, y: 15 } : null} // Initial state: transparent and slightly below
        animate={
          shouldAnimate
            ? { opacity: isInView ? 1 : 0, y: isInView ? 0 : 15 }
            : null
        } // Animate to visible and position in place
        transition={{ duration: 0.8 }} // Duration of the animation
      >
        <picture>
          {getSources().map((source, index) => (
            <source
              key={index}
              media={source.media}
              srcSet={source.srcset}
              type="image/webp"
            />
          ))}
          <img
            className={`${styles.fyImg} ${imgClassName || ""}`}
            style={{
              display: !showSkeleton || !isLoading ? "block" : "none",
            }}
            srcSet={fallbackSrcset()}
            sizes={imageSizes}
            src={getSrc()}
            width={intrinsicWidth}
            height={intrinsicHeight}
            alt={alt}
            onError={onError}
            onLoad={onLoad}
            loading={priority || defer === false ? "eager" : "lazy"}
            fetchpriority={priority || defer === false ? "high" : "low"}
            decoding="async"
          />
          {showSkeleton && (
            <ImageSkeleton
              className={styles.fyImg}
              aspectRatio={aspectRatio}
              mobileAspectRatio={mobileAspectRatio}
            />
          )}
        </picture>
      </motion.div>
    </div>
  );
};

export default FyImage;
