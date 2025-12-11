import React, { useMemo, useEffect, useRef } from 'react'
import FyImage from '../components/core/fy-image/fy-image'
import styles from '../styles/sections/brandsMarquee.less'
import Strip from '../components/Strip/strip'
import { FDKLink } from 'fdk-core/components'

export function Component({ props, blocks = [], globalConfig }) {
    const titleValue = props?.title?.value ?? "";
    const animationDuration = props?.animation_duration?.value ?? 60;
    const scaleRef = useRef(null);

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

    // Remove ticker--unloaded class when component mounts to start animation
    // Also ensure images are preloaded to prevent rendering gaps
    useEffect(() => {
        if (scaleRef.current && brandItems.length > 0) {
            // Preload all images to prevent rendering gaps
            const imageUrls = brandItems.map(item => item.image).filter(Boolean);
            imageUrls.forEach(url => {
                const img = new Image();
                img.src = url;
            });

            // Start animation after images are loaded
            const timer = setTimeout(() => {
                if (scaleRef.current) {
                    scaleRef.current.classList.remove(styles.tickerUnloaded);
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [brandItems.length]);

    if (brandItems.length === 0) {
        return null;
    }

    return (
        <section
            className={styles.brandsMarquee}
            style={{ "--animation-duration": `${animationDuration}s` }}
        >
            {titleValue && (
                <div className={styles.brandsMarqueeTitleContainer}>
                    <h2 className={styles.brandsMarqueeTitle}>{titleValue}</h2>
                    <Strip />
                </div>
            )}
            <div className={styles.brandsMarqueeWrapper}>
                <div className={styles.brandsMarqueeOuter}>
                    <div className={styles.brandsMarqueeHolder}>
                        <div className={styles.brandsMarqueeContainer}>
                            <div className={styles.brandsMarqueeMessage} data-ticker-frame>
                                <div
                                    ref={scaleRef}
                                    className={`${styles.brandsMarqueeScale} ${styles.tickerUnloaded}`}
                                    data-ticker-scale
                                    style={{ "--animation-duration": `${animationDuration}s` }}
                                >
                                    <div className={styles.brandsMarqueeText} data-ticker-text>
                                        {/* First set of items */}
                                        {brandItems.map((item, index) => (
                                            <div
                                                key={`brand-item-${index}`}
                                                className={styles.brandItem}
                                                data-slide={`brand-${index}`}
                                                data-slide-index={index}
                                            >
                                                <FDKLink
                                                    key={`brand-link-${index}`}
                                                    to={item.url}
                                                    target="_blank"
                                                    className={styles.brandLink}
                                                    title={item.url}
                                                >
                                                    <div className={styles.brandImageWrapper}>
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
                                                    </div>
                                                </FDKLink>
                                            </div>
                                        ))}
                                        {/* Duplicate sets for seamless infinite loop - 2 sets to prevent gaps */}
                                        {brandItems.map((item, index) => (
                                            <div
                                                key={`brand-item-duplicate-${index}`}
                                                className={styles.brandItem}
                                                data-slide={`brand-duplicate-${index}`}
                                                data-slide-index={brandItems.length + index}
                                                aria-hidden="true"
                                            >
                                                <FDKLink
                                                    key={`brand-link-duplicate-${index}`}
                                                    to={item.url}
                                                    target="_blank"
                                                    className={styles.brandLink}
                                                    title={item.url}
                                                >
                                                    <div className={styles.brandImageWrapper}>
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
                                                        />
                                                    </div>
                                                </FDKLink>
                                            </div>
                                        ))}
                                        {brandItems.map((item, index) => (
                                            <div
                                                key={`brand-item-third-${index}`}
                                                className={styles.brandItem}
                                                data-slide={`brand-third-${index}`}
                                                data-slide-index={brandItems.length * 2 + index}
                                                aria-hidden="true"
                                            >
                                                <FDKLink
                                                    key={`brand-link-third-${index}`}
                                                    to={item.url}
                                                    target="_blank"
                                                    className={styles.brandLink}
                                                    title={item.url}
                                                >
                                                    <div className={styles.brandImageWrapper}>
                                                        <FyImage
                                                            src={item.image}
                                                            alt={item.name}
                                                            key={`brand-third-${index}`}
                                                            customClass={styles.brandImage}
                                                            aspectRatio={1}
                                                            mobileAspectRatio={1}
                                                            globalConfig={globalConfig}
                                                            isLazyLoaded={false}
                                                            defer={false}
                                                        />
                                                    </div>
                                                </FDKLink>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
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
        {
            type: "range",
            min: 10,
            max: 120,
            step: 5,
            unit: "sec",
            id: "animation_duration",
            label: "Animation Duration (seconds)",
            default: 60,
            info: "Duration for one complete marquee animation cycle (higher = slower)",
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
