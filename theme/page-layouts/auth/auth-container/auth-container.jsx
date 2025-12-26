import React, { useMemo } from "react";
import styles from "./auth-container.less";
import { useGlobalTranslation } from "fdk-core/utils";
import { useGlobalStore, useFPI } from "fdk-core/utils";

function AuthContainer({
  bannerAlignment = "no_banner",
  bannerImage = "",
  children,
}) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const isBanner = useMemo(
    () => bannerAlignment !== "no_banner" && !!bannerImage,
    [bannerAlignment, bannerImage]
  );

  const { headerHeight = 0 } = useGlobalStore(fpi.getters.CUSTOM_VALUE);
  const page = useGlobalStore(fpi.getters.PAGE) || {};
  console.log("page", page);

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .fdk-theme-outlet {
              ${page?.value === "login" || page?.value === "register" || page?.value === "forgot-password"
              ? `min-height: max-content !important;`
              : `min-height: calc(100dvh - var(--headerHeight, 0px)) !important;`
            }
          }`
        }}
      />

      <div className={styles.loginWrapper}>
        <div
          className={`${styles.loginCard} ${bannerAlignment === "right_banner" ? styles.cardReverse : ""
            }`}
        >
          {isBanner && (
            <div className={styles.loginBannerWrapper}>
              <img
                src={bannerImage}
                alt={t("resource.auth.alt_brand_banner")}
                className={styles.bannerImg}
              />
            </div>
          )}
          <div className={styles.loginContent}>{children}</div>
        </div>
      </div >
    </>

  );
}

export default AuthContainer;
