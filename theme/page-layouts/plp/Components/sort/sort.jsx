import React, { useState, useMemo, useEffect } from "react";
import OutsideClickHandler from "react-outside-click-handler";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import styles from "./sort.less";
import { useLocation } from "react-router-dom";
import { useGlobalTranslation } from "fdk-core/utils";
import ArrowDownIcon from "../../../../assets/images/arrow-down.svg";

function Sort({ sortList = [], onSortUpdate = () => { } }) {
  const { t } = useGlobalTranslation("translation");
  const [sortOpen, setSortOpen] = useState(false);
  const location = useLocation();

  const selectedSort = useMemo(() => {
    let selectedItem = sortList?.find((x) => x.is_selected);
    if (selectedItem) {
      return selectedItem.name;
    }
    return sortList?.[0]?.name;
  }, [sortList]);

  function updateSortOption(e, sortValue) {
    e.stopPropagation();
    e.preventDefault();
    onSortUpdate(sortValue);
    closeSortOption(e);
  }

  function closeSortOption() {
    setSortOpen(false);
  }

  useEffect(() => {
    closeSortOption();
  }, [location?.search]);

  return (
    <OutsideClickHandler onOutsideClick={closeSortOption}>
      <div className={`${styles.dropdown} relative`}>
        <span className="text-[#222222] text-[14.5px] leading-[20.71px] tracking-[0%] font-poppins font-medium">{t("resource.facets.sort_by")}: </span>
        <div
          className={styles.selectedSortWrapper}
          onClick={() => setSortOpen(!sortOpen)}
        >
          <span className="text-[#222222] text-[14.5px] leading-[20.71px] tracking-[0%] font-poppins font-medium ml-[5px]"> {selectedSort} </span>
          <ArrowDownIcon className={`${styles.arrowIcon} ${sortOpen ? styles.open : ""}`} />
        </div>

        {sortOpen && (
          <ul className={`${styles.dropdownList} right-0`}>
            {sortList?.map((sortType, index) => (
              <li
                key={sortType.value + index}

                onClick={(e) => updateSortOption(e, sortType.value)}
                // hover flow by less css hover rule
                className={`py-[9px] px-[20px] min-w-[238px] cursor-pointer`}
              >
                <span className={`text-[#222222] text-[14px] leading-[21.75px] tracking-[0%] font-poppins font-normal ${sortType.is_selected ? styles.selectedSortItem : ""}`}>{sortType.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </OutsideClickHandler>
  );
}

export default Sort;
