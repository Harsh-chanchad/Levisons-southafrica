import React from "react";
import { FDKLink } from "fdk-core/components";
import styles from "./term-privacy.less";
import { useGlobalTranslation } from "fdk-core/utils";

function TermPrivacy({ onChange, checked, showCheckbox = false }) {
  const { t } = useGlobalTranslation("translation");
  const isRegisterPage =
    typeof window !== "undefined" &&
    window.location.pathname.includes("auth/register");
  const showCheckboxUI = showCheckbox || isRegisterPage;

  return (
    <>
      {showCheckboxUI ? (
        <div className={styles.midLinks}>
          <input
            className={styles.checkbox}
            type="checkbox"
            onChange={(e) => onChange?.(e.target.checked)}
            checked={checked}
            aria-required="true"
            aria-label={t('resource.common.terms_and_privacy')}
          />
          <span>
            {t("resource.auth.login.agree_to_the")}&nbsp;
            <FDKLink to="/sections/terms-of-service" target="_self">
              {t("resource.auth.login.terms_of_service")}
            </FDKLink>
            &nbsp;{t("resource.auth.login.and_symbol")}&nbsp;
            <FDKLink to="/sections/privacy-policy" target="_self">
              {t("resource.auth.login.privacy_policy")}
            </FDKLink>
          </span>
        </div>
      ) : (
        <span className={styles.byContinuingText}>
          {t("resource.auth.login.agree_to_terms_prompt")}&nbsp;
          <FDKLink to="/sections/terms-of-service" target="_self">
            {t("resource.auth.login.terms_of_service")}
          </FDKLink>
          &nbsp;{t("resource.auth.login.and_symbol")}&nbsp;
          <FDKLink to="/sections/privacy-policy" target="_self">
            {t("resource.auth.login.privacy_policy")}
          </FDKLink>
        </span>
      )}
    </>
  );
}

export default TermPrivacy;
