import React from "react";
import ProfileDetails from "./components/profile-details/profile-details";
import {
  useGlobalStore,
  useGlobalTranslation,
  useNavigate,
} from "fdk-core/utils";
import { useAccounts, useSnackbar, useWindowWidth } from "../../helper/hooks";

function ProfileDetailsPage({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const windowWidth = useWindowWidth();
  const navigate = useNavigate();
  const {
    first_name,
    last_name,
    gender,
    user,
    emails,
    phone_numbers,
  } = useGlobalStore(fpi.getters.USER_DATA) || {};

  const primaryEmail =
    emails?.find((e) => e.primary)?.email ||
    emails?.[0]?.email ||
    user?.emails?.[0]?.email;
    const primaryPhone =
    phone_numbers?.find((p) => p.primary) ||
    user?.phone_numbers?.find((p) => p.primary) ||
    phone_numbers?.[0] ||
    user?.phone_numbers?.[0];
  const mobile = primaryPhone?.phone ?? "";
  const countryCode = primaryPhone?.country_code ?? "27";

  const userData = {
    firstName: first_name ?? user?.first_name,
    lastName: last_name ?? user?.last_name,
    gender: gender ?? user?.gender,
    email: primaryEmail,
    mobile,
    countryCode: String(countryCode || "27"),
  };

  const { updateProfile, sendResetPasswordEmail } = useAccounts({ fpi });
  const { showSnackbar } = useSnackbar();

  const isPhoneChanged = (phone) => {
    if (!phone?.mobile?.trim()) return false;
    const formMobile = (phone.mobile || "").trim();
    console.log("formMobile", phone.mobile );
    console.log("formcode", phone.countryCode);
    const formCode = String(phone.countryCode || "").replace(/\D/g, "") || "27";
    const initMobile = (mobile || "").trim();
    const initCode = String(countryCode || "").replace(/\D/g, "") || "27";
    return formMobile !== initMobile || formCode !== initCode;
  };

  const handleSave = async ({ firstName, lastName, gender, phone }) => {
    try {
      const payload = {
        firstName,
        lastName,
        gender,
        phone: isPhoneChanged(phone) && phone?.mobile?.trim()
          ? {
              countryCode: phone.countryCode || "27",
              mobile: phone.mobile || "",
            }
          : undefined,
      };
      await updateProfile(payload);
      if (windowWidth <= 768) {
        navigate("/profile/details");
      }
      showSnackbar(
        t("resource.common.updated_success"),
        "success",
        "top-center"
      );
    } catch (error) {
      showSnackbar(error?.message, "error");
    }
  };

  const handleSendResetPasswordEmail = async ({ email }) => {
    try {
      await sendResetPasswordEmail({ email });
      showSnackbar(
        t("resource.common.reset_link_sent") ||
          "Reset link sent to your email",
        "success",
        "top-center"
      );
    } catch (error) {
      showSnackbar(error?.message, "error");
    }
  };

  return (
    <ProfileDetails
      handleSave={handleSave}
      userData={userData}
      handleSendResetPasswordEmail={handleSendResetPasswordEmail}
    />
  );
}

export default ProfileDetailsPage;
