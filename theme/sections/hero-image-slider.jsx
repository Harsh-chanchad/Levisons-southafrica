import React, { useMemo, useRef, useState, useCallback } from "react";
import { FDKLink } from "fdk-core/components";
import Slider from "react-slick";
import FyImage from "../components/core/fy-image/fy-image";
// import "@gofynd/theme-template/components/core/fy-image/fy-image.css";
import placeholderDesktop from "../assets/images/placeholder/hero-image-desktop.jpg";
import placeholderMobile from "../assets/images/placeholder/hero-image-mobile.jpg";
import styles from "../styles/sections/hero-image-slider.less";
import {
    SliderNextArrow,
    SliderPrevArrow,
} from "../components/slider-arrow/slider-arrow";
import useLocaleDirection from "../helper/hooks/useLocaleDirection";
import { convertUrlToAction } from "@gofynd/fdk-client-javascript/sdk/common/Utility";


function getMobileImage(block) {
    return block?.props?.mobile_image?.value;
}

function getDesktopImage(block) {
    return block?.props?.image?.value;
}

function getImgSrcSet(block, globalConfig) {
    if (globalConfig?.img_hd) {
        return [
            { breakpoint: { min: 481 } },
            { breakpoint: { max: 480 }, url: getMobileImage(block) },
        ];
    }
    return [
        { breakpoint: { min: 1728 }, width: 3564 },
        { breakpoint: { min: 1512 }, width: 3132 },
        { breakpoint: { min: 1296 }, width: 2700 },
        { breakpoint: { min: 1080 }, width: 2250 },
        { breakpoint: { min: 900 }, width: 1890 },
        { breakpoint: { min: 720 }, width: 1530 },
        { breakpoint: { max: 180 }, width: 450, url: getMobileImage(block) },
        { breakpoint: { max: 360 }, width: 810, url: getMobileImage(block) },
        { breakpoint: { max: 540 }, width: 1170, url: getMobileImage(block) },
    ];
}

