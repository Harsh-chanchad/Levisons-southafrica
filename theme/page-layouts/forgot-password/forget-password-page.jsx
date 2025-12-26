import React, { useId, useState } from "react";
import styles from "./forget-password-page.less";
import AuthContainer from "../auth/auth-container/auth-container";
import useForgetPassword from "./useForgetPassword";
import ForgetPasswordContainer from "./forgot-password-container/forgot-password-container";

function ForgetPasswordPage({ fpi }) {
  const forgotPasswordProps = useForgetPassword({ fpi });
  return (
    <AuthContainer>
      <ForgetPasswordContainer {...forgotPasswordProps} />
    </AuthContainer>
  );
}

export default ForgetPasswordPage;
