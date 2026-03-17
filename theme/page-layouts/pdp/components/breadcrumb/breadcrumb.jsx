import React from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./breadcrumb.less";
import { useGlobalTranslation } from "fdk-core/utils";

function BreadCrumb({ productData, config, customClass }) {
  const { t } = useGlobalTranslation("translation");

  return (
    <div
      className={`${styles.breadcrumbs} captionNormal ${styles.breadcrumbWrap} ${customClass}`}
    >
      <span>
        <FDKLink to={"/"}>{t("resource.common.breadcrumb.home")}</FDKLink>
        <span className={styles.separator}>&nbsp;/&nbsp;</span>
      </span>
      {/* {productData?.attributes?.["custom-attribute-1"] && (
        <span>
          <FDKLink
            to={`/collection/${productData?.attributes?.["custom-attribute-1"].toLowerCase()}`}
          >
            {productData?.attributes?.["custom-attribute-1"]}
          </FDKLink>
          <span className={styles.separator}>&nbsp;/&nbsp;</span>
        </span>
      )}
      {productData?.attributes?.["custom-attribute-2"] && (
        <span>
          <FDKLink
            to={`/collection/${productData?.attributes?.["custom-attribute-2"].toLowerCase()}`}
          >
            {productData?.attributes?.["custom-attribute-2"]}
          </FDKLink>
          <span className={styles.separator}>&nbsp;/&nbsp;</span>
        </span>
      )} */}
      {productData?.attributes?.["custom-attribute-1"] && (
        <span>
          <FDKLink
            to={`${productData?.attributes?.["custom-attribute-3"] ? `/collection/${productData?.attributes?.["custom-attribute-3"]?.toLowerCase()}` : "#"}`}
          >
            {productData?.attributes?.["custom-attribute-1"]}
          </FDKLink>
          <span className={styles.separator}>&nbsp;/&nbsp;</span>
        </span>
      )}
      {productData?.attributes?.["custom-attribute-2"] && (
        <span>
          <FDKLink
            to={`${productData?.attributes?.["custom-attribute-4"] ? `/collection/${productData?.attributes?.["custom-attribute-4"]?.toLowerCase()}` : "#"}`}
          >
            {productData?.attributes?.["custom-attribute-2"]}
          </FDKLink>
          <span className={styles.separator}>&nbsp;/&nbsp;</span>
        </span>
      )}
      {productData?.name && (
        <span className={styles.active}>{productData?.name}</span>
      )}
    </div>
  );
}

export default BreadCrumb;
