import React, { useState, useEffect } from "react";
import styles from "./page-not-found.less";
import { FDKLink } from "fdk-core/components";
import { useFPI, useGlobalStore } from "fdk-core/utils";
import { BRAND_DETAILS } from "../../queries/brandsQuery";
import { useThemeConfig } from "../../helper/hooks";
import Skeleton from "../core/skeletons/core/skeleton";

const productTiles = [
  { id: "prod-1", label: "WOMEN" },
  { id: "prod-2", label: "BAGS" },
  { id: "prod-3", label: "MEN" },
  { id: "prod-4", label: "WALLET" },
];

function PageNotFound({ description, className = "" }) {
  const fpi = useFPI();
  const customValue = useGlobalStore(fpi?.getters?.CUSTOM_VALUE) ?? {};
  const [brandDetails, setBrandDetails] = useState(
    customValue?.notFoundBrandDetails ?? null,
  );
  const { globalConfig } = useThemeConfig({ fpi });

  useEffect(() => {
    fpi.custom.setValue("isNotFoundPage", true);
    return () => {
      fpi.custom.setValue("isNotFoundPage", false);
    };
  }, [fpi]);

  useEffect(() => {
    if (customValue?.notFoundBrandDetails && !brandDetails) {
      setBrandDetails(customValue.notFoundBrandDetails);
    }
  }, [customValue?.notFoundBrandDetails, brandDetails]);

  useEffect(() => {
    if (brandDetails) return;
    const fetchBrandDetails = async () => {
      const response = await fpi.executeGQL(BRAND_DETAILS, {
        slug: "levisons",
      });
      const config = response?.data?.brand?.custom_config;
      setBrandDetails(config);
      if (config) {
        fpi.custom.setValue("notFoundBrandDetails", config);
      }
    };
    fetchBrandDetails();
  }, [fpi, brandDetails]);

  return (
    <main
      className={`${styles.page} fontBody pageNotFoundContainer ${className}`}
    >
      <section className={styles.hero}>
        <div className={styles.textContainer}>
          <h1 className={styles.heading}>
            {globalConfig?.page_not_found_title?.value || "Opps!!"}
          </h1>
          <p className={styles.subtext}>
            {description ||
              globalConfig?.page_not_found_description?.value ||
              "We couldn't find that page. But we do have some great things"}
          </p>
        </div>
        <FDKLink to="/" className={styles.ctaLink}>
          <button type="button" className={styles.ctaButton}>
            {globalConfig?.page_not_found_cta?.value || "Continue Shopping"}
          </button>
        </FDKLink>
      </section>

      <section className={styles.productGrid}>
        {brandDetails?.["am-not_found_collection"]?.length > 0
          ? brandDetails?.["am-not_found_collection"]?.map((item) => (
              <FDKLink
                to={item?.target}
                key={item?.asset_key}
                className={styles.productCard}
              >
                <img
                  src={item?.url}
                  alt={item?.asset_key}
                  className={styles.productImage}
                  loading="lazy"
                />
                <span className={styles.productLabel}>{item?.asset_key}</span>
              </FDKLink>
            ))
          : productTiles.map(({ id, label }) => (
              <div key={id} className={styles.productCardLoading}>
                <Skeleton
                  width="100%"
                  height="100%"
                  className={styles.productCardLoadingWave}
                />
              </div>
            ))}
      </section>
    </main>
  );
}

PageNotFound.serverFetch = async ({ fpi }) => {
  try {
    const response = await fpi.executeGQL(BRAND_DETAILS, {
      slug: "levisons",
    });
    const config = response?.data?.brand?.custom_config;
    if (config) {
      fpi.custom.setValue("notFoundBrandDetails", config);
    }
    fpi.custom.setValue("isNotFoundPage", true);
    return response;
  } catch (error) {
    console.error("page-not-found serverFetch error:", error);
    return null;
  }
};

export default PageNotFound;
