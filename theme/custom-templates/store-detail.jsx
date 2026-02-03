import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useFPI, useGlobalStore } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import { useThemeConfig, useGoogleMapConfig } from "../helper/hooks";
import { findStoreBySlug } from "../helper/utils";
import styles from "../components/store-detail/styles/storeDetail.less";
import IntroVideoSection from "../components/store-detail/IntroVideoSection";
import StoreInfoSection from "../components/store-detail/StoreInfoSection";
import CoachHandbag from "../components/store-detail/CoachHandbag";
import ProductShowcase from "../components/store-detail/ProductShowcase";
import StoreMapSection from "../components/store-detail/StoreMapSection";

const STORE_LOCATOR_API_URL = "/ext/store-locator/v1.0/getStores/?perPage=100";

function StoreDetail() {
  const fpi = useFPI();
  const { storeSlug } = useParams();
  const { globalConfig } = useThemeConfig({ fpi });
  const { mapApiKey } = useGoogleMapConfig({ fpi });
  const customValue = useGlobalStore(fpi.getters.CUSTOM_VALUE);

  const storeList = customValue?.storeData ?? [];
  const [currentStore, setCurrentStore] = useState(null);

  // Single fetch point: only when store list is empty (e.g. direct link to store detail)
  useEffect(() => {
    if (!storeList || storeList.length === 0) {
      fetch(STORE_LOCATOR_API_URL)
        .then((res) => res.json())
        .then((data) => {
          fpi.custom.setValue("storeData", data.data ?? []);
        })
        .catch((err) => {
          console.error("Error fetching store data:", err);
        });
    }
  }, [storeList, fpi.custom]);

  // Resolve current store from slug once list is available
  useEffect(() => {
    if (storeSlug && storeList.length > 0) {
      const store = findStoreBySlug(storeList, storeSlug);
      setCurrentStore(store);
    }
  }, [storeSlug, storeList]);

  // Store not found (invalid slug after data has loaded) – keep simple UI, 404 ignored per request
  if (storeSlug && storeList.length > 0 && !currentStore) {
    return (
      <div className={styles.storeDetailContainer}>
        <div className={styles.storeNotFound}>
          <p>Store not found.</p>
          <FDKLink to="/locate-us" className={styles.backLink}>
            ← Back to stores
          </FDKLink>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.storeDetailContainer}>
      <IntroVideoSection globalConfig={globalConfig} currentStore={currentStore} />
      <StoreInfoSection
        globalConfig={globalConfig}
        currentStore={currentStore}
      />
      <ProductShowcase globalConfig={globalConfig} />
      <CoachHandbag globalConfig={globalConfig} />
      <StoreMapSection
        storeList={storeList}
        currentStore={currentStore}
        mapApiKey={mapApiKey || globalConfig?.map_api_key || ""}
      />
    </div>
  );
}

export default StoreDetail;
