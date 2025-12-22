import React from "react";
import styles from "./filter-tags.less";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import { useGlobalTranslation } from "fdk-core/utils";
import CrossBoldIcon from "../../../../assets/images/cross-bold.svg";

const FilterTags = ({
  selectedFilters,
  onFilterUpdate = () => { },
  onResetFiltersClick = () => { },
}) => {
  const { t } = useGlobalTranslation("translation");

  // Flatten all filter items with their filter names
  const allFilterItems = React.useMemo(() => {
    if (!selectedFilters || selectedFilters.length === 0) return [];

    return selectedFilters.reduce((acc, filter) => {
      if (filter?.values && filter.values.length > 0) {
        const items = filter.values.map((value) => ({
          filterName: filter?.key?.display || filter?.name || "",
          filterValue: value?.display || value,
          filter: filter,
          item: value,
        }));
        return [...acc, ...items];
      }
      return acc;
    }, []);
  }, [selectedFilters]);

  if (allFilterItems.length === 0) {
    return null;
  }

  return (
    <div className={styles.filterTagsContainer}>
      {/* Refine By Header */}
      <div className={styles.refineByHeader}>
        <span className={styles.refineByTitle}>Refine By</span>
        <span
          className={styles.clearAllLink}
          onClick={onResetFiltersClick}
        >
          Clear All
        </span>
      </div>

      {/* Filter Tags */}
      <div className={styles.filterTags}>
        {allFilterItems.map((filterItem, index) => (
          <div
            key={`${filterItem.filterName}-${filterItem.filterValue}-${index}`}
            className={styles.filterTagItem}
          >
            <div className={styles.tagTitle}>
              <span className={styles.tagTitleText}>{filterItem.filterName}: {" "}</span>
              <span className={styles.tagValueText}>{filterItem.filterValue}</span>
            </div>
            <span
              className={styles.removeTag}
              onClick={() => onFilterUpdate({ filter: filterItem.filter, item: filterItem.item })}
            >
              <CrossBoldIcon />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterTags;
