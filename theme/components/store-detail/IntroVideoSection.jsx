import React, { useState } from "react";
import styles from "./styles/introVideo.less";

function IntroVideoSection({ globalConfig = {} }) {
    const [videoError, setVideoError] = useState(false);

    const videoSrc = globalConfig?.store_detail_intro_video || "";
    const mobilePosterSrc = globalConfig?.store_detail_intro_poster_mobile || "";
    const desktopPosterSrc = globalConfig?.store_detail_intro_poster_desktop || "";
    const logoSrc = globalConfig?.store_detail_intro_logo || "";
    const title = globalConfig?.store_detail_intro_title || "";
    const subtitle = globalConfig?.store_detail_intro_subtitle || "";

    if (!videoSrc && !mobilePosterSrc && !desktopPosterSrc && !logoSrc && !title && !subtitle) {
        return null;
    }

    const handleVideoError = () => {
        setVideoError(true);
    };

    const shouldShowPoster = videoError || (!videoSrc || videoSrc === "");
    const hasPosterImage = (mobilePosterSrc && mobilePosterSrc !== "") || (desktopPosterSrc && desktopPosterSrc !== "");

    return (
        <section className={styles.storeIntroSection}>
            <div className={styles.storeIntroVideoWrapper}>
                {!shouldShowPoster && videoSrc && videoSrc !== "" ? (
                    <video
                        className={styles.storeIntroVideo}
                        src={videoSrc}
                        poster={desktopPosterSrc || undefined}
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={handleVideoError}
                    />
                ) : (
                    hasPosterImage ? (
                        <picture>
                            <source
                                media="(min-width: 769px)"
                                srcSet={desktopPosterSrc}
                            />
                            <source
                                media="(max-width: 768px)"
                                srcSet={mobilePosterSrc}
                            />
                            <img
                                className={styles.storeIntroPoster}
                                src={mobilePosterSrc || desktopPosterSrc}
                                alt={title || "Store intro"}
                            />
                        </picture>
                    ) : null
                )}

                {(logoSrc && logoSrc !== "" || title && title !== "" || subtitle && subtitle !== "") && (
                    <div className={styles.storeIntroCard}>
                        {logoSrc && (
                            <div className={styles.storeIntroLogoWrapper}>
                                <img
                                    src={logoSrc}
                                    alt="Brand logo"
                                    className={styles.storeIntroLogo}
                                />
                            </div>
                        )}
                        {title && <h2 className={styles.storeIntroTitle}>{title}</h2>}
                        {subtitle && (
                            <p className={styles.storeIntroSubtitle}>{subtitle}</p>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default IntroVideoSection;

