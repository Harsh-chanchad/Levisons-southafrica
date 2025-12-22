/**
 * FilterModal is a React component that renders a modal for applying filters.
 *
 * @param {Object} props - The properties object.
 * @param {boolean} [props.isOpen=true] - Determines if the modal is open.
 * @param {Array} [props.filters=[]] - An array of filter objects to be displayed.
 * @param {boolean} [props.isResetFilterDisable=false] - Flag to disable the reset filter button.
 * @param {Function} [props.onCloseModalClick=() => {}] - Callback function triggered when the modal close button is clicked.
 * @param {Function} [props.onResetBtnClick=() => {}] - Callback function triggered when the reset button is clicked.
 * @param {Function} [props.onApplyBtnClick=() => {}] - Callback function triggered when the apply button is clicked.
 * @param {Function} [props.onFilterUpdate=() => {}] - Callback function triggered when a filter is updated.
 * @param {number} [props.productCount=0] - Total product count to display in the show results button.
 *
 * @returns {JSX.Element} A modal component for filter selection.
 */

import React, { useEffect, useMemo, useState } from "react";
import styles from "./filter-modal.less";
import FilterList from "../../page-layouts/plp/Components/filter-list/filter-list";
import { useLocation } from "react-router-dom";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";
import Modal from "../core/modal/modal";
import RightArrowIcon from "../../assets/images/right-arrow-dark.svg";
import ArrowLeftIcon from "../../assets/images/arrow-left.svg";
// import ArrowLeftIcon from "../../assets/images/"
import CrossBoldIcon from "../../assets/images/cross-bold.svg";
import { isRunningOnClient } from "../../helper/utils";

