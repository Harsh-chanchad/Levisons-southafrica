import React, { useMemo } from 'react'
import FyImage from '../components/core/fy-image/fy-image'
import styles from '../styles/sections/brandsMarquee.less'
import Strip from '../components/Strip/strip'
import { FDKLink } from 'fdk-core/components'

export function Component({ props, blocks = [], globalConfig }) {
    const titleValue = props?.title?.value ?? "";

    // Extract brand items from blocks
    const brandItems = useMemo(() => {
        if (!blocks || blocks.length === 0) return [];

        return blocks.map((block) => {
            const imageProp = block?.props?.image;
            const name = block?.props?.name?.value ?? "";
            const url = block?.props?.url?.value ?? "";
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
                name: name,
                url: url,
            };
        }).filter(item => item.image && item.image.trim() !== "");
    }, [blocks]);

    if (brandItems.length === 0) {
        return null;
    }

    return (
        <section className={styles.brandsMarquee}>
            {titleValue && (
                <div className={styles.brandsMarqueeTitleContainer}>
                    <h2 className={styles.brandsMarqueeTitle}>{titleValue}</h2>
                    <Strip />
                </div>
            )}
            <div className={styles.brandsMarqueeContainer}>
                <div className={styles.brandsMarqueeTrack}>
                    {/* First set of items */}
                    {brandItems.map((item, index) => (
                        <FDKLink key={`brand-link-${index}`} to={item.url} target="_blank">
                            <FyImage
                                src={item.image}
                                alt={item.name}
                                key={`brand-${index}`}
                                customClass={styles.brandImage}
                                aspectRatio={1}
                                mobileAspectRatio={1}
                                globalConfig={globalConfig}
                                isLazyLoaded={false}
                                defer={false}
                            />
                        </FDKLink>
                    ))}
                    {/* Duplicate set for seamless infinite loop */}
                    {brandItems.map((item, index) => (
                        <FDKLink key={`brand-link-duplicate-${index}`} to={item.url} target="_blank">
                            <FyImage
                                src={item.image}
                                alt={item.name}
                                key={`brand-duplicate-${index}`}
                                customClass={styles.brandImage}
                                aspectRatio={1}
                                mobileAspectRatio={1}
                                globalConfig={globalConfig}
                                isLazyLoaded={false}
                                defer={false}
                                aria-hidden="true"
                            />
                        </FDKLink>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const settings = {
    label: "Brands Marquee",
    props: [
        {
            type: "text",
            id: "title",
            label: "Title",
            default: "OUR BRANDS",
        },
    ],
    blocks: [
        {
            name: "Brand Item",
            type: "brand_item",
            props: [
                {
                    type: "image_picker",
                    id: "image",
                    label: "Brand Image",
                    default: "",
                    info: "Upload brand logo",
                },
                {
                    type: "text",
                    id: "name",
                    label: "Brand Name",
                    default: "",
                    info: "Brand name for accessibility",
                },
                {
                    type: "url",
                    id: "url",
                    label: "Brand URL",
                    default: "",
                    info: "Brand URL for the brand",
                }
            ],
        },
    ],
};

export default Component;
