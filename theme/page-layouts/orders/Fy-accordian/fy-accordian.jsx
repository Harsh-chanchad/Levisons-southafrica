import React, { useState } from "react";
import styles from "./fy-accordian.less";
import ArrowIcon from "../../../assets/images/accordion-arrow.svg";

function FyAccordion({
  isOpen: initialIsOpen,
  children,
  className,
  customClass,
  buttonClassName,
  setIsAccordionOpen,
}) {
  const [isOpenState, setIsOpenState] = useState(initialIsOpen);

  const toggleAccordion = () => {
    setIsOpenState(!isOpenState);
    if (setIsAccordionOpen) {
      setIsAccordionOpen((prev) => !prev);
    }
  };

  return (
    <div
      className={`${styles.accordion} ${isOpenState ? styles.accordionOpen : ""} ${className || ""}`}
      data-accordion-open={isOpenState}
      data-custom-class={customClass}
    >
      <button
        type="button"
        className={`${styles.flexAlignCenter} ${styles.justifyBetween} ${styles.accordionHead} ${isOpenState ? styles.accordionHeadOpen : ""} ${buttonClassName || ""}`}
        onClick={toggleAccordion}
      >
        <div>{children[0]}</div>
        <div
          className={`${styles.accordion__icon} ${isOpenState ? styles.accordion__iconOpen : ""}`}
        >
          <ArrowIcon />
        </div>
      </button>
      <div
        className={`${styles.accordion__content} ${isOpenState ? styles.accordion__contentOpen : styles.accordion__contentClosed}`}
      >
        <div className={styles.accordion__contentInner}>{children[1]}</div>
      </div>
    </div>
  );
}

export default FyAccordion;
