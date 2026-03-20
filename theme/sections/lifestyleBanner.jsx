import React from "react";
import styles from "../styles/sections/lifestyleBanner.less";
import Strip from "../components/Strip/strip";
import { useFPI } from "fdk-core/utils";
import FyImage from "../components/core/fy-image/fy-image";

const Component = ({ props, globalConfig }) => {
  const fpi = useFPI();
  const titleValue = props?.title?.value ?? "";
  const imageValue = props?.image_picker?.value ?? "";
  const mobileImageValue = props?.mobile_image?.value ?? imageValue;
  return (
    <section className={styles.lifestyleBannerSection}>
      <div className={styles.titleContainer}>
        <h1 className={styles.title}>{titleValue}</h1>
        <Strip />
      </div>
      <div>
        <FyImage
          src={imageValue || mobileImageValue}
          aspectRatio={2.5}
          mobileAspectRatio={2.5}
          sources={[
            { breakpoint: { min: 1440 }, width: 1440 },
            { breakpoint: { min: 1024 }, width: 1024 },
            { breakpoint: { min: 768 }, width: 768 },
            { breakpoint: { max: 767 }, width: 740 },
            { breakpoint: { max: 480 }, width: 480 },
          ]}
          globalConfig={globalConfig}
          customClass={styles.lifestyleBannerImage}
          isImageCoverCenter={true}
        />
      </div>
    </section>
  );
};

export const settings = {
  label: "Lifestyle Banner",
  props: [
    {
      id: "title",
      label: "Title",
      type: "text",
    },
    {
      id: "image_picker",
      label: "Image",
      type: "image_picker",
      default: "",
      options: {
        aspect_ratio: "16:9",
      },
    },
    {
      id: "mobile_image",
      label: "Mobile Image",
      type: "image_picker",
      default: "",
      options: {
        aspect_ratio: "16:9",
      },
    },
    {
      id: "url",
      label: "URL",
      type: "url",
      default: "",
    },
  ],
};

export default Component;
