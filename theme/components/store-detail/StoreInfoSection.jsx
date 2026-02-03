import React, { useMemo } from "react";
import { renderAnswer } from "../../helper/utils";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import styles from "./styles/storeInfo.less";
import { FDKLink } from "fdk-core/components";

function StoreInfoSection({ globalConfig = {}, currentStore = null }) {
  const heading = globalConfig?.store_detail_info_title || "Store Information";
  const description = globalConfig?.store_detail_info_description || "Coach is a global fashion house founded in New York in 1941—a leader in leatherware from handbags to men's wallets and women's shoes. Inspired by the courageous vision of Creative Director Stuart Vevers and the spirit of our hometown. Stop by the store location at 12679 Wayzata Blvd, Minnetonka, MN 55305 and get your bags customized, repaired, pampered and more. Need a little inspo? Check out our Handbag Guide. We've got your backpack and clothing needs covered too. Just give us a call at 9525931718. We can't wait to welcome you in.";
  const imageUrl = currentStore?.store_image?.[0] ?? "";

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
                        <SvgWrapper svgSrc="call" />
                        <span className={styles.infoCardTitle}>Phone Number</span>
                      </div>
                      <a href={`tel:${phone}`} className={styles.infoCardLink}>
                        {phone}
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>

            {businessHours && businessHours.length > 0 && (
              <div className={`${styles.infoCard} ${styles.hoursCard}`}>
                <div className={styles.infoCardHeader}>
                  <SvgWrapper svgSrc="opening-hours" />
                  <span className={styles.infoCardTitle}>Opening Hours</span>
                </div>
                <div className={styles.hoursList}>
                  <span className={styles.hoursLabel}>Business Hours</span>
                  <ul className={styles.hoursTable}>
                    {businessHours.map((item, index) => {
                      const day = item.weekday || "";
                      const slots = item.slots || [];
                      const hours = item.open
                        ? slots.map((slot) => `${slot.opening?.hour ?? ""}:${String(slot.opening?.minute ?? 0).padStart(2, "0")} - ${slot.closing?.hour ?? ""}:${String(slot.closing?.minute ?? 0).padStart(2, "0")}`).join(", ")
                        : "Closed";
                      return (
                        <li key={index} className={styles.hoursRow}>
                          <span className={styles.hoursDay}>{day.slice(0, 3)}:</span>
                          <span className={styles.hoursTime}>{hours}</span>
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
              <img
                className={styles.storeImage}
                src={imageUrl}
                alt={currentStore?.store_name ? `${currentStore.store_name} store front` : "Store front"}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default StoreInfoSection;
