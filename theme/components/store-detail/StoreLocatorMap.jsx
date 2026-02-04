import React, { useCallback, useEffect, useState } from "react";
import {
    APIProvider,
    Map,
    InfoWindow,
    AdvancedMarker,
    useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";
import styles from "./styles/storeLocatorMap.less";

const MarkerWithInfoWindow = ({
    item,
    position,
    isActive,
    setZoomValue,
    setActiveStoreId,
}) => {
    const [markerRef, marker] = useAdvancedMarkerRef();
    const [infoWindowShown, setInfoWindowShown] = useState(false);

    useEffect(() => {
        setInfoWindowShown(isActive);
        if (isActive) {
            setZoomValue(16);
        }
    }, [isActive, setZoomValue]);

    const handleMarkerClick = useCallback(() => {
        setInfoWindowShown((prev) => !prev);
        setActiveStoreId(item._id);
    }, [item._id, setActiveStoreId]);

    const handleClose = useCallback(() => {
        setZoomValue(6);
        setInfoWindowShown(false);
        setActiveStoreId(null);
    }, [setZoomValue, setActiveStoreId]);

    return (
        <>
            <AdvancedMarker
                ref={markerRef}
                position={position}
                clickable
                onClick={handleMarkerClick}
            />
            {infoWindowShown && (
                <InfoWindow anchor={marker} onClose={handleClose}>
                    <div className={styles.infoWindow}>
                        <div className={styles.infoWindowHeader}>
                            <h4 className={styles.infoWindowTitle}>{item.store_name}</h4>
                            <button
                                type="button"
                                className={styles.infoWindowClose}
                                onClick={handleClose}
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>
                        <div className={styles.infoWindowContent}>
                            <p className={styles.storeAddress}>{item.store_address_line_1}</p>
                            <p className={styles.storeAddress}>
                                <span>Email: </span>
                                <span>{item.email_address}</span>
                            </p>
                            <a
                                href={`https://maps.google.com/maps?daddr=${item.store_name},${item.store_state},${item.store_city}`}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.infoWindowLink}
                            >
                                Get Directions
                            </a>
                            {item?.store_timings && (
                                <div className={styles.businessHours}>
                                    <h5>BUSINESS HOURS</h5>
                                    <div className={styles.hoursList}>
                                        {item.store_timings.map((day) => (
                                            <div key={day.weekday}>
                                                {day.weekday.slice(0, 3)}:{" "}
                                                {day.open
                                                    ? day.slots
                                                        .map(
                                                            (slot) =>
                                                                `${slot.opening.hour}:${String(slot.opening.minute).padStart(2, "0")} - ${slot.closing.hour}:${String(slot.closing.minute).padStart(2, "0")}`
                                                        )
                                                        .join(", ")
                                                    : "Closed"}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </InfoWindow>
            )}
        </>
    );
};

// Map-only component – original UI wrapper, map implementation uses @vis.gl
function StoreLocatorMap({ stores, selectedStore, onStoreSelect, mapApiKey }) {
    const [zoomValue, setZoomValue] = useState(selectedStore ? 15 : 12);
    const [center, setCenter] = useState(() => {
        if (selectedStore) {
            return {
                lat: parseFloat(selectedStore.store_latitude),
                lng: parseFloat(selectedStore.store_longitutde),
            };
        }
        if (stores.length > 0) {
            return {
                lat: parseFloat(stores[0].store_latitude),
                lng: parseFloat(stores[0].store_longitutde),
            };
        }
        return { lat: 39.2904, lng: -76.6122 };
    });

    useEffect(() => {
        if (selectedStore) {
            setCenter({
                lat: parseFloat(selectedStore.store_latitude) + 0.0025,
                lng: parseFloat(selectedStore.store_longitutde),
            });
            setZoomValue(16);
        } else if (stores.length > 0) {
            setCenter({
                lat: parseFloat(stores[0].store_latitude),
                lng: parseFloat(stores[0].store_longitutde),
            });
            setZoomValue(12);
        }
    }, [selectedStore, stores]);

    const setActiveStoreId = useCallback(
        (id) => {
            const store = stores.find((s) => s._id === id) || null;
            onStoreSelect(store);
        },
        [stores, onStoreSelect]
    );

    if (!mapApiKey) {
        return (
            <div className={styles.mapContainer}>
                <div className={styles.mapError}>
                    Map API key is not configured. Please configure it in theme settings.
                </div>
            </div>
        );
    }

    return (
        <div className={styles.mapContainer}>
            <div className={styles.mapToggle}>
                <button type="button" className={`${styles.mapToggleBtn} ${styles.active}`}>
                    Map
                </button>
                <button type="button" className={styles.mapToggleBtn}>
                    Satellite
                </button>
            </div>
            <APIProvider apiKey={mapApiKey}>
                <Map
                    style={{ width: "100%", height: "100%" }}
                    center={center}
                    zoom={zoomValue}
                    onCenterChanged={() => { }}
                    disableDefaultUI={false}
                    gestureHandling="greedy"
                    mapTypeControl={false}
                    fullscreenControl
                    streetViewControl
                >
                    {stores.map((item) => (
                        <MarkerWithInfoWindow
                            key={item._id}
                            item={item}
                            position={{
                                lat: parseFloat(item.store_latitude),
                                lng: parseFloat(item.store_longitutde),
                            }}
                            isActive={selectedStore?._id === item._id}
                            setZoomValue={setZoomValue}
                            setActiveStoreId={setActiveStoreId}
                        />
                    ))}
                </Map>
            </APIProvider>
        </div>
    );
}

export default StoreLocatorMap;
