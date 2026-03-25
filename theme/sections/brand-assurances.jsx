import React, { useMemo } from 'react'
import styles from '../styles/sections/brandAssurances.less'
import FyImage from '../components/core/fy-image/fy-image'


const Component = ({ blocks = [], globalConfig, props = {} }) => {
    const centerDesktop = props?.center_items_desktop?.value ?? false;
    const centerMobile = props?.center_items_mobile?.value ?? false;

    // Extract brand assurance items from blocks
    const brandAssuranceItems = useMemo(() => {
        if (!blocks || blocks.length === 0) return [];

        return blocks.map((block) => {
            const imageProp = block?.props?.image;
            const title = block?.props?.title?.value ?? "";
            const subtitle = block?.props?.subtitle?.value ?? "";

            // Extract image URL from image_picker
            let imageUrl = "";
            if (imageProp?.value) {
                if (typeof imageProp.value === "string") {
                    imageUrl = imageProp.value;
                } else if (typeof imageProp.value === "object") {
                    imageUrl = imageProp.value?.url ||
                        imageProp.value?.secure_url ||
                        imageProp.value?.src ||
                        imageProp.value?.original ||
                        "";
                }
            }

            return {
                image: imageUrl,
                title: title,
                subtitle: subtitle,
            };
        }).filter(item => item.title || item.subtitle || item.image);
    }, [blocks]);

    if (brandAssuranceItems.length === 0) {
        return null;
    }

    return (
        <section className={styles.brandPromiseSection}>
            <div className={styles.brandPromiseContainer}>

                <div className={[
                    styles.brandPromiseItemsWrapper,
                    centerDesktop && styles.brandPromiseItemsWrapperDesktopCenter,
                    centerMobile && styles.brandPromiseItemsWrapperMobileCenter,
                ].filter(Boolean).join(' ')}>
                    {brandAssuranceItems.map((item, index) => (
                        <div className={styles.brandPromiseItem} key={index}>
                            {item.image && (
                                <FyImage
                                    src={item.image}
                                    aspectRatio={1}
                                    sources={[{ width: 80 }]}
                                    globalConfig={globalConfig}
                                    customClass={styles.brandPromiseImage}
                                />
                            )}
                            <div className={styles.brandPromiseTextContainer}>
                                {item.title && (
                                    <h3 className={styles.brandPromiseItemTitle}>{item.title}</h3>
                                )}
                                {item.subtitle && (
                                    <p className={styles.brandPromiseSubtitle}>{item.subtitle}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const settings = {
    label: "Brand Assurances",
    props: [
        {
            type: "text",
            id: "title",
            label: "Title",
            default: "OUR BRANDS",
        },
        {
            type: "checkbox",
            id: "center_items_desktop",
            label: "Center Items (Desktop)",
            default: false,
            info: "Center items on desktop (justify-content: center)",
        },
        {
            type: "checkbox",
            id: "center_items_mobile",
            label: "Center Items (Mobile/Tablet)",
            default: false,
            info: "Center items on mobile and tablet (justify-content: center)",
        },
    ],
    blocks: [
        {
            name: "Brand Assurances Item",
            type: "brand_assurances_item",
            props: [
                {
                    id: "title",
                    type: "text",
                    label: "Title",
                    default: "",
                },
                {
                    id: "subtitle",
                    type: "text",
                    label: "Subtitle",
                    default: "",
                },
                {
                    id: "image",
                    type: "image_picker",
                    label: "Image",
                    default: "",
                    aspectRatio: "1:1",
                }
            ],
        },
    ],
};

export default Component;