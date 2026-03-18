import React from "react";
import { FDKLink } from "fdk-core/components";
import FyImage from "../../../../components/core/fy-image/fy-image";
import styles from "./product-variants.less";
import { isRunningOnClient, getHexForColor } from "../../../../helper/utils";
import { DEFAULT_COLOR_HEX_MAP } from "../../../../helper/constant";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";

function ProductVariants({
  variants,
  product,
  currentSlug,
  globalConfig,
  preventRedirect = false,
  setSlug,
}) {

  const fpi = useFPI();
  const colorHexMap = useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.colorHexMap || DEFAULT_COLOR_HEX_MAP;
  const { t } = useGlobalTranslation("translation");
  const isProductSet = product.is_set;
  const getVariantSetText = () => (isProductSet ? t("resource.common.size") : t("resource.common.set"));
  const getProductLink = (item) => {
    return `/product/${item.slug}`;
  };

  const getImageURL = (item) => {
    if (Array.isArray(item.medias) && item.medias.length > 0) {
      return item.medias[0].url;
    }
    return "";
  };

  const isVariantSelected = (item) => {
    if (currentSlug) {
      return currentSlug === item.slug;
    } else if (isRunningOnClient()) {
      return window?.location?.pathname === `/product/${item.slug}`;
    }
  };

  const getSelectedVariantLabel = (item) => {
    const selectedVariant =
      item?.items?.find((variant) => isVariantSelected(variant)) || {};
    let selectedValue = "";

    if (["color", "image"].includes(item.display_type)) {
      selectedValue = selectedVariant?.color_name;
    } else {
      selectedValue = selectedVariant?.value;
    }

    return {
      header: item.header || "",
      value: selectedValue || "",
    };
  };

  const handleLink = (event, itemSlug) => {
    if (preventRedirect) {
      event?.preventDefault();
      setSlug(itemSlug);
    }
  };

  return (
    <div className={styles.productVariants}>
      {variants?.length > 0 &&
        variants.map((item, type) => {
          const availableItems = item?.items?.filter((v) => v.is_available) ?? [];
          return (
          <div key={item.header + type} className={styles.variantWrapper}>
            {item.key === "is_set" ? (
              item?.items.map((variant, index) =>
                isProductSet !== variant.value ? (
                  <div key={variant.slug + index}>
                    {t("resource.product.interested_in")} {getVariantSetText()}?
                    <button
                      type="button"
                      className={styles.uktLinks}
                      onClick={() => getProductLink(variant)}
                    >
                      {t("resource.facets.pick")} {getVariantSetText()}
                    </button>
                  </div>
                ) : null
              )
            ) : (
              <>
                {(() => {
                  const variantLabel = getSelectedVariantLabel(item);
                  return variantLabel?.value && (
                    <div className={`${styles.variantTitle} flex items-center`}>
                      {variantLabel?.header && (
                        <span className="text-[14.4px] leading-[20.71px] tracking-[0%] font-normal font-poppins  text-[#222222]">
                          {variantLabel.header}
                        </span>
                      )}
                      {variantLabel?.value && (
                        <span className={`text-[14.4px] leading-[20.71px] tracking-[0%] font-normal font-poppins  text-[#222222] md:text-[13px] md:leading-[19.5px] md:tracking-[0px] ml-[6px] ${styles.selectedVariant}`}>
                          {variantLabel.value}
                        </span>
                      )}
                    </div>
                  );
                })()}
                {item.display_type === "image" ? (
                  <div className={styles.variantContainer}>
                    {availableItems.map((variant, index) => {
                      const isSelected = isVariantSelected(variant);
                      return (
                        <div
                          key={variant.slug + index}
                          className={`${styles.variantItemImage} ${isSelected ? styles.selected : ""
                            } ${!variant.is_available ? styles.unavailable : ""}`}
                          style={isSelected && variant.color ? {
                            backgroundColor: `#${variant.color}`,
                          } : {}}
                        >
                          <FDKLink
                            to={getProductLink(variant)}
                            onClick={(event) => {
                              handleLink(event, variant?.slug);
                            }}
                          >
                            <FyImage
                              src={getImageURL(variant)}
                              alt={variant?.name}
                              sources={[{ width: 50 }]}
                              aspectRatio={1}
                              globalConfig={globalConfig}
                            />
                          </FDKLink>
                          <div
                            className={`${isSelected
                              ? styles.selectedOverlay
                              : styles.overlay
                              }`}
                          ></div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {item?.display_type === "color" ? (
                  <div className={styles.variantContainer}>
                    <div className={styles.colorVariants}>
                      {availableItems.slice(0, 5).map((variant) => {
                        const isSelected = isVariantSelected(variant);
                        const resolvedHex = getHexForColor(colorHexMap, variant.color_name?.toUpperCase(), variant.color);
                        const isWhite = resolvedHex?.toUpperCase() === "FFFFFF" || resolvedHex?.toUpperCase() === "FFF";
                        return !preventRedirect ? (
                          <FDKLink
                            key={variant?.slug}
                            to={getProductLink(variant)}
                            title={variant.color_name || "Color variant"}
                            onClick={(event) => {
                              handleLink(event, variant?.slug);
                            }}
                          >
                            <div
                              className={`${styles.colorDot} ${isSelected ? styles.currentColor : ""} ${isWhite ? styles.whiteColor : ""} border-rounded-full`}
                              style={{ "--color": `#${resolvedHex}` }}
                              role="button"
                              tabIndex={0}
                              aria-label={`Select ${variant.color_name || "color variant"}`}
                            />
                          </FDKLink>
                        ) : (
                          <div
                            key={variant?.slug}
                            className={`${styles.colorDot} ${isSelected ? styles.currentColor : ""} ${isWhite ? styles.whiteColor : ""} border-rounded-full`}
                            style={{ "--color": `#${resolvedHex}` }}
                            title={variant.color_name || "Color variant"}
                            onClick={() => setSlug(variant?.slug)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Select ${variant.color_name || "color variant"}`}
                          />
                        );
                      })}

                      {availableItems.length > 5 && (
                        <span className={styles.moreColors}>
                          +{availableItems.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}
                {item?.display_type === "text" ? (
                  <div className={styles.variantContainer}>
                    {availableItems.map((variant, index) => (
                      <div
                        key={variant.slug + index}
                        className={`${styles.variantItemText} b2 ${isVariantSelected(variant) ? styles.selected : ""
                          } ${!variant.is_available ? styles.unavailable : ""}`}
                      >
                        {!preventRedirect ? (
                          <FDKLink to={getProductLink(variant)}>
                            <div>{variant?.value}</div>
                          </FDKLink>
                        ) : (
                          <div onClick={() => setSlug(variant?.slug)}>
                            {variant?.value}
                          </div>
                        )}
                        <span />
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </div>
          );
        })}
    </div>
  );
}

export default ProductVariants;