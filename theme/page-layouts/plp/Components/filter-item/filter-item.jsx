import React, { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import FilterList from "../filter-list/filter-list";
import styles from "./filter-item.less";
import ArrowDownIcon from "../../../../assets/images/arrow-down.svg";
import { isRunningOnClient } from "../../../../helper/utils";

const FilterItem = ({ filter, isMobileView, onFilterUpdate = () => { } }) => {
  const [isActive, setIsActive] = useState(filter?.isOpen);
  const location = useLocation();

  const searchParams = isRunningOnClient()
    ? new URLSearchParams(location?.search)
    : null;

  const isFilterSelected = (filterItem) =>
    searchParams?.getAll(filter.key.name).includes(filterItem?.value) ||
    filterItem?.is_selected;

  const hasSelectedFilters = useMemo(() => {
    if (filter.key.kind === "range") {
      // For range filters, check if the filter is applied in URL params
      // Range filters are applied when the filter key exists in URL params
      return searchParams?.has(filter.key.name) || false;
    }
    return filter.values.some((item) => isFilterSelected(item));
  }, [filter, searchParams, location?.search]);

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  const handleClearFilter = (e) => {
    e.stopPropagation();
    if (filter.key.kind === "range") {
      // For range filters, reset to min/max
      filter.values.forEach((value) => {
        if (value?.selected_min || value?.selected_max) {
          const item = {
            ...value,
            value: "",
          };
          onFilterUpdate({ filter, item });
        }
      });
    } else {
      // For multivalued and singlevalued filters, deselect all selected items
      const selectedValues = searchParams?.getAll(filter.key.name) || [];

      filter.values.forEach((item) => {
        const isSelected = selectedValues.includes(item?.value) || item?.is_selected;

        if (isSelected) {
          onFilterUpdate({
            filter,
            item: item,
          });
        }
      });
    }
  };

  return (
    <div className={styles.filter} >
      {filter.values.length > 0 && (
        // when it is not collapsed add margin
        <div
          className={`${styles["filter__title"]} justify-between items-center gap-[10px] ${styles.flexAlignCenter} ${isActive ? "mb-[15px]" : ""}`}
        >
          <div
            className="flex items-center gap-[10px] cursor-pointer flex-1"
            onClick={toggleActive}
          >
            <ArrowDownIcon className={`${styles.arrowIcon} ${isActive ? "rotate-180" : ""}`} />
            <p className={`${styles.name} text-[14.5px] leading-[20px] tracking-[0%] text-[#222222] font-normal`}>{filter.key.display}</p>
          </div>
          {hasSelectedFilters && (
            <button
              onClick={handleClearFilter}
              className={`${styles.clearButton} text-[14px] leading-[20px] tracking-[0%] text-[#222222] font-normal cursor-pointer hover:opacity-70 transition-opacity`}
              aria-label={`Clear ${filter.key.display} filter`}
            >
              Clear
            </button>
          )}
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
