import React, { useState, useEffect } from "react";
import StoreLocatorMap from "./StoreLocatorMap";
import styles from "./styles/storeMapSection.less";

function StoreMapSection({ storeList = [], currentStore = null, mapApiKey = "", mapId = "" }) {
  const [selectedStore, setSelectedStore] = useState(currentStore);

  useEffect(() => {
    if (currentStore) {
      setSelectedStore(currentStore);
    }
  }, [currentStore]);

  const handleStoreSelect = (store) => {
    setSelectedStore(store);
  };

  if (!storeList || storeList.length === 0) {
    return null;
  }

  return (
    <section className={styles.storeMapSection}>
      <div className={styles.storeMapContainer}>
        <StoreLocatorMap
          stores={storeList}
          selectedStore={selectedStore}
          onStoreSelect={handleStoreSelect}
          mapApiKey={mapApiKey}
          mapId={mapId}
        />
      </div>
    </section>
  );
}

export default StoreMapSection;
