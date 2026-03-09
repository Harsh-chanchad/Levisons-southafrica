import React from "react";
import styles from "./need-help-section.less";
import SvgWrapper from "../../core/svgWrapper/SvgWrapper";

function NeedHelpSection({isLoggedIn = true}) {
  return (
    <div 
      className={`${styles.needHelpSection} ${!isLoggedIn ? styles.needHelpSectionGuest : ""}`}
    >
      <div className={styles.needHelpHeading}>{"Need some help?"}</div>
      <div className={styles.needHelpCtaList}>
        <div className={styles.needHelpCta}>
          <SvgWrapper svgSrc="phone-small" />
          <span className={styles.needHelpText}>CALL US AT 1-888-262-6224</span>
        </div>
        {/* <div className={styles.needHelpCta}>
          <SvgWrapper svgSrc="contact-us-medium" />
          <span className={styles.needHelpText}>
            LIVE CHAT Monday-Sunday 24/7
          </span>
        </div> */}
        <div className={styles.needHelpCta}>
          <SvgWrapper svgSrc="email-large" />
          <span className={styles.needHelpText}>LEAVE US A MESSAGE</span>
        </div>
        <div className={styles.needHelpCta}>
          <SvgWrapper svgSrc="free-shipping" />
          <span className={styles.needHelpText}>SHIPPING AND RETURNS</span>
        </div>
      </div>
      {/* <div className={styles.needHelpMessage}>
        <div className={styles.needHelpTextCta}>
          <span className={styles.needHelpText}>
            <SvgWrapper svgSrc="phone-small" />
            SEND US A TEXT 1-240-448-4442
          </span>

          <span>
            {"MONDAY-FRIDAY 8AM-10PM EST"}
            <br />
            {"SATURDAY-SUNDAY 11AM-6PM EST"}
          </span>
        </div>
      </div> */}
    </div>
  );
}

export default NeedHelpSection;
