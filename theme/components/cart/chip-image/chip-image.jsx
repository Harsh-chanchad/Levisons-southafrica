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
      sources={[{ width: imageWidth || 250 }]}
      aspectRatio={aspectRatio || 0.8}
      mobileAspectRatio={aspectRatio || 0.8}
      globalConfig={globalConfig}
      isImageCover={true} // ← Changed from isImageFill
      showSkeleton={false}
      isLazyLoaded={false} // ← Disable lazy loading for cart (important!)
      defer={false} // ← Load images immediately
    />
  );
}
