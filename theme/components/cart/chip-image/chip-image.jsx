import React from "react";
import { getProductImgAspectRatio } from "../../../helper/utils";
import styles from "./chip-image.less";
import FyImage from "../../core/fy-image/fy-image";

export default function ChipImage({ product, type, imageWidth, globalConfig }) {
  const aspectRatio = getProductImgAspectRatio(globalConfig);
  const productImages = product?.images
    ?.map((image) => image?.url)
    ?.filter(Boolean)
    ?.slice(0, 4);

  const primaryImage = productImages?.[0];

  if (!primaryImage) {
    return null;
  }

  return (
    <FyImage
      customClass={styles.itemImg}
      src={primaryImage}
      alt={product?.name || "Product"}
      aspectRatio={aspectRatio || 0.8}
      mobileAspectRatio={aspectRatio || 0.8}
      sources={[{ width: 300 }]}
      globalConfig={globalConfig}
      isImageCover={true}
      showSkeleton={false}
      isLazyLoaded={false}
      defer={false}
    />
  );
}
