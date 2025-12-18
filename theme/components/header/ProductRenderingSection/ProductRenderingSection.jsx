import React from 'react';
import { FDKLink } from "fdk-core/components";
import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
import { getProductImgAspectRatio, currencyFormat, formatLocale } from "../../../helper/utils";
import { useGlobalStore } from "fdk-core/utils";

import RightArrowIcon from "../../../assets/images/right-gray-arrow.svg";
import styles from "./product-rendering-section.less";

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
    console.log("products", products);

    return (
        <div className="w-[75%] pt-[19px] flex flex-col gap-[6px]">
            <div className="font-poppins font-semibold px-[24px] text-[14.5px] leading-[19.33px] align-middle text-[#595959]">
                Products
            </div>
            <div className="grid grid-cols-2 px-[24px]">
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
                            <div className="flex flex-row gap-3 p-[10px] hover:bg-[#f8f8f8] ">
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
                                    <div className="text-[14.5px] leading-[20.71px] font-poppins font-normal text-[#222222] tracking-[0%]">
                                        {getDisplayData(product)}
                                    </div>
                                    {product.brand?.name && (
                                        <div className="text-[14.5px] leading-[19.33px] font-poppins font-normal text-[#595959] tracking-[0%]">
                                            {product.brand.name}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        {currentPrice && (
                                            <span className="text-[14.5px] leading-[19.33px] font-poppins font-bold text-[#DD3300] tracking-[0%]">
                                                {currentPrice}
                                            </span>
                                        )}
                                        {originalPrice && (
                                            <span className="text-[14.5px] leading-[20.71px] font-poppins font-bold text-[#595959] tracking-[0%] line-through">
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
            {searchData?.length > 0 && totalCount >= 4 && (
                <div className={`text-center py-[15px] ${styles.viewAllResults}`}>
                    <FDKLink
                        to={`/products/?q=${searchText}`}
                        onClick={() => redirectToProduct()}
                        title={`See all ${totalCount} products`}
                        className="text-[14.5px] leading-[20.71px] font-poppins font-normal text-[#222222] tracking-[0%] flex items-center justify-center gap-2"
                    >
                        <span>View all results</span>
                        <RightArrowIcon />
                    </FDKLink>
                </div>
            )}
        </div>
    );
}

export default ProductRenderingSection