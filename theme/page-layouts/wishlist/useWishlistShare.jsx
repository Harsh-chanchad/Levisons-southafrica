import React, { useMemo } from "react";
import { useGlobalTranslation } from "fdk-core/utils";
import { useParams } from "react-router-dom";

const useWishlistShare = ({ fpi, productList = [] }) => {
    const { locale } = useParams();
    const { t } = useGlobalTranslation("translation");

    // Generate shareable URL with product UIDs (base64 encoded)
    const shareLink = useMemo(() => {
        if (!productList?.length) return "";

        const productUids = productList.map((product) => product.uid).join(",");
        const encodedUids = btoa(productUids);
        const baseUrl = window.location.origin;
        const localePrefix = locale && locale !== "en" ? `/${locale}` : "";

        return `${baseUrl}${localePrefix}/wishlist?products=${encodedUids}`;
    }, [productList, locale]);

    const shareDescription = useMemo(() => {
        const count = productList?.length || 0;
        return `Check out my wishlist with ${count} items!`;
    }, [productList, t]);

    return {
        shareLink,
        shareDescription,
    };
};

export default useWishlistShare;