import React, { useState, useMemo } from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./styles/introVideo.less";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function formatTime12(hour, minute) {
    const h = hour == null ? 0 : Number(hour);
    const m = minute == null ? 0 : Number(minute);
    const isPM = h >= 12;
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const mStr = String(m).padStart(2, "0");
    return `${h12}:${mStr} ${isPM ? "PM" : "AM"}`;
}

function getOpenCloseSubtitle(timingData) {
    if (!timingData || timingData.length === 0) return "";

    const now = new Date();
    const currentDayIndex = now.getDay();
    const todayName = DAY_NAMES[currentDayIndex];
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayEntry = timingData.find(
        (item) => item.weekday && item.weekday.toLowerCase() === todayName.toLowerCase()
    );

    if (todayEntry && todayEntry.open && todayEntry.slots && todayEntry.slots.length > 0) {
        const slots = todayEntry.slots;
        for (let i = 0; i < slots.length; i++) {
            const slot = slots[i];
            const open = slot.opening;
            const close = slot.closing;
            const openMin = (Number(open?.hour ?? 0) * 60) + Number(open?.minute ?? 0);
            const closeMin = (Number(close?.hour ?? 0) * 60) + Number(close?.minute ?? 0);
            if (currentMinutes >= openMin && currentMinutes < closeMin) {
                return `Open - closes at ${formatTime12(close?.hour, close?.minute)}`;
            }
        }
        const firstSlot = slots[0];
        const openMinFirst = (Number(firstSlot?.opening?.hour ?? 0) * 60) + Number(firstSlot?.opening?.minute ?? 0);
        if (currentMinutes < openMinFirst) {
            return `Closed - Opens at ${formatTime12(firstSlot?.opening?.hour, firstSlot?.opening?.minute)} ${todayName}`;
        }
    }

    for (let offset = 1; offset <= 7; offset++) {
        const nextDayIndex = (currentDayIndex + offset) % 7;
        const nextDayName = DAY_NAMES[nextDayIndex];
        const nextEntry = timingData.find(
            (item) => item.weekday && item.weekday.toLowerCase() === nextDayName.toLowerCase()
        );
        if (nextEntry && nextEntry.open && nextEntry.slots && nextEntry.slots.length > 0) {
            const firstSlot = nextEntry.slots[0];
            const open = firstSlot?.opening;
            return `Closed - Opens at ${formatTime12(open?.hour, open?.minute)} ${nextDayName}`;
        }
    }

    return "Closed";
}

function IntroVideoSection({ globalConfig = {}, currentStore = null }) {
    const [videoError, setVideoError] = useState(false);

    const timingData = useMemo(() => {
        if (currentStore?.store_timings && typeof currentStore.store_timings === "string") {
            try {
                return JSON.parse(currentStore.store_timings);
            } catch (e) {
                return [];
            }
        }
        return currentStore?.store_timings || [];
    }, [currentStore]);

    const subtitle = useMemo(() => getOpenCloseSubtitle(timingData), [timingData]);

    const { locationBreadcrumb, breadcrumbTail } = useMemo(() => {
        if (!currentStore) return { locationBreadcrumb: "", breadcrumbTail: "" };
        const parts = [
            "All locations",
            currentStore?.store_state ?? "",
            currentStore?.store_city ?? "",
            [currentStore?.store_address_line_1, currentStore?.store_address_line_2].filter(Boolean).join(", ") || ""
        ].filter(Boolean);
        return {
            locationBreadcrumb: parts.join(" / "),
            breadcrumbTail: parts.slice(1).join(" / ")
        };
    }, [currentStore]);

    const videoSrc = globalConfig?.store_detail_intro_video || "";
    const mobilePosterSrc = globalConfig?.store_detail_intro_poster_mobile || "";
    const desktopPosterSrc = globalConfig?.store_detail_intro_poster_desktop || "";
    const logoSrc = globalConfig?.store_detail_intro_logo || "";
    const title = currentStore?.name || currentStore?.store_name || "";

    if (!videoSrc && !mobilePosterSrc && !desktopPosterSrc && !logoSrc && !title && !subtitle && !locationBreadcrumb) {
        return null;
    }

    const handleVideoError = () => {
        setVideoError(true);
    };

    const shouldShowPoster = videoError || (!videoSrc || videoSrc === "");
    const hasPosterImage = (mobilePosterSrc && mobilePosterSrc !== "") || (desktopPosterSrc && desktopPosterSrc !== "");

    return (
        <section className={styles.storeIntroSection}>
            {locationBreadcrumb && (
                <p className={styles.storeIntroBreadcrumb}>
                    <FDKLink to="/locate-us" className={styles.storeIntroBreadcrumbLink}>
                        All locations
                    </FDKLink>
                    {breadcrumbTail ? ` / ${breadcrumbTail}` : ""}
                </p>
            )}
            <div className={styles.storeIntroVideoWrapper}>
                {!shouldShowPoster && videoSrc && videoSrc !== "" ? (
                    <video
                        className={styles.storeIntroVideo}
                        src={videoSrc}
                        poster={desktopPosterSrc || undefined}
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={handleVideoError}
                    />
                ) : (
                    hasPosterImage ? (
                        <picture>
                            <source
                                media="(min-width: 769px)"
                                srcSet={desktopPosterSrc}
                            />
                            <source
                                media="(max-width: 768px)"
                                srcSet={mobilePosterSrc}
                            />
                            <img
                                className={styles.storeIntroPoster}
                                src={mobilePosterSrc || desktopPosterSrc}
                                alt={title || "Store intro"}
                            />
                        </picture>
                    ) : null
                )}

                {(logoSrc && logoSrc !== "" || title && title !== "" || subtitle && subtitle !== "") && (
                    <div className={styles.storeIntroCard}>
                        {logoSrc && (
                            <div className={styles.storeIntroLogoWrapper}>
                                <img
                                    src={logoSrc}
                                    alt="Brand logo"
                                    className={styles.storeIntroLogo}
                                />
                            </div>
                        )}
                        {title && <h2 className={styles.storeIntroTitle}>{title}</h2>}
                        {subtitle && (
                            <p className={styles.storeIntroSubtitle}>{subtitle}</p>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default IntroVideoSection;
