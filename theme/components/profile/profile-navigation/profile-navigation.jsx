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
import { useGlobalTranslation, useGlobalStore } from "fdk-core/utils";
import SvgWrapper from "../../core/svgWrapper/SvgWrapper";

function ProfileNavigation({ children, signOut, userProfilePicUrl, userName, fpi }) {
  const { t } = useGlobalTranslation("translation");
  const isMobile = useMobile();
  const { pathname } = useLocation();
  const { language } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;

  const hideProfileContent = useMemo(
    () => pathname === "/profile/profile-tabs" && pathname !== `/${locale}/profile/profile-tabs`,
    [pathname]
  );
  const hideNavBar = useMemo(
    () => isMobile && pathname !== "/profile/profile-tabs" && pathname !== `/${locale}/profile/profile-tabs`,
    [isMobile, pathname]
  );

  const handleSignOut = () => {
    signOut();
  };

  return (
    <div
      className={`${styles.profilePageContainer} ${styles.margin0auto} ${styles.basePageContainer}`}
    >
      <div className={styles.mainView}>
        {!hideNavBar && (
          <div className={styles.navContainer}>
            <div className={styles.userData}>
              <div className={`${styles.defaultImage} ${styles.flexCenter}`}>
                <img
                  className={styles.accountIcon}
                  src={userProfilePicUrl}
                  alt={t("resource.common.user_alt")}
                />
              </div>
              <div className={styles.nameContainer}>
                <p title={userName} className={styles.name}>
                  {userName}
                </p>
                <FDKLink
                  className={styles.flexAlignCenter}
                  to="/profile/details"
                >
                  <p className={styles.editLink}>{t("resource.profile.edit_profile")}</p>
                </FDKLink>
              </div>
            </div>
            <div className={styles.accountHeader}>{t("resource.profile.my_account")}</div>
            <ul>
              {ALL_PROFILE_MENU.map(({ key, display, link, icon }) => (
                <li
                  className={`${styles.nav} ${pathname === link ? styles.selected : ""}`}
                  key={key}
                >
                  <FDKLink className={styles.flexAlignCenter} to={link}>
                    <div className={styles.menuIcon}>
                      {icon ? <SvgWrapper svgSrc={icon} /> : null}
                    </div>
                    <span className={styles.itemTitle}>{t(display)}</span>
                  </FDKLink>
                </li>
              ))}
            </ul>
            <div className={styles.versionContainer}>
              <div className={styles.signOut} onClick={handleSignOut}>
                {t("resource.profile.sign_out")}
              </div>
            </div>
          </div>
        )}

        {!hideProfileContent && (
          <div className={styles.profileContent}>{children}</div>
        )}
      </div>
    </div>
  );
}

export default ProfileNavigation;
