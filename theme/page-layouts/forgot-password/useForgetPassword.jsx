import { useState } from "react";
import { useAccounts } from "../../helper/hooks";
import { useGlobalTranslation } from "fdk-core/utils";
import { translateDynamicLabel } from "../../helper/utils";
import { useNavigate } from "fdk-core/utils";

const useForgetPassword = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const [isFormSubmitSuccess, setIsFormSubmitSuccess] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const { sendResetPasswordEmail } = useAccounts({ fpi });

  const handleForgotPasswordSubmit = ({ email }) => {
    const payload = { email };
    sendResetPasswordEmail(payload)
      .then(() => {
        setIsFormSubmitSuccess(true);
      })
      .catch((err) => {
        setIsFormSubmitSuccess(false);
        setError({
          message:
            translateDynamicLabel(err?.details?.error, t) || err?.message || t("resource.common.error_message"),
        });
      });
  };

  const handleBackToLogin = () => {
    navigate?.(
      "/auth/login"
    );

  };

  return {
    isFormSubmitSuccess,
    error,
    onForgotPasswordSubmit: handleForgotPasswordSubmit,
    onResendEmailClick: handleForgotPasswordSubmit,
    onBackToLoginClick: handleBackToLogin,
  };
};

export default useForgetPassword;
