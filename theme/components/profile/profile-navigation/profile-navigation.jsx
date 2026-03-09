/**
 * ProfileNavigation component renders the navigation structure for a user's profile page.
 * It adjusts the visibility of profile content and navigation bar based on the current route
 * and device type (mobile or not).
 *
 * @param {Object} props - The properties object.
 * @param {React.ReactNode} props.children - The child components to be rendered within the profile navigation.
 * @param {Function} props.signOut - A function to handle user sign-out.
 * @param {string} props.userProfilePicUrl - The URL of the user's profile picture.
 * @param {string} props.userName - The name of the user.
 *
 * @returns {JSX.Element} The rendered profile navigation component.
 *
 */

import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { ALL_PROFILE_MENU } from "../../../helper/constant";
import { FDKLink } from "fdk-core/components";
import styles from "./profile-navigation.less";
import { useMobile } from "../../../helper/hooks/useMobile";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";
import ProfileNavigationMobile from "./profile-navigation-mobile";
import NeedHelpSection from "./need-help-section";

function ProfileNavigation({ children, signOut, userProfilePicUrl, userName }) {
  const fpi = useFPI();
  const { t } = useGlobalTranslation("translation");
  const isMobile = useMobile();
  const { pathname } = useLocation();
  const { language } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const isLoggedIn = useGlobalStore(fpi.getters.LOGGED_IN);

  const hideProfileContent = useMemo(() => false, []);
  const hideNavBar = useMemo(
    () =>
      isMobile &&
      pathname !== "/profile/profile-tabs" &&
      pathname !== `/${locale}/profile/profile-tabs`,
    [isMobile, pathname]
  );

  const handleSignOut = () => {
    signOut();
  };

  // My Profile section items (excluding orders, card, and refer-earn)
  const profileMenuItems = useMemo(
    () =>
      ALL_PROFILE_MENU.filter(
        (item) =>
          item.key !== "orders" &&
          item.key !== "card" &&
          item.key !== "reward_points"
      ),
    []
  );

  return (
    <div
      className={`${styles.profilePageContainer} profilePageContainer margin0auto basePageContainer`}
    >
      <div className={styles.mainView}>
        {!hideNavBar && (
          <aside
            className={styles.navContainer}
            aria-label={t("resource.profile.my_account")}
          >
            {isLoggedIn && (
            <>
            <nav>
              <ul className={styles.sectionList}>
                {/* My Account Section */}
                <li className={styles.section}>
                  <div className={styles.sectionHeading}>{"My Account"}</div>
                  <ul className={styles.linkList}>
                    <li
                      className={`${styles.linkItem} ${pathname === "/profile" || pathname === `/${locale}/profile` || pathname.endsWith("/profile") ? styles.selected : ""}`}
                    >
                      <FDKLink
                        className={styles.link}
                        to="/profile"
                        aria-label={"My Account Dashboard"}
                      >
                        <span className={styles.itemTitle}>
                          {"My Account Dashboard"}
                        </span>
                      </FDKLink>
                    </li>
                  </ul>
                </li>

                {/* My Orders Section */}
                <li className={styles.section}>
                  <div className={styles.sectionHeading}>{"My Orders"}</div>
                  <ul className={styles.linkList}>
                    <li
                      className={`${styles.linkItem} ${pathname === "/profile/orders" || pathname === `/${locale}/profile/orders` ? styles.selected : ""}`}
                    >
                      <FDKLink
                        className={styles.link}
                        to="/profile/orders"
                        aria-label={"Order History"}
                      >
                        <span className={styles.itemTitle}>
                          {"Order History"}
                        </span>
                      </FDKLink>
                    </li>
                  </ul>
                </li>

                {/* My Profile Section */}
                <li className={styles.section}>
                  <div className={styles.sectionHeading}>{"My Profile"}</div>
                  <ul className={styles.linkList}>
                    <li
                      className={`${styles.linkItem} ${pathname === "/profile/details" || pathname === `/${locale}/profile/details` ? styles.selected : ""}`}
                    >
                      <FDKLink
                        className={styles.link}
                        to="/profile/details"
                        aria-label={t("resource.profile.edit_profile")}
                      >
                        <span className={styles.itemTitle}>{"My Profile"}</span>
                      </FDKLink>
                    </li>
                    {profileMenuItems.map(({ key, display, link }) => (
                      <li
                        key={key}
                        className={`${styles.linkItem} ${pathname === link || pathname === `/${locale}${link}` ? styles.selected : ""}`}
                      >
                        <FDKLink
                          className={styles.link}
                          to={link}
                          aria-label={t(display)}
                        >
                          <span className={styles.itemTitle}>{t(display)}</span>
                        </FDKLink>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* My Preferences Section */}
                <li className={styles.section}>
                  <div className={styles.sectionHeading}>
                    {"My Preferences"}
                  </div>
                  <ul className={styles.linkList}>
                    <li
                      className={`${styles.linkItem} ${pathname === "/wishlist" || pathname === `/${locale}/wishlist` ? styles.selected : ""}`}
                    >
                      <FDKLink
                        className={styles.link}
                        to="/wishlist"
                        aria-label={"My Wishlist"}
                      >
                        <span className={styles.itemTitle}>
                          {"My Wishlist"}
                        </span>
                      </FDKLink>
                    </li>
                  </ul>
                </li>
              </ul>
            </nav>
            <div className={styles.versionContainer}>
              <div className={styles.signOut} onClick={handleSignOut}>
                {t("resource.profile.sign_out")}
              </div>
            </div>
            </>
            )}
            <NeedHelpSection isLoggedIn={isLoggedIn} />
          </aside>
        )}
        {!hideProfileContent && (
          <div className={styles.profileContent}>
            {isMobile && isLoggedIn && <ProfileNavigationMobile fpi={fpi} />}
            {children}
            {console.log("isMobile", isMobile)}
            {/* {isMobile && ( */}
              <div className={styles.mobileNeedHelpSection}>
                <NeedHelpSection isLoggedIn={isLoggedIn} />
              </div>
            {/* )} */}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfileNavigation;
