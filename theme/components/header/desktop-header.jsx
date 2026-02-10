import React, { useEffect, useState } from "react";
import {
  useGlobalStore,
  useGlobalTranslation,
  useLocale,
} from "fdk-core/utils";
import Navigation from "./navigation";
import I18Dropdown from "./i18n-dropdown";
import Search from "./search";
import styles from "./styles/desktop-header.less";
import AngleDownIcon from "../../assets/images/header-angle-down.svg";
import WishlistIcon from "../../assets/images/single-row-wishlist.svg";
import UserIcon from "../../assets/images/single-row-user.svg";
import CartIcon from "../../assets/images/single-row-cart.svg";
import FillCartIcon from "../../assets/images/cart-fillbag.svg";
import ProfileIcon from "../../assets/images/profile_black.svg";
import { FDKLink } from "fdk-core/components";
import TruckIcon from "../../assets/images/truck.svg";
import Shimmer from "../shimmer/shimmer";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";

function HeaderDesktop({
  checkLogin,
  fallbackLogo,
  cartItemCount,
  globalConfig,
  LoggedIn,
  appInfo,
  navigation,
  wishlistCount,
  fpi,
  isServiceability = false,
  isPromiseLoading = false,
  deliveryAddress = "",
  deliveryPromise = "",
  onServiceabilityClick = () => { },
  languageIscCode,
  hideNavList,
}) {
  const { t } = useGlobalTranslation("translation");
  const isDoubleRowHeader = globalConfig?.header_layout === "double";

  const getMenuMaxLength = () => {
    if (isDoubleRowHeader) {
      return 50;
    }

    const logoMenuAlignment = globalConfig?.logo_menu_alignment;
    return {
      layout_1: 6,
      layout_2: 6,
      layout_3: 6,
      layout_4: 5,
    }[logoMenuAlignment];
  };

  const getShopLogo = () =>
    appInfo?.logo?.secure_url?.replace("original", "resize-h:165") ||
    fallbackLogo;

  const staticHeight =
    isDoubleRowHeader && globalConfig?.always_on_search
      ? 35.6
      : isDoubleRowHeader
        ? 121
        : 85;

  return (
    <div
      className={`${styles.headerDesktop}  ${styles[globalConfig.header_layout]
        } ${styles[globalConfig.logo_menu_alignment]}`}
    >
      <div
        className={`${styles.firstRow} ${isDoubleRowHeader && globalConfig?.always_on_search && hideNavList
          ? styles.increasePadding
          : ""
          }`}
      >
        <div className={`${styles.left}`}>
          {!isDoubleRowHeader && !hideNavList && (
            <Navigation
              customClass={`${styles.firstRowNav} ${styles[globalConfig?.header_layout]
                }`}
              maxMenuLength={getMenuMaxLength()}
              fallbackLogo={fallbackLogo}
              navigationList={navigation}
              appInfo={appInfo}
              globalConfig={globalConfig}
              reset
              checkLogin={checkLogin}
              languageIscCode={languageIscCode}
              fpi={fpi}
              staticHeight={staticHeight}
            />
          )}
          {isDoubleRowHeader &&
            globalConfig?.always_on_search &&
            !hideNavList && (
              <div className={styles.alwaysOnSearch}>
                <Search
                  customSearchClass={styles.customSearchClass}
                  customSearchWrapperClass={styles.customSearchWrapperClass}
                  showCloseButton={false}
                  alwaysOnSearch={true}
                  screen="desktop"
                  globalConfig={globalConfig}
                  fpi={fpi}
                />
              </div>
            )}
        </div>
        <div className={`${styles.middle} ${styles.flexCenter}`}>
          <FDKLink to="/">
            <img
              className={styles.logo}
              style={{
                maxHeight: `${globalConfig?.desktop_logo_max_height || 65}px`,
              }}
              src={getShopLogo()}
              alt={t("resource.header.shop_logo_alt_text")}
            />
          </FDKLink>
          {/* Stores locator is hidden on desktop for now */}
          {/* {!hideNavList && (
            <FDKLink
              to={globalConfig?.store_locator_path ?? "/locate-us"}
              className={styles.storesNavLink}
            >
              <SvgWrapper svgSrc="location" className={styles.storesNavIcon} />
              <span className={styles.storesNavLabel}>
                {globalConfig?.store_locator_label ?? "Stores"}
              </span>
            </FDKLink>
          )} */}
          {isServiceability &&
            globalConfig?.always_on_search &&
            ["layout_1", "layout_2", "layout_3"].includes(
              globalConfig?.logo_menu_alignment
            ) &&
            !hideNavList && (
              <ServiceabilityButton
                className={styles.hyperlocalSearchOn}
                {...{
                  isPromiseLoading,
                  deliveryAddress,
                  deliveryPromise,
                  onServiceabilityClick,
                }}
              />
            )}
        </div>
        <div className={`${styles.right} ${styles.right__icons}`}>
          {!hideNavList && (
            <I18Dropdown
              fpi={fpi}
              languageIscCode={languageIscCode}
            ></I18Dropdown>
          )}
          {isServiceability &&
            (!globalConfig?.always_on_search ||
              globalConfig?.logo_menu_alignment === "layout_4") &&
            !hideNavList && (
              <ServiceabilityButton
                {...{
                  isPromiseLoading,
                  deliveryAddress,
                  deliveryPromise,
                  onServiceabilityClick,
                }}
              />
            )}
          {!hideNavList && (
            <button
              type="button"
              className={`${styles.icon} ${styles["right__icons--bag"]}`}
              aria-label={t("resource.profile.profile")}
              onClick={() => checkLogin("profile")}
            >
              <ProfileIcon

              />
            </button>
          )}
          {(!isDoubleRowHeader || !globalConfig?.always_on_search) &&
            !hideNavList && (
              <div
                className={`${styles.icon} ${styles["right__icons--search"]} hidden md:block`}
              >
                <Search
                  customClass={`${styles[globalConfig?.header_layout]}-row-search`}
                  screen="desktop"
                  globalConfig={globalConfig}
                  fpi={fpi}
                />
              </div>
            )}

          {/* {!hideNavList && ( */}
          <button
            type="button"
            className={`${styles.icon} ${styles["right__icons--bag"]}`}
            aria-label="wishlist"
            onClick={() => checkLogin("wishlist")}
          >
            <div className={styles.iconWrapper}>
              <WishlistIcon className="w-[25px] h-[25px]" />

              {wishlistCount > 0 && LoggedIn && (
                <span className="text-[14px] leading-[21.75px] translate-[0%] font-normal text-levisons-black">{wishlistCount}</span>
              )}
            </div>
          </button>
          {/* )} */}
          {!globalConfig?.disable_cart &&
            globalConfig?.button_options !== "none" && (
              <button
                type="button"
                className={`${styles.icon} ${styles["right__icons--bag"]}`}
                aria-label={`${cartItemCount ?? 0} item in cart`}
                onClick={() => checkLogin("cart")}
              >
                <div className={styles.iconWrapper}>
                  {
                    cartItemCount > 0 ? (
                      <FillCartIcon
                      // className={`${styles.cart} ${styles.singleRowIcon}`}
                      />
                    ) : (
                      <CartIcon
                      // className={`${styles.cart} ${styles.singleRowIcon}`}
                      />
                    )
                  }
                  <span className="text-[14px] leading-[21.75px] translate-[0%] font-normal text-levisons-black">{cartItemCount}</span>

                </div>
              </button>
            )}
        </div>
      </div>
      {isDoubleRowHeader && !hideNavList && (
        <Navigation
          customClass={`${styles.secondRow}`}
          maxMenuLength={getMenuMaxLength()}
          fallbackLogo={fallbackLogo}
          navigationList={navigation}
          globalConfig={globalConfig}
          appInfo={appInfo}
          LoggedIn={LoggedIn}
          checkLogin={checkLogin}
          languageIscCode={languageIscCode}
          fpi={fpi}
          staticHeight={staticHeight}
        />
      )}
    </div>
  );
}

export default HeaderDesktop;

const ServiceabilityButton = ({
  className,
  isPromiseLoading = false,
  deliveryAddress = "",
  deliveryPromise = "",
  onServiceabilityClick = () => { },
}) => {
  const { t } = useGlobalTranslation("translation");
  return (
    <button
      className={`${styles.hyperlocalActionBtn} ${className}`}
      onClick={onServiceabilityClick}
    >
      {isPromiseLoading ? (
        <Shimmer width="150px" height="16px" />
      ) : (
        <>
          <TruckIcon className={styles.truckIcon} />
          <div className={styles.locationMeta}>
            {!!deliveryPromise && (
              <div className={styles.deliveryPromise}>{deliveryPromise}</div>
            )}
            <div
              className={`${styles.deliveryAddress} ${!!deliveryPromise && styles.promiseAddress}`}
            >
              {!!deliveryAddress
                ? deliveryAddress
                : t("resource.header.location_label")}
            </div>
          </div>
        </>
      )}
    </button>
  );
};
