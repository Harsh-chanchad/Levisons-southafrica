import React, { useState } from "react";
import FilterList from "../filter-list/filter-list";
import styles from "./filter-item.less";
import ArrowDownIcon from "../../../../assets/images/arrow-down.svg";

const FilterItem = ({ filter, isMobileView, onFilterUpdate = () => { } }) => {
  const [isActive, setIsActive] = useState(filter?.isOpen);

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  return (
    <div className={styles.filter} >
      {filter.values.length > 0 && (
        // when it is not collapsed add margin
        <div
          className={`${styles["filter__title"]} justify-start items-center gap-[10px] ${styles.flexAlignCenter} ${isActive ? "mb-[15px]" : ""}`}
          onClick={toggleActive}
        >
          <ArrowDownIcon className={`${styles.arrowIcon} ${isActive ? "rotate-180" : ""}`} />
          <p className={`${styles.name} text-[14px] leading-[20px] tracking-[0%] text-[#222222] font-normal`}>{filter.key.display}</p>
        </div>
      )}
      <div
        className={`${styles["filter__list"]} ${!isActive ? styles.collapse : ""
          } 
        }`}
      >
        <FilterList
          filter={filter}
          isMobileView={isMobileView}
          onFilterUpdate={onFilterUpdate}
        />
      </div>
    </div>
  );
};

export default FilterItem;
