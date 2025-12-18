import React from 'react';
import { FDKLink } from "fdk-core/components";
import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
import { getProductImgAspectRatio, currencyFormat, formatLocale } from "../../../helper/utils";
import { useGlobalStore } from "fdk-core/utils";
import styles from "../styles/search.less";

const ProductRenderingSection = ({
    searchData,
    totalCount,
    searchText,
    collectionsData,
    redirectToProduct,
    getProductSearchSuggestions,
    getImage,
    getDisplayData,
    globalConfig,
    screen,
    fpi,
}) => {
    const i18nDetails = useGlobalStore(fpi?.getters?.i18N_DETAILS) || {};
    const locale = i18nDetails?.language?.locale || "en";
    const countryCode = i18nDetails?.countryCode || "IN";

    const getProductPrice = (product, priceType) => {
        if (!product?.price?.[priceType]) return "";
        const priceDetails = product.price[priceType];
        const currencySymbol = priceDetails?.currency_symbol || "";

        if (priceDetails.min !== priceDetails.max) {
            return `${currencyFormat(priceDetails.min, currencySymbol, formatLocale(locale, countryCode, true))} - ${currencyFormat(priceDetails.max, currencySymbol, formatLocale(locale, countryCode, true))}`;
        }
        return currencyFormat(priceDetails.max, currencySymbol, formatLocale(locale, countryCode, true));
    };

    const hasDiscount = (product) => {
        if (!product?.price) return false;
        return product.price.effective?.min !== product.price.marked?.min ||
            product.price.effective?.max !== product.price.marked?.max;
    };

    if (!searchData || searchData.length === 0) {
        // No Result Fallback
        if (collectionsData?.length === 0) {
            return (
                <ul>
                    <li
                        className={`${styles.flexAlignCenter} ${styles.noResult} fontBody`}
                    >
                        <ul className={styles.noResultContainer}>
                            <li className={styles.noResultMessage}>
                                <div>
                                    Sorry, nothing found for{" "}
                                    <strong>{searchText}</strong>
                                </div>

                                <FDKLink
                                    to="/products"
                                    onClick={() => redirectToProduct("/products")}
                                    className={`${styles.noResultLink} btnPrimary `}
                                    title="See all products"
                                >
                                    SEE ALL PRODUCTS &rarr;
                                </FDKLink>
                            </li>
                        </ul>
                    </li>
                </ul>
            );
        }
        return null;
    }

    const products = getProductSearchSuggestions(searchData) || [];

    return (
        <div className="w-[75%] p-[14px]">
            <div className="text-[16px] font-bold leading-[100%] tracking-[-2%] text-[#000000] capitalize mb-4">
                Products
            </div>
            <div className="grid grid-cols-2 gap-4">
                {products.map((product, index) => {
                    const discount = hasDiscount(product);
                    const currentPrice = getProductPrice(product, 'effective');
                    const originalPrice = discount ? getProductPrice(product, 'marked') : null;

                    return (
                        <FDKLink
                            key={index}
                            action={product.action}
                            onClick={() =>
                                redirectToProduct(
                                    product.action?.path ||
                                    `/product/${product.slug}`
                                )
                            }
                            className="block no-underline"
                        >
                            <div className="flex flex-row gap-3">
                                <div className="relative flex-shrink-0 w-[80px] h-[80px]">
                                    {/* {discount && (
                                        <div className="absolute top-0 left-0 bg-[#E53935] text-white text-[10px] font-medium px-1.5 py-0.5 rounded z-10">
                                            SALE
                                        </div>
                                    )} */}
                                    <div className="w-full h-full bg-white rounded">
                                        <FyImage
                                            src={getImage(product)?.url}
                                            alt={getImage(product)?.alt}
                                            sources={[{ width: 100 }]}
                                            globalConfig={globalConfig}
                                            aspectRatio={getProductImgAspectRatio(
                                                globalConfig
                                            )}
                                        />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-[14px] font-normal leading-[18px] tracking-normal text-[#000000] mb-1">
                                        {getDisplayData(product)}
                                    </div>
                                    {product.brand?.name && (
                                        <div className="text-[12px] font-normal leading-[16px] text-gray-600 mb-1">
                                            {product.brand.name}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        {currentPrice && (
                                            <span className="text-[14px] font-bold text-[#E53935]">
                                                {currentPrice}
                                            </span>
                                        )}
                                        {originalPrice && (
                                            <span className="text-[14px] font-normal text-gray-400 line-through">
                                                {originalPrice}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </FDKLink>
                    );
                })}
            </div>
            {searchData?.length > 0 && totalCount > 4 && (
                <div className="mt-6 text-center">
                    <FDKLink
                        to={`/products/?q=${searchText}`}
                        onClick={() => redirectToProduct()}
                        title={`See all ${totalCount} products`}
                        className="text-[14px] font-normal text-[#000000] no-underline hover:text-gray-700 inline-flex items-center gap-1"
                    >
                        <span>View all results</span>
                        <span>→</span>
                    </FDKLink>
                </div>
            )}
        </div>
    );
}

export default ProductRenderingSection