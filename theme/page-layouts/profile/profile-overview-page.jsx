import React from "react";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import SvgWrapper from "../../components/core/svgWrapper/SvgWrapper";
import { useAccounts } from "../../helper/hooks";
import styles from "./styles/profile-overview-page.less";

function ProfileOverviewPage({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const { signOut } = useAccounts({ fpi });
  const { first_name, user } = useGlobalStore(fpi.getters.USER_DATA);

  const userName =
    `${first_name ?? user?.first_name ?? ""}`.trim() ||
    t("resource.profile.welcome");

  const allMenuItems = [
    {
      key: "orders",
      display: "Order History",
      link: "/profile/orders",
    },
    {
      key: "wishlist",
      display: "My Wishlist",
      link: "/wishlist",
    },
    {
      key: "edit_profile",
      display: "My Profile",
      link: "/profile/details",
    },
    {
      key: "address",
      display: "My Addresses",
      link: "/profile/address",
    },
    {
      key: "contact_us",
      display: "Contact Us",
      link: "/contact-us",
    },
  ];

  const getIconForMenuItem = (key) => {
    const iconMap = {
      edit_profile: "account-large",
      orders: "order-large",
      address: "location-large",
      wishlist: "favorite-large",
      contact_us: "email-large",
    };
    return iconMap[key] || "account-large";
  };

  const handleSignOut = () => {
    signOut();
  };

  return (
    <div className={styles.profileOverview}>
      <div className={styles.welcomeSection}>
        <div className={styles.welcomeHeader}>
          <div className={styles.welcomeHeaderContent}>
            <h1 className={styles.welcomeTitle}>{"Welcome,"}</h1>
            <p className={styles.userName}>{userName}</p>
          </div>

          <div>
            <button
              className={styles.mobileSignOut}
              onClick={handleSignOut}
              aria-label={t("resource.profile.sign_out") || "Sign Out"}
            >
              {t("resource.profile.sign_out") || "Sign Out"}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.sectionsContainer}>
        <div className={styles.section}>
          <div className={styles.menuGrid}>
            {allMenuItems.map(({ key, display, link }) => (
              <FDKLink key={key} to={link} className={styles.menuCard}>
                <div className={styles.menuCardContent}>
                  <div className={styles.menuCardIcon}>
                    <SvgWrapper svgSrc={getIconForMenuItem(key)} />
                  </div>
                  <span className={styles.menuCardTitle}>
                    {t(display) || display}
                  </span>
                </div>
              </FDKLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileOverviewPage;
