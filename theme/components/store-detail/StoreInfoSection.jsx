import React, { useMemo, useState, useCallback, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { renderAnswer } from "../../helper/utils";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import styles from "./styles/storeInfo.less";
import { FDKLink } from "fdk-core/components";

function StoreInfoSection({ globalConfig = {}, currentStore = null }) {
  const heading = globalConfig?.store_detail_info_title || "Store Information";
  const description = globalConfig?.store_detail_info_description || "";
  const storeImages = currentStore?.store_image ?? [];
  const imageUrl = storeImages[0] ?? "";
  const hasMultipleImages = storeImages.length > 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "x",
    loop: hasMultipleImages,
    align: "start",
    draggable: hasMultipleImages,
  });
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
  }, [emblaApi, storeImages]);

  useEffect(() => {
    if (!emblaApi) return;
    const updateIndex = () => setCurrentImageIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", updateIndex);
    updateIndex();
    return () => emblaApi.off("select", updateIndex);
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const trackPercentage = storeImages.length > 0 ? 100 / storeImages.length : 0;
  const trackTranslateX = currentImageIndex * 100;

  const address = currentStore
    ? [currentStore.store_address_line_1, currentStore.store_address_line_2, currentStore.store_city, currentStore.store_state]
      .filter(Boolean)
      .join(", ")
    : "";

  const email = currentStore?.email_address || "";
  const phone = currentStore?.phone_number || "";

  const businessHours = useMemo(() => {
    if (currentStore?.store_timings && typeof currentStore.store_timings === "string") {
      try {
        return JSON.parse(currentStore.store_timings);
      } catch (e) {
        return [];
      }
    }
    return currentStore?.store_timings || [];
  }, [currentStore]);

  if (!heading && !description && !currentStore) {
    return null;
  }

  return (
    <section className={styles.storeInfoSection}>
      <div className={`${imageUrl ? styles.storeInfoGrid : ""}`}>
        <div className={styles.storeInfoLeft}>
          <div className={styles.storeInfoTextBlock}>
            <h2 className={styles.storeInfoHeading}>{heading}</h2>
            {renderAnswer(description, {
              LinkComponent: FDKLink,
              styles,
              descriptionClassName: styles.storeInfoDescription,
              linkClassName: styles.storeInfoDescriptionLink,
            })}
          </div>

          <div className={styles.storeInfoCardsGrid}>
            <div className={styles.infoStack}>
              {address && (
                <div className={styles.infoCard}>
                  <div className={styles.infoCardHeader}>
                    <SvgWrapper svgSrc="location" />
                    <span className={styles.infoCardTitle}>Address</span>
                  </div>
                  <p className={styles.infoCardBody}>{address}</p>
                </div>
              )}

              {(email || phone) && (
                <div className={styles.infoCard}>
                  {email && (
                    <>
                      <div className={styles.infoCardHeader}>
                        <SvgWrapper svgSrc="email" />
                        <span className={styles.infoCardTitle}>Email</span>
                      </div>
                      <a href={`mailto:${email}`} className={styles.infoCardLink}>
                        {email}
                      </a>
                    </>
                  )}
                  {phone && (
                    <>
                      <div className={styles.infoCardHeader}>
                        <SvgWrapper svgSrc="phone-small" />
                        <span className={styles.infoCardTitle}>Call</span>
                      </div>
                      <a href={`tel:+27${phone}`} className={styles.infoCardLink}>
                        +27 {phone}
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>

            {businessHours && businessHours.length > 0 && (
              <div className={`${styles.infoCard} ${styles.hoursCard}`}>
                <div className={styles.infoCardHeader}>
                  <SvgWrapper svgSrc="email-small" />
                  <span className={styles.infoCardTitle}>Opening Hours</span>
                </div>
                <div className={styles.hoursList}>
                  <span className={styles.hoursLabel}>Business Hours</span>
                  <ul className={styles.hoursTable}>
                    {businessHours.map((item, index) => {
                      const day = item.weekday || "";
                      const hours = item.slots.map((slot) => `${slot.opening.hour}:${String(slot.opening.minute).padStart(2, "0")} - ${slot.closing.hour}:${String(slot.closing.minute).padStart(2, "0")}`).join(", ");
                      return (
                        <li key={index} className={styles.hoursRow}>
                          <span className={styles.hoursDay}>{day}:</span>
                          <span className={styles.hoursTime}>{hours} SAST</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {imageUrl && (
          <div className={styles.storeInfoRight}>
            <div className={styles.storeImageWrapper}>
              {hasMultipleImages ? (
                <>
                  <div className={styles.storeImageSliderContainer}>
                    <div className={styles.storeImageEmbla} ref={emblaRef}>
                      <div className={styles.storeImageEmblaContainer}>
                        {storeImages.map((src, index) => (
                          <div key={index} className={styles.storeImageSlide}>
                            <img
                              className={styles.storeImage}
                              src={src}
                              alt={currentStore?.store_name ? `${currentStore.store_name} store front ${index + 1}` : `Store front ${index + 1}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`${styles.storeImageArrow} ${styles.storeImageArrowLeft}`}
                      onClick={scrollPrev}
                      aria-label="Previous image"
                    >
                      <SvgWrapper svgSrc="arrow-small-left" />
                    </button>
                    <button
                      type="button"
                      className={`${styles.storeImageArrow} ${styles.storeImageArrowRight}`}
                      onClick={scrollNext}
                      aria-label="Next image"
                    >
                      <SvgWrapper svgSrc="arrow-small-right" />
                    </button>
                  </div>
                  <div className={styles.storeImageTrackContainer}>
                    <div className={styles.storeImageTrack}>
                      <div
                        className={styles.storeImageTrackActive}
                        style={{
                          width: `${trackPercentage}%`,
                          transform: `translateX(${trackTranslateX}%)`,
                          transition: "transform 0.4s ease",
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <img
                  className={styles.storeImage}
                  src={imageUrl}
                  alt={currentStore?.store_name ? `${currentStore.store_name} store front` : "Store front"}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default StoreInfoSection;
