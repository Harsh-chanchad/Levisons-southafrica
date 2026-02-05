import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAccounts } from "../../helper/hooks";
import { isRunningOnClient, translateDynamicLabel } from "../../helper/utils";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";

const useLoginPassword = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  const location = useLocation();

  const [passwordError, setPasswordError] = useState(null);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);

  const { openForgotPassword, signIn } = useAccounts({ fpi });

  const handleForgotPasswordClick = () => {
    openForgotPassword();
  };

  const handleLoginWthPassword = ({ username, password }) => {
    if (!username || !password) {
      return;
    }

    setIsPasswordLoading(true);
    setPasswordError(null);

    const payload = {
      username,
      password,
      isRedirection: true,
    };
    signIn(payload)
      .then(() => {
        setIsPasswordLoading(false);
      })
      .catch((err) => {
        setIsPasswordLoading(false);
        if (isRunningOnClient() && err?.details?.meta?.is_deleted) {
          navigate("/auth/account-locked" + (location.search ? location.search : ""));
        }
        setPasswordError({ message: translateDynamicLabel(err?.message, t) || t("resource.common.error_message") });
      });
  };
  return {
    passwordError,
    setPasswordError,
    isPasswordLoading,
    onForgotPasswordClick: handleForgotPasswordClick,
    handleLoginWthPassword,
  };
};

export default useLoginPassword;
