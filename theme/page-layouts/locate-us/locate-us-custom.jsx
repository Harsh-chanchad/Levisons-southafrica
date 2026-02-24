import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useGlobalStore, useNavigate } from "fdk-core/utils";
import { useGoogleMapConfig } from "../../helper/hooks";
import { generateStoreSlug } from "../../helper/utils";
import { isRunningOnClient } from "../../helper/utils";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import styles from "./locate-us-custom.less";
import StoreLocatorMap from "../../components/store-detail/StoreLocatorMap";

function StoreCardSkeleton() {
  return (
    <div className={styles.storeCard}>
      <div className={styles.storeCardHeader}>
        <div className={`${styles.skeletonIcon} ${styles.skeletonShimmer}`} />
        <div className={styles.storeCardContent}>
          <div className={`${styles.skeletonTitle} ${styles.skeletonShimmer}`} />
          <div className={styles.skeletonAddressContainer}>
            <div className={`${styles.skeletonAddress} ${styles.skeletonShimmer}`} />
            <div className={`${styles.skeletonAddress} ${styles.skeletonShimmer}`} />
          </div>
          <div className={styles.storeContact}>
            <div className={styles.contactItem}>
              <div className={`${styles.skeletonContactIcon} ${styles.skeletonShimmer}`} />
              <div className={`${styles.skeletonContactText} ${styles.skeletonShimmer}`} />
            </div>
            <span className={styles.contactSeparator}>|</span>
            <div className={styles.contactItem}>
              <div className={`${styles.skeletonContactIcon} ${styles.skeletonShimmer}`} />
              <div className={`${styles.skeletonContactText} ${styles.skeletonShimmer}`} />
            </div>
          </div>
          <div className={`${styles.skeletonButton} ${styles.skeletonShimmer}`} />
        </div>
      </div>
    </div>
  );
}

