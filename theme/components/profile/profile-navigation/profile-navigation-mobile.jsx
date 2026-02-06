import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import { ALL_PROFILE_MENU } from "../../../helper/constant";
import { useAccounts } from "../../../helper/hooks";
import AccordionArrow from "../../../assets/images/accordion-arrow.svg";
import styles from "./profile-navigation-mobile.less";

function ProfileNavigationMobile({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const { pathname } = useLocation();
  const { language } = useGlobalStore(fpi?.getters?.i18N_DETAILS);
  const locale = language?.locale;
  const { signOut } = useAccounts({ fpi });
  const [activeAccordion, setActiveAccordion] = useState(null);

  // Filter out card and reward_points (My Cards and Refer and Earn)
  const filteredMenuItems = ALL_PROFILE_MENU.filter(
    (item) => item.key !== "card" && item.key !== "reward_points"
  );

  const profileMenuItems = filteredMenuItems.filter(
    (item) => item.key !== "orders"
  );

  const handleSignOut = () => {
    signOut();
  };

  const toggleAccordion = (section) => {
    setActiveAccordion(activeAccordion === section ? null : section);
  };

  const isActive = (link) => {
    return pathname === link || pathname === `/${locale}${link}`;
  };

  const allNavigationItems = [
    { key: "dashboard", display: "My Account Dashboard", link: "/profile" },
    { key: "orders", display: "Order History", link: "/profile/orders" },
    {
      key: "edit_profile",
      display: "My Profile",
      link: "/profile/details",
    },
    ...profileMenuItems.map(({ key, display, link }) => ({
      key,
      display: t(display) || display,
      link,
    })),
    { key: "wishlist", display: "My Wishlist", link: "/wishlist" },
  ];

  const activeItem = allNavigationItems.find((item) => isActive(item.link));

  // If on dashboard or no active item, just show "My Account"
  const accordionTitle =
    !activeItem || activeItem.key === "dashboard"
      ? "My Account"
      : `My Account / ${activeItem.display}`;

  return (
    <div className={styles.mobileAccordionNav}>
      <div className={styles.accordionSection}>
        <div
          className={styles.accordionHeader}
          onClick={() => toggleAccordion("navigation")}
        >
          <span className={styles.accordionTitle}>{accordionTitle}</span>
          <AccordionArrow
            className={`${styles.accordionArrow} ${
              activeAccordion === "navigation" ? styles.rotate : ""
            }`}
          />
        </div>
        <ul
          className={`${styles.accordionList} ${
            activeAccordion === "navigation" ? styles.active : ""
          }`}
        >
          {allNavigationItems.map((item) => (
            <li
              key={item.key}
              className={`${styles.accordionItem} ${
                isActive(item.link) ? styles.active : ""
              }`}
            >
              <FDKLink
                className={styles.accordionLink}
                to={item.link}
                onClick={() => setActiveAccordion(null)}
              >
                {item.display}
              </FDKLink>
            </li>
          ))}

          {/* Sign Out Button */}
          <li className={styles.accordionItem}>
            <button
              className={styles.mobileSignOut}
              onClick={handleSignOut}
              aria-label={t("resource.profile.sign_out") || "Sign Out"}
            >
              {t("resource.profile.sign_out") || "Sign Out"}
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default ProfileNavigationMobile;
