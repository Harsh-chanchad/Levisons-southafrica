import { useState } from "react";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import { useLocation } from "react-router-dom";
import { useAccounts } from "../../helper/hooks";
import useInternational from "../../components/header/useInternational";
import useVerifyDetails from "../auth/useVerifyDetails";
// import { useLocation, useNavigate, createSearchParams } from 'react-router-dom';

const useRegister = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const { pathname } = useLocation();
  const { countryDetails } = useInternational({ fpi });
  const platformData = useGlobalStore(fpi.getters.PLATFORM_DATA);

  const [isFormSubmitSuccess, setIsFormSubmitSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [verifyBothData, setVerifyBothData] = useState(null);

  const { signUp, openHomePage, openLogin } = useAccounts({ fpi });
  const verifyDetailsProp = useVerifyDetails({ fpi, verifyBothData });

  const isEmail = platformData?.required_fields?.email?.is_required;
  const emailLevel = platformData?.required_fields?.email?.level;

  const isMobile = platformData?.required_fields?.mobile?.is_required;
  const mobileLevel = platformData?.required_fields?.mobile?.level;

  const handleLoginClick = () => {
    if (pathname?.includes("/auth/register")) {
      openLogin({ redirect: false });
    }
  };

  const handleFormSubmit = (formData) => {
    const user = { ...formData, registerToken: "" };
    signUp(user)
      .then((res) => {
        window?.scrollTo({
          top: 0,
          left: 0,
          behavior: "smooth",
        });
        const normalizedVerifyData = {
          ...res,
          verify_mobile_otp: false,
        };
        console.log("normalizedVerifyData", normalizedVerifyData);
        setVerifyBothData(normalizedVerifyData);
        if (normalizedVerifyData?.verify_mobile_otp ||
            normalizedVerifyData?.verify_email_otp
        ) {
          setIsFormSubmitSuccess(true);
        } else {
          console.log("redirecting to home page temp");
          openHomePage();          
        }
      })
      .catch((err) => {
        setError({
          message: err?.message || t("resource.common.error_message"),
        });
      });
  };

  const handleBackToRegister = () => {
    setIsFormSubmitSuccess(false);
    setVerifyBothData(null);
    setError(null);
  };

  return {
    isFormSubmitSuccess,
    isEmail,
    emailLevel,
    isMobile,
    mobileLevel,
    mobileInfo: {
      countryCode: countryDetails?.phone_code?.replace("+", "") ?? "27",
      mobile: "",
      isValidNumber: false,
    },
    error,
    loginButtonLabel: t("resource.auth.login.go_to_login"),
    verifyDetailsProp,
    onLoginButtonClick: handleLoginClick,
    onRegisterFormSubmit: handleFormSubmit,
    onBackToRegister: handleBackToRegister,
  };
};

export default useRegister;