function StoreCard({ store, isActive, onClick, onMoreDetailsClick }) {
  const handleMoreDetailsClick = (e) => {
    e.stopPropagation();
    if (onMoreDetailsClick) {
      onMoreDetailsClick();
    }
  };

  return (
    <div
      className={`${styles.storeCard} ${isActive ? styles.active : ""}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className={styles.storeCardHeader}>
        <div className={styles.locationIcon}>
          <SvgWrapper svgSrc="location-fill" />
        </div>
        <div className={styles.storeCardContent}>
          <h3 className={styles.storeName}>{store.name}</h3>
          {store.address && <p className={styles.storeAddress}>{store.address}</p>}
          {store.phone && store.email && (
            <div className={styles.storeContact}>
              <div className={styles.contactItem}>
                <SvgWrapper svgSrc="phone-small" />
                <span>{store.phone}</span>
              </div>
              <span className={styles.contactSeparator}>|</span>
              <div className={styles.contactItem}>
                <SvgWrapper svgSrc="email-small" />
                <span>{store.email}</span>
              </div>
            </div>
          )}
          <button
            type="button"
            className={styles.moreDetailsBtn}
            onClick={handleMoreDetailsClick}
          >
            MORE DETAILS
          </button>
        </div>
      </div>
    </div>
  );
}

function LocateUsCustom({
  fpi,
  title = "",
  description = "",
  bgColor = "",
}) {
  const navigate = useNavigate();
  const customValue = useGlobalStore(fpi.getters.CUSTOM_VALUE);
  const { mapApiKey, mapId } = useGoogleMapConfig({ fpi });

  const storeList = customValue?.storeData ?? [];
  const storeListRef = useRef(null);

  const [filteredStoreData, setFilteredStoreData] = useState(storeList);
  const [selectedStore, setSelectedStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentStoreListString = JSON.stringify(storeList);
    const prevStoreListString = storeListRef.current ? JSON.stringify(storeListRef.current) : null;

    if (currentStoreListString !== prevStoreListString) {
      storeListRef.current = storeList;
      setFilteredStoreData(storeList);
    }
  }, [storeList]);

  const fetchStoreData = () => {
    setIsLoading(true);
    const apiUrl = "/ext/store-locator/v1.0/getStores/?perPage=100";
    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => {
        fpi.custom.setValue("storeData", data.data ?? []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching store data:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const {
    handleSubmit,
    register,
    watch,
  } = useForm({
    defaultValues: { searchInput: "" },
  });

  const searchInputValue = watch("searchInput");

  const handleSearch = ({ searchInput }) => {
    const q = (searchInput || "").trim().toLowerCase();
    if (!q) {
      setFilteredStoreData(storeList);
      return;
    }

    const filtered = storeList.filter(
      (s) =>
        s.store_name && s.store_name.toLowerCase().includes(q)
        || s.store_address_line_1 && s.store_address_line_1.toLowerCase().includes(q)
        || s.store_address_line_2 && s.store_address_line_2.toLowerCase().includes(q)
        || s.store_city && s.store_city.toLowerCase().includes(q)
        || s.store_state && s.store_state.toLowerCase().includes(q)
    );

    setFilteredStoreData(filtered);
    setSelectedStore(null);
  };

  useEffect(() => {
    if (!searchInputValue || searchInputValue.trim() === "") {
      setFilteredStoreData(storeList);
    }
  }, [searchInputValue]);

  const handleStoreSelect = (store) => {
    setSelectedStore(store);
  };

  const displayStores = (filteredStoreData || []).map((s) => ({
    id: s._id,
    name: s.store_name || "",
    address: [s.store_address_line_1, s.store_address_line_2, s.store_city, s.store_state]
      .filter(Boolean)
      .join(", "),
    phone: s.phone_number ? `+27 (${s.phone_number})` : "",
    email: s.email_address || "",
  }));

  const rawStoresForMap = filteredStoreData || [];
  const selectedRaw = selectedStore;

  // Show shimmer only on client side when page is actually loading
  const shouldShowShimmer = isRunningOnClient() && isLoading;

  return (
    <div className={styles.locateUsContainer}>
      <div
        className={styles.headerSection}
        style={{ backgroundColor: bgColor || "#ffffff" }}
      >
        <div className={styles.headerContent}>
          <h1 className={styles.headerTitle}>{title}</h1>
          <p className={styles.headerDescription}>{description}</p>
          <form
            className={styles.searchForm}
            onSubmit={handleSubmit(handleSearch)}
          >
            <input
              type="text"
              placeholder="City, State or Zip Code"
              {...register("searchInput")}
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchButton}>
              Search
            </button>
          </form>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.storesListContainer}>
          <h2 className={styles.storesListTitle}>Stores</h2>
          <div className={styles.storesList}>
            {shouldShowShimmer ? (
              Array.from({ length: 3 }).map((_, index) => (
                <StoreCardSkeleton key={`skeleton-${index}`} />
              ))
            ) : displayStores.length > 0 ? (
              displayStores.map((store) => {
                const rawStore = rawStoresForMap.find((s) => s._id === store.id);
                const storeSlug = rawStore?.store_name
                  ? generateStoreSlug(rawStore.store_name)
                  : "";
                const handleMoreDetails = () => {
                  if (storeSlug) {
                    navigate?.(`/c/locate-us/${storeSlug}`);
                  }
                };

                return (
                  <StoreCard
                    key={store.id}
                    store={store}
                    isActive={selectedRaw?._id === store.id}
                    onClick={() => {
                      handleStoreSelect(rawStore ?? null);
                    }}
                    onMoreDetailsClick={handleMoreDetails}
                  />
                );
              })
            ) : (
              <div className={styles.noStoresFound}>
                No stores found matching your search.
              </div>
            )}
          </div>
        </div>

        <div className={styles.mapWrapper}>
          <StoreLocatorMap
            stores={rawStoresForMap}
            selectedStore={selectedRaw}
            onStoreSelect={handleStoreSelect}
            mapApiKey={mapApiKey}
            mapId={mapId}
          />
        </div>
      </div>
    </div>
  );
}

export default LocateUsCustom;