export function Component({ props, blocks, globalConfig, preset }) {
    const { isRTL } = useLocaleDirection();
    const blocksData = blocks?.length === 0 ? preset?.blocks : blocks;
    const {
        // autoplay_timing,
    } = props;
    const sliderRef = useRef(null);
    const sliderContainerRef = useRef(null);
    const [cursorType, setCursorType] = useState("default");

    const sliderConfig = useMemo(
        () => ({
            speed: 500,
            slidesToShow: 1,
            slidesToScroll: 1,
            infinite: blocksData?.length > 1,
            swipeToSlide: true,
            // autoplay: !!autoplay_timing?.value && autoplay_timing.value > 0,
            // autoplaySpeed: (autoplay_timing?.value ?? 3) * 1000,
            pauseOnHover: true,
            cssEase: "linear",
            arrows: blocksData?.length > 1,
            dots: blocksData.length > 1,
            // nextArrow: <SliderNextArrow nextArrowStyles={styles.nextArrowStyles} />,
            // prevArrow: <SliderPrevArrow prevArrowStyles={styles.prevArrowStyles} />,
            responsive: [
                {
                    breakpoint: 800,
                    settings: {
                        arrows: false,
                        pauseOnHover: false,
                        swipe: blocksData?.length > 1,
                        swipeToSlide: false,
                        touchThreshold: 80,
                        draggable: false,
                        touchMove: true,
                    },
                },
            ],
            rtl: isRTL,
        }),
        [
            // autoplay_timing?.value,
            blocksData?.length, isRTL]
    );

    // Handle mouse move to detect which half of slider is hovered
    const handleMouseMove = useCallback((e) => {
        // Don't change cursor if hovering over interactive elements
        if (
            e.target.closest('a') ||
            e.target.closest('button') ||
            e.target.closest('.slick-dots') ||
            e.target.closest('.overlayItems')
        ) {
            setCursorType("default");
            return;
        }

        if (!sliderContainerRef.current) return;

        const rect = sliderContainerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const width = rect.width;
        const percentage = (mouseX / width) * 100;

        // For RTL, reverse the cursor behavior
        if (isRTL) {
            if (percentage <= 50) {
                setCursorType("right");
            } else {
                setCursorType("left");
            }
        } else {
            if (percentage <= 50) {
                setCursorType("left");
            } else {
                setCursorType("right");
            }
        }
    }, [isRTL]);

    // Handle mouse leave to reset cursor
    const handleMouseLeave = useCallback(() => {
        setCursorType("default");
    }, []);

    // Handle click to navigate slides
    const handleSliderClick = useCallback((e) => {
        // Don't navigate if clicking on a link, button, or other interactive element
        if (
            e.target.closest('a') ||
            e.target.closest('button') ||
            e.target.closest('.slick-dots') ||
            e.target.closest('.overlayItems')
        ) {
            return;
        }

        if (!sliderRef.current || !sliderContainerRef.current) return;

        const rect = sliderContainerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const width = rect.width;
        const percentage = (mouseX / width) * 100;

        // For RTL, reverse the navigation behavior
        if (isRTL) {
            if (percentage <= 50) {
                sliderRef.current.slickNext();
            } else {
                sliderRef.current.slickPrev();
            }
        } else {
            if (percentage <= 50) {
                sliderRef.current.slickPrev();
            } else {
                sliderRef.current.slickNext();
            }
        }
    }, [isRTL]);

    return (
        <section>
            {/* Desktop Version - visible from 769px onwards */}
            <div
                ref={sliderContainerRef}
                className={`${styles.heroImageSliderContainer} ${styles.showOnDesktop} ${cursorType === "left" ? styles.cursorLeft : cursorType === "right" ? styles.cursorRight : ""}`}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onClick={handleSliderClick}
            >
                <Slider {...sliderConfig} ref={sliderRef} className={styles.heroImageSlider}>
                    {blocksData?.length > 0 && blocksData?.map((block, index) => (
                        <div key={index} className={styles.slideItem}>
                            <div className={styles.heroImageContainer}>
                                {/* <FDKLink
                                    action={convertUrlToAction(block?.props?.redirect_link?.value || "")}
                                    style={{ display: "block", width: "100%", height: "100%" }}
                                > */}
                                <FyImage
                                    src={getDesktopImage(block)}
                                    sources={getImgSrcSet(block, globalConfig)}
                                    defer={index < 1 ? false : true}
                                    isFixedAspectRatio={false}
                                    alt={`hero-slide-${index}`}
                                    aspectRatio={2.33}
                                    customClass={styles.heroImage}
                                    isImageCover={true}
                                />

                                <div className={styles.overlayItems}>
                                    {block?.props?.subtitle_desktop?.value && (
                                        <p className={styles.subtitleDesktop}>
                                            {block?.props?.subtitle_desktop?.value}
                                        </p>
                                    )}
                                    {block?.props?.subtitle_mobile?.value && (
                                        <p className={styles.subtitleMobile}>
                                            {block?.props?.subtitle_mobile?.value}
                                        </p>
                                    )}
                                    {block?.props?.button_text?.value && (
                                        <FDKLink action={convertUrlToAction(block?.props?.redirect_link?.value || "")}>
                                            <button
                                                type="button"
                                                className={` ${styles.cta_button}`}
                                                disabled={!(block?.props?.redirect_link?.value?.length > 0)}
                                            >
                                                {block?.props?.button_text?.value}
                                            </button>
                                        </FDKLink>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </Slider>
            </div>

            {/* Mobile Version - visible till 768px */}
            <div className={`${styles.heroImageSliderContainerMobile} ${styles.showOnMobile}`}>
                <Slider {...sliderConfig} className={styles.heroImageSliderMobile}>
                    {blocksData?.map((block, index) => (
                        <div key={index} className={styles.slideItem}>
                            <div className={styles.heroImageContainer}>
                                <FDKLink
                                    action={convertUrlToAction(block?.props?.redirect_link?.value || "")}
                                    style={{ display: "block", width: "100%", height: "100%" }}
                                >
                                    <FyImage
                                        src={getMobileImage(block)}
                                        sources={[
                                            { breakpoint: { max: 768 }, url: getMobileImage(block) },
                                        ]}
                                        defer={index < 1 ? false : true}
                                        isFixedAspectRatio={false}
                                        alt={`hero-slide-${index}`}
                                        mobileAspectRatio={0.6}
                                        customClass={styles.heroImage}
                                        isImageCover={true}
                                    />
                                </FDKLink>
                                <div className={styles.overlayItems}>
                                    {block?.props?.subtitle_desktop?.value && (
                                        <p className={styles.subtitleDesktop}>
                                            {block?.props?.subtitle_desktop?.value}
                                        </p>
                                    )}
                                    {block?.props?.subtitle_mobile?.value && (
                                        <p className={styles.subtitleMobile}>
                                            {block?.props?.subtitle_mobile?.value}
                                        </p>
                                    )}
                                    {block?.props?.button_text_mobile?.value && (
                                        <FDKLink action={convertUrlToAction(block?.props?.redirect_link?.value || "")}>
                                            <button
                                                type="button"
                                                className={` ${styles.cta_button}`}
                                                disabled={!(block?.props?.redirect_link?.value?.length > 0)}
                                            >
                                                {block?.props?.button_text_mobile?.value}
                                            </button>
                                        </FDKLink>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </Slider>
            </div>

        </section>
    );
}

export const settings = {
    label: "Hero Image Slider",
    props: [
        // {
        //     type: "range",
        //     id: "autoplay_timing",
        //     min: 0,
        //     max: 10,
        //     step: 1,
        //     unit: "sec",
        //     label: "hero_image_slider_autoplay_timing",
        //     default: 3,
        //     info: "hero_image_slider_autoplay_timing_info",
        // },
    ],
    blocks: [
        {
            name: "hero_image_slider",
            type: "hero_slide",
            props: [
                {
                    id: "image",
                    type: "image_picker",
                    label: "hero_image_desktop_banner",
                    default: "",
                    options: {
                        aspect_ratio: "21:9",
                    },
                },
                {
                    id: "mobile_image",
                    type: "image_picker",
                    label: "hero_image_mobile_tablet_banner",
                    default: "",
                    options: {
                        aspect_ratio: "3:5",
                    },
                },
                {
                    type: "text",
                    id: "subtitle_desktop",
                    default: "",
                    label: "subtitle_desktop",
                },
                {
                    type: "text",
                    id: "subtitle_mobile",
                    default: "",
                    label: "subtitle_mobile",
                },
                {
                    type: "text",
                    id: "button_text",
                    default: "Shop Benetton",
                    label: "button_text",
                },
                {
                    type: "text",
                    id: "button_text_mobile",
                    default: "VIEW COLLECTION",
                    label: "button_text_mobile_text",
                },
                {
                    type: "url",
                    id: "redirect_link",
                    default: "",
                    label: "redirect_link",
                },
            ],
        },
    ],
    preset: {
        blocks: [
            {
                name: "image-slider",
                props: {
                    image: {
                        type: "image_picker",
                        value: "",
                    },
                    mobile_image: {
                        type: "image_picker",
                        value: "",
                    },
                    subtitle_desktop: {
                        type: "text",
                        value: "",
                    },
                    subtitle_mobile: {
                        type: "text",
                        value: "",
                    },
                    button_text: {
                        type: "text",
                        value: "Shop Benetton",
                    },
                    redirect_link: {
                        type: "url",
                        value: "",
                    },
                },
            },
        ],
    },
};

export default Component;

