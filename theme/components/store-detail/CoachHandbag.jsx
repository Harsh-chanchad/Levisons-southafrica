import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles/coachHandbag.less";
import { renderDescription } from "../../helper/utils";
import { FDKLink } from "fdk-core/components";

function CoachHandbag({ globalConfig = {} }) {
    const navigate = useNavigate();

    const headline = globalConfig?.store_detail_coach_headline || "Let us be your Coach Handbag Guide.";
    const description = globalConfig?.store_detail_coach_description || "Can't decide if you're a tote bag, shoulder bag, or crossbody, kind of person? All the inspo you need is in our Handbag Guide. Plus, once you find your match we'll help you care for it, forever.";
    const buttonText = globalConfig?.store_detail_coach_button_text || "read the handbag guide";
    const buttonLink = globalConfig?.store_detail_coach_button_link || "";
    const imageUrl = globalConfig?.store_detail_coach_image || "";
    const imageAlt = "Coach handbag";

    const handleButtonClick = () => {
        if (buttonLink && buttonLink !== "#") {
            if (buttonLink.startsWith("http") || buttonLink.startsWith("//")) {
                window.open(buttonLink, "_blank");
            } else {
                navigate(buttonLink);
            }
        }
    };

    if (!headline && !description && !imageUrl) {
        return null;
    }

    return (
        <section className={styles.coachHandbagSection}>
            <div className={styles.coachHandbagContainer}>
                <div className={`${imageUrl ? styles.coachHandbagGrid : ""}`}>
                    <div className={styles.coachHandbagLeft}>
                        <div className={styles.coachHandbagTextBlock}>
                            <h2 className={styles.coachHandbagHeading}>{headline}</h2>
                            <p className={styles.coachHandbagDescription}>{renderDescription(description, {
                                LinkComponent: FDKLink,
                                useParagraphMargin: true,
                            })}</p>
                        </div>
                        <button
                            className={styles.coachHandbagButton}
                            onClick={handleButtonClick}
                        >
                            {buttonText}
                        </button>
                    </div>

                    {imageUrl && (
                        <div className={styles.coachHandbagRight}>
                            <div className={styles.coachHandbagImageWrapper}>
                                <img
                                    className={styles.coachHandbagImage}
                                    src={imageUrl}
                                    alt={imageAlt}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default CoachHandbag;
