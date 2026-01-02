import React, { useState, useEffect } from "react";
import styles from "./fy-accordion.less";
import MinusIcon from "../../../assets/images/minus.svg";
import AddIcon from "../../../assets/images/add.svg";
import SvgWrapper from "../svgWrapper/SvgWrapper";

function FyAccordion({ isOpen: controlledIsOpen, onToggle, children, customClassName = "", enableTransitions = false, useArrowIcon = false }) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  
  // Use controlled state if onToggle is provided, otherwise use internal state
  const isControlled = onToggle !== undefined;
  const isOpenState = isControlled ? controlledIsOpen : internalIsOpen;

  const toggleAccordion = () => {
    if (isControlled) {
      onToggle();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  return (
    <div className={`${customClassName ? `${customClassName} ` : `${styles.accordion}`} ${enableTransitions ? styles.accordionWithTransitions : ""}`}>
      <button
        type="button"
        className={`${styles.flexAlignCenter} ${styles.justifyBetween} ${styles.accordionHead}`}
        onClick={toggleAccordion}
      >
        <div>{children[0]}</div>
        <div className={`${styles.accordion__icon} ${isOpenState ? styles.accordion__iconOpen : ""}`}>
          {useArrowIcon ? (
            <SvgWrapper svgSrc="arrowDropdownBlack" />
          ) : (
            isOpenState ? <MinusIcon /> : <AddIcon />
          )}
        </div>
      </button>
      <div
        className={`${styles.accordion__content} ${isOpenState ? styles.accordion__contentOpen : ""}`}
      >
        <div className={styles.accordion__contentInner}>
          {children[1]}
        </div>
      </div>
    </div>
  );
}

export default FyAccordion;