function FilterModal({
  isOpen = true,
  filters = [],
  isResetFilterDisable = false,
  onCloseModalClick = () => { },
  onResetBtnClick = () => { },
  onApplyBtnClick = () => { },
  onFilterUpdate = () => { },
  productCount = 0,
}) {
  const { t } = useGlobalTranslation("translation");
  const [activeFilterName, setActiveFilterName] = useState("");
  const [selectedFiltersParams, setSelectedFiltersParams] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleFilterItemClick = (name) => {
    setActiveFilterName(name);
  };

  const handleBackClick = () => {
    setActiveFilterName("");
  };

  useEffect(() => {
    if (isOpen && filters.length > 0 && !activeFilterName) {
      // Don't auto-select first filter, show the list instead
      setActiveFilterName("");
    }
  }, [isOpen, filters]);

  useEffect(() => {
    if (isOpen) {
      const searchParams = new URLSearchParams(location?.search);
      setSelectedFiltersParams(searchParams?.toString());
    } else {
      setSelectedFiltersParams("");
      setActiveFilterName("");
    }
  }, [isOpen]);

  const handleModalClose = () => {
    navigate?.({
      pathname: location?.pathname,
      ...(selectedFiltersParams && { search: selectedFiltersParams }),
    });

    onCloseModalClick?.();
  };

  const activeFilter = useMemo(
    () => filters.find((filter) => filter.key.name === activeFilterName),
    [filters, activeFilterName]
  );

  const isShowingFilterDetails = !!activeFilterName;

  const searchParams = isRunningOnClient()
    ? new URLSearchParams(location?.search)
    : null;

  // Check if there are any selected filters (for "Clear All" button)
  const hasAnySelectedFilters = useMemo(() => {
    if (!searchParams) return false;

    // Get all filter keys from URL params (excluding non-filter params)
    const filterKeys = Array.from(searchParams.keys()).filter(
      (key) => !["q", "sort_on", "page_no"].includes(key)
    );

    return filterKeys.length > 0;
  }, [searchParams, location?.search]);

  // Check if current active filter has selected items
  const hasActiveFilterSelected = useMemo(() => {
    if (!activeFilter || !searchParams) return false;

    if (activeFilter.key.kind === "range") {
      return activeFilter.values.some(
        (value) => value?.selected_min || value?.selected_max
      );
    }

    const selectedValues = searchParams.getAll(activeFilter.key.name) || [];
    return (
      selectedValues.length > 0 ||
      activeFilter.values.some((item) => item?.is_selected)
    );
  }, [activeFilter, searchParams, location?.search]);

  const handleClearAllFilters = () => {
    onResetBtnClick();
  };

  const handleClearActiveFilter = () => {
    if (!activeFilter) return;

    if (activeFilter.key.kind === "range") {
      // For range filters, reset to min/max
      activeFilter.values.forEach((value) => {
        if (value?.selected_min || value?.selected_max) {
          const item = {
            ...value,
            value: "",
          };
          onFilterUpdate({ filter: activeFilter, item });
        }
      });
    } else {
      // For multivalued and singlevalued filters, deselect all selected items
      const selectedValues = searchParams?.getAll(activeFilter.key.name) || [];
      console.log("selectedValues", selectedValues);
      activeFilter.values.forEach((item) => {
        const isSelected =
          selectedValues.includes(item?.value) || item?.is_selected;

        console.log("isSelected", isSelected, item);

        if (isSelected) {
          console.log("item", item);
          // To deselect, pass is_selected: true
          onFilterUpdate({
            filter: activeFilter,
            item: item,
          });
        }
      });
    }
  };

  return (
    <>
      {isOpen && <Modal
        isOpen={isOpen}
        modalType="right-modal"
        closeDialog={handleModalClose}
        hideHeader={true}
        titleClassName={styles.titleClassName}
        containerClassName={styles.containerClassName}
        bodyClassName={styles.bodyClassName}
        hideCloseIcon={true}
      >
        <div>
          <div>
            <button
              onClick={handleModalClose}
              className="flex items-center justify-center cursor-pointer bg-[#222222] p-[10px] absolute left-0 transform -translate-x-full "
              aria-label="Close"
            >
              <CrossBoldIcon className="w-5 h-5 text-white" fill="#ffffff" />
            </button>
          </div>
          <div className="flex flex-col h-full">
            {/* close icon needed to close these modal */}
            <button
              onClick={handleModalClose}
              className="flex items-center justify-center cursor-pointer bg-[#222222] p-[10px] absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full"
              aria-label="Close"
            >
              <CrossBoldIcon className="w-5 h-5 text-white" fill="#ffffff" />
            </button>

            <div className={`${styles.headerClassName} bg-[#ffffff] px-4 py-[10px] flex items-center justify-between`}>
              <div className={`flex items-center justify-center gap-2 w-full ${styles.titleClassName}`}>

                {isShowingFilterDetails && (
                  <button
                    onClick={handleBackClick}
                    className="flex items-center justify-center cursor-pointer absolute left-[16px] rotate-180"
                    aria-label="Back"
                  >
                    <RightArrowIcon />
                  </button>
                )}

                <h2 className="text-[#222222] text-sm font-semibold uppercase tracking-normal text-center">
                  {isShowingFilterDetails ? activeFilter?.key?.display?.toUpperCase() || "FILTER" : "REFINE BY"}
                </h2>
              </div>

              {/* Clear button - shows "Clear All" when on main list, "Clear" when inside a filter */}
              {!isShowingFilterDetails && hasAnySelectedFilters && (
                <button
                  onClick={handleClearAllFilters}
                  disabled={isResetFilterDisable}
                  className="text-[#222222] text-sm font-normal cursor-pointer hover:opacity-70 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Clear all filters"
                >
                  Clear All
                </button>
              )}

              {isShowingFilterDetails && hasActiveFilterSelected && (
                <button
                  onClick={handleClearActiveFilter}
                  className="text-[#222222] text-sm font-normal cursor-pointer hover:opacity-70 transition-opacity"
                  aria-label={`Clear ${activeFilter?.key?.display} filter`}
                >
                  Clear
                </button>
              )}


            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto bg-white">
              {!isShowingFilterDetails ? (
                // Filter Categories List
                <ul className={`w-full ${styles.filterList}`}>
                  {filters?.map((item, index) => (
                    <li
                      key={`${index}-${item.key.display}`}
                      className={`${styles.filterItem} cursor-pointer hover:bg-gray-50 transition-colors`}
                      onClick={() => handleFilterItemClick(item.key.name)}
                    >
                      <div className="px-[20px] py-[16px] flex items-center justify-between">
                        <span className="text-[#222222] text-[14px] leading-[20px] tracking-[0%] font-normal">
                          {item.key.display}
                        </span>
                        <RightArrowIcon className="text-[#222222]" />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                // Filter Details
                activeFilter && (
                  <div className="">
                    <FilterList
                      key={activeFilter?.key?.name}
                      isCollapsedView={false}
                      filter={activeFilter}
                      onFilterUpdate={onFilterUpdate}
                    />
                  </div>
                )
              )}
            </div>

            {/* Footer */}
            <div className="bg-white border-t border-[#E5E5E5] fixed bottom-0 w-full">
              <button
                className="w-full bg-[#222222] text-white py-3.5 px-7 text-[14px] leading-[20px] tracking-[0%] font-normal hover:bg-[#333333] transition-colors"
                onClick={() => onApplyBtnClick()}
              >
                Show results{productCount > 0 && ` (${productCount})`}
              </button>
            </div>
          </div>
        </div>

      </Modal >}
    </>
  );
}

export default FilterModal;
