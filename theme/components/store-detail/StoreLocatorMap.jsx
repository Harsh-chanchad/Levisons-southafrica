import React, { useCallback, useEffect, useState } from "react";
import {
    APIProvider,
    Map,
    InfoWindow,
    AdvancedMarker,
    useAdvancedMarkerRef,
    Pin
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
            >
                {/* <img
                    src="https://picsum.photos/40/40" // random image url
                    alt="Store Marker"
                    style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        cursor: "pointer",
                        border: "2px solid white",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.3)"
                    }}
                /> */}
                <Pin
                    background="#b0974a"
                    borderColor="#b0974a"
                    glyphColor="#ffffff"
                />
            </AdvancedMarker>
            {infoWindowShown && (
                <InfoWindow anchor={marker} onClose={handleClose}>
                    <div className={styles.infoWindow}>
                        <div className={styles.infoWindowContent}>
                            <div className={styles.infoWindowHeader}>
                                <h3 className={styles.infoWindowTitle}>
                                    {/* {[item.store_name, item.store_address_line_1] */}
                                    {["Levison's", item.store_name]
                                        .filter(Boolean)
                                        .join(" - ")}
                                </h3>
                            </div>
                            <div className={styles.infoWindowDivider} />
                            {item.store_name && item.store_state && item.store_city && (
                                <a
                                    href={`https://maps.google.com/maps?daddr=${item.store_name},${item.store_state},${item.store_city}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={styles.infoWindowLink}
                                >
                                    Get Directions
                                </a>
                            )}
                            {item?.store_timings && (
                                <div className={styles.businessHours}>
                                    <h5 className={styles.businessHoursTitle}>BUSINESS HOURS</h5>
                                    <div className={styles.hoursList}>
                                        {item.store_timings.map((day) => (
                                            <div key={day.weekday} className={styles.hoursRow}>
                                                <span className={styles.hoursDay}>
                                                    {day.weekday.slice(0, 3)}:
                                                </span>
                                                <span className={styles.hoursTime}>
                                                    {day.open
                                                    ? `${day.slots
                                                        .map(
                                                            (slot) =>
                                                                `${slot.opening.hour}:${String(slot.opening.minute).padStart(2, "0")} - ${slot.closing.hour}:${String(slot.closing.minute).padStart(2, "0")}`
                                                        )
                                                        .join(", ")
                                                        .join(", ")} SAST`
                                                    : "Closed"}
                                                </span>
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
function StoreLocatorMap({ stores, selectedStore, onStoreSelect, mapApiKey, mapId }) {
    const [zoomValue, setZoomValue] = useState(6);
    const LATITUDE_CENTRE_OF_INDIA = 20.5937;
    const LONGITUDE_CENTRE_OF_INDIA = 78.9629;
    const [center, setCenter] = useState({ lat: LATITUDE_CENTRE_OF_INDIA, lng: LONGITUDE_CENTRE_OF_INDIA });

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

    if (!mapId) {
        return (
            <div className={styles.mapContainer}>
                <div className={styles.mapError}>
                    Map ID is not configured. Please configure it in theme settings to use Advanced Markers.
                </div>
            </div>
        );
    }

    return (
        <div className={styles.mapContainer}>
            <APIProvider apiKey={mapApiKey}>
                <Map
                    style={{ width: "100%", height: "100%" }}
                    center={center}
                    zoom={zoomValue}
                    onZoomChanged={(zoom) => setZoomValue(zoom)}
                    disableDefaultUI={true}
                    fullscreenControl
                    streetViewControl
                    mapId={mapId}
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
