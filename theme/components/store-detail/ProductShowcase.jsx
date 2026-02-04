import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles/productShowcase.less";

function ProductShowcase({ globalConfig = {} }) {
    const navigate = useNavigate();

    const products = useMemo(() => {
        const items = [];

        // Product Showcase Item 1
        if (globalConfig?.store_detail_product_showcase_1_image ||
            globalConfig?.store_detail_product_showcase_1_title) {
            items.push({
                id: 1,
                image: globalConfig?.store_detail_product_showcase_1_image || "",
                title: globalConfig?.store_detail_product_showcase_1_title || "",
                linkText: globalConfig?.store_detail_product_showcase_1_link_text || "",
                linkUrl: globalConfig?.store_detail_product_showcase_1_link_url || "",
            });
        }

        // Product Showcase Item 2
        if (globalConfig?.store_detail_product_showcase_2_image ||
            globalConfig?.store_detail_product_showcase_2_title) {
            items.push({
                id: 2,
                image: globalConfig?.store_detail_product_showcase_2_image || "",
                title: globalConfig?.store_detail_product_showcase_2_title || "",
                linkText: globalConfig?.store_detail_product_showcase_2_link_text || "",
                linkUrl: globalConfig?.store_detail_product_showcase_2_link_url || "",
            });
        }

        // Product Showcase Item 3
        if (globalConfig?.store_detail_product_showcase_3_image ||
            globalConfig?.store_detail_product_showcase_3_title) {
            items.push({
                id: 3,
                image: globalConfig?.store_detail_product_showcase_3_image || "",
                title: globalConfig?.store_detail_product_showcase_3_title || "",
                linkText: globalConfig?.store_detail_product_showcase_3_link_text || "",
                linkUrl: globalConfig?.store_detail_product_showcase_3_link_url || "",
            });
        }

        return items;
    }, [
        globalConfig?.store_detail_product_showcase_1_image,
        globalConfig?.store_detail_product_showcase_1_title,
        globalConfig?.store_detail_product_showcase_1_link_text,
        globalConfig?.store_detail_product_showcase_1_link_url,
        globalConfig?.store_detail_product_showcase_2_image,
        globalConfig?.store_detail_product_showcase_2_title,
        globalConfig?.store_detail_product_showcase_2_link_text,
        globalConfig?.store_detail_product_showcase_2_link_url,
        globalConfig?.store_detail_product_showcase_3_image,
        globalConfig?.store_detail_product_showcase_3_title,
        globalConfig?.store_detail_product_showcase_3_link_text,
        globalConfig?.store_detail_product_showcase_3_link_url,
    ]);

    const handleCtaClick = (e, linkUrl) => {
        e.preventDefault();
        if (linkUrl && linkUrl !== "#") {
            if (linkUrl.startsWith("http") || linkUrl.startsWith("//")) {
                window.open(linkUrl, "_blank");
            } else {
                navigate(linkUrl);
            }
        }
    };

    if (!products || products.length === 0) {
        return null;
    }

    return (
        <section className={styles.productShowcaseSection}>
            <div className={styles.productShowcaseContainer}>
                <div className={styles.productShowcaseGrid}>
                    {products.map((product) => (
                        <div key={product.id} className={styles.productCard}>
                            {product.image && (
                                <div className={styles.productImageWrapper}>
                                    <img
                                        className={styles.productImage}
                                        src={product.image}
                                        alt={product.title || "Product"}
                                    />
                                </div>
                            )}
                            <div className={styles.productContent}>
                                {product.title && (
                                    <h3 className={styles.productHeadline}>
                                        {product.title}
                                    </h3>
                                )}
                                {product.linkText && product.linkUrl && (
                                    <a
                                        href={product.linkUrl}
                                        className={styles.productCta}
                                        onClick={(e) => handleCtaClick(e, product.linkUrl)}
                                    >
                                        {product.linkText}
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default ProductShowcase;
