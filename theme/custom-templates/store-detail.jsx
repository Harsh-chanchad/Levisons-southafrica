import React, { useEffect, useState, useRef } from "react";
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

function StoreDetail() {
  const fpi = useFPI();
  const { storeSlug } = useParams();
  const { globalConfig } = useThemeConfig({ fpi });
  const { mapApiKey, mapId } = useGoogleMapConfig({ fpi });
  const customValue = useGlobalStore(fpi.getters.CUSTOM_VALUE);

  const storeData = customValue?.storeData;
  const storeList = Array.isArray(storeData) ? storeData : [];
  const [currentStore, setCurrentStore] = useState(null);
  const isFetchingStoresRef = useRef(false);

  useEffect(() => {
    if (Array.isArray(storeData) && storeData.length > 0) {
      return;
    }

    if (isFetchingStoresRef.current) {
      return;
    }

    isFetchingStoresRef.current = true;
    const apiUrl = "/ext/store-locator/v1.0/getStores/?perPage=100";

    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => {
        fpi.custom.setValue("storeData", data.data ?? []);
      })
      .catch((err) => {
        console.error("Error fetching store data:", err);
      })
      .finally(() => {
        isFetchingStoresRef.current = false;
      });
  }, [storeData, fpi]);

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
        mapApiKey={mapApiKey}
        mapId={mapId}
      />
    </div>
  );
}

export default StoreDetail;
