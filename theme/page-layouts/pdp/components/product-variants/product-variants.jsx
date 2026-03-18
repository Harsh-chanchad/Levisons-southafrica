import React, { useEffect } from "react";
import FyImage from "../../../../components/core/fy-image/fy-image";
import styles from "./product-variants.less";
import { isRunningOnClient, getHexForColor } from "../../../../helper/utils";
import { DEFAULT_COLOR_HEX_MAP } from "../../../../helper/constant";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";

function ProductVariants({
  variants,
  product,
  currentSlug,
  globalConfig,
  preventRedirect = false,
  setSlug,
}) {
  console.log("globalconfig",typeof(globalConfig?.color_hex_mapping));

  const fpi = useFPI();
  const colorHexMap = useGlobalStore(fpi?.getters?.CUSTOM_VALUE)?.colorHexMap || DEFAULT_COLOR_HEX_MAP;
  const { t } = useGlobalTranslation("translation");
  const isProductSet = product.is_set;
  const getVariantSetText = () =>
    isProductSet ? t("resource.common.size") : t("resource.common.set");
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
      return window?.location?.pathname === item.slug;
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

  const primaryColor = product.attributes?.primary_color;
  const selfVariant = {
    uid: product.uid,
    slug: product.slug,
    color: "",
    color_name: primaryColor || "",
  };

  const hasColorType = variants?.some((v) => v.display_type === "color");
  const variantsToRender = variants?.map((v) => {
    const availableItems = v.items?.filter((item) => item.is_available) ?? [];
    if (v.display_type === "color" && !availableItems?.length && primaryColor) {
      return { ...v, items: [selfVariant] };
    }
    return { ...v, items: availableItems };
  }) ?? [];

  if (!hasColorType && primaryColor) {
    variantsToRender.push({ display_type: "color", header: "Color", key: "color", items: [selfVariant] });
  }

  return (
    <div>
      {variantsToRender?.length > 0 &&
        variantsToRender.map((item, type) => (
          
          <div key={item.header + type} className={`${styles.variantWrapper} flex flex-col gap-[10px] mb-[20px]`}>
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
                        <span className="text-[12px] leading-[18px] tracking-[1.08px] font-normal font-poppins uppercase text-[#424242] md:text-[13px] md:leading-[19.5px] md:tracking-[1.17px]">
                          {variantLabel.header}
                        </span>
                      )}
                      {variantLabel?.value && (
                        <span className={`text-[12px] leading-[18px] tracking-[1.08px] font-normal font-poppins capitalize text-[#424242] md:text-[13px] md:leading-[19.5px] md:tracking-[1.17px] ml-[6px] ${styles.selectedVariant}`}>
                          {variantLabel.value}
                        </span>
                      )}
                    </div>
                  );
                })()}
                {item.display_type === "image" ? (
                  <div className={styles.variantContainer}>
                    {item?.items.map((variant, index) => (
                      <div
                        key={variant.slug + index}
                        className={`${styles.variantItemImage} ${isVariantSelected(variant) ? styles.selected : ""
                          } ${!variant.is_available ? styles.unavailable : ""}`}
                      >
                        <FDKLink to={getProductLink(variant)}>
                          <FyImage
                            src={getImageURL(variant)}
                            alt={variant?.name}
                            sources={[{ width: 50 }]}
                            aspectRatio={1}
                            globalConfig={globalConfig}
                          />
                        </FDKLink>
                        <div
                          className={`${isVariantSelected(variant)
                            ? styles.selectedOverlay
                            : styles.overlay
                            }`}
                        ></div>
                        <span>
                          <CheckIcon className={styles.selectedIcon} />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
                {(item?.display_type === "color") ? (
                  <div className={styles.variantContainer}>
                    <div className={styles.colorVariants}>
                      {item?.items.slice(0, 5).map((variant) => {
                        const isSelected = isVariantSelected(variant);
                        const resolvedHex = getHexForColor(colorHexMap, variant.color_name?.toUpperCase(), variant.color);
                        const isWhite = resolvedHex?.toUpperCase() === "FFFFFF" || resolvedHex?.toUpperCase() === "FFF";

                        return !preventRedirect ? (
                          <FDKLink
                            key={variant?.slug}
                            to={getProductLink(variant)}
                            title={variant.color_name || "Color variant"}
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

                      {item?.items.length > 5 && (
                        <span className={styles.moreColors}>
                          +{item.items.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}
                {item?.display_type === "text" ? (
                  <div className={styles.variantContainer}>
                    {item?.items.map((variant, index) => (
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
        ))}
    </div>
  );
}

export default ProductVariants;
