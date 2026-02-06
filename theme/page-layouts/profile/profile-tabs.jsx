import React from "react";
import { useLocation } from "react-router-dom";
import { isLoggedIn } from "../../helper/auth-guard";
import { useGlobalStore } from "fdk-core/utils";
import ProfileRoot from "../../components/profile/profile-root";
import ProfileOverviewPage from "./profile-overview-page";

function ProfileTabs({ fpi }) {
  const { pathname } = useLocation();
  const { language } = useGlobalStore(fpi?.getters?.i18N_DETAILS);
  const locale = language?.locale;

  const isProfileRoot =
    pathname === "/profile" ||
    pathname === `/${locale}/profile` ||
    pathname.endsWith("/profile");

  return (
    <ProfileRoot fpi={fpi}>
      {isProfileRoot && <ProfileOverviewPage fpi={fpi} />}
    </ProfileRoot>
  );
}

ProfileTabs.authGuard = isLoggedIn;

export default ProfileTabs;
