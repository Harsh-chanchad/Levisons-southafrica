import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  isRunningOnClient,
  debounce,
  getProductImgAspectRatio,
} from "../../helper/utils";
import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
import "@gofynd/theme-template/components/core/fy-image/fy-image.css";
import SearchIcon from "../../assets/images/single-row-search.svg";
import CloseIcon from "../../assets/images/close.svg";
import InputSearchIcon from "../../assets/images/search.svg";
import styles from "./styles/search.less";
import { SEARCH_PRODUCT, AUTOCOMPLETE } from "../../queries/headerQuery";
import OutsideClickHandler from "react-outside-click-handler";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation, useNavigate } from "fdk-core/utils";
import SideBarCollection from "./SideBarCollction/SideBarcollection";
import ProductRenderingSection from "./ProductRenderingSection/ProductRenderingSection";
import Shimmer from "../shimmer/shimmer";

function Skeleton() {
  return (
    <div className="w-full p-6">
      <div className="flex gap-6">
        {/* Left (Collections) skeleton */}
        <div className="w-[28%] min-w-[220px] bg-[#f8f8f8] border-r border-gray-200 px-6 py-5">
          <Shimmer height="16px" width="96px" className="mb-4" />
          <div className="flex flex-col gap-3">
            <Shimmer height="12px" width="75%" />
            <Shimmer height="12px" width="66%" />
            <Shimmer height="12px" width="50%" />
            <Shimmer height="12px" width="60%" />
          </div>
        </div>

        {/* Right (Products) skeleton */}
        <div className="flex-1 pt-5">
          <Shimmer height="16px" width="112px" className="mb-4" />
          <div className="grid grid-cols-2 gap-x-10 gap-y-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex gap-3">
                <Shimmer height="80px" width="80px" className="rounded" />
                <div className="flex-1 flex flex-col gap-2">
                  <Shimmer height="12px" width="92%" />
                  <Shimmer height="12px" width="66%" />
                  <Shimmer height="12px" width="96px" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-center">
            <Shimmer height="16px" width="160px" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Search({
  screen,
  globalConfig,
  fpi,
  customSearchClass = "",
  customSearchWrapperClass = "",
  showCloseButton = true,
  alwaysOnSearch = false,
}) {
  const { t } = useGlobalTranslation("translation");
  const [searchData, setSearchData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [showSearch, setShowSearch] = useState(alwaysOnSearch);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [hasInputValue, setHasInputValue] = useState(false); // Track if input has text immediately
  const [collectionsData, setCollectionsData] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const isDoubleRowHeader = globalConfig?.header_layout === "double";
  const isAlgoliaEnabled = globalConfig?.algolia_enabled;

  useEffect(() => {
    if (showSearch) {
      document.body.classList.add("noscroll");
    } else {
      document.body.classList.remove("noscroll");
    }
    // Cleanup function to remove the class if the component unmounts while search is open
    return () => {
      document.body.classList.remove("noscroll");
    };
  }, [showSearch]);

  // Load recent searches from localStorage
  useEffect(() => {
    if (isRunningOnClient()) {
      const stored = localStorage.getItem("recentSearches");
      if (stored) {
        try {
          setRecentSearches(JSON.parse(stored));
        } catch (e) {
          console.error("Error parsing recent searches", e);
        }
      }
    }
  }, []);

  // Save search to recent searches
  const saveRecentSearch = useCallback((searchTerm) => {
    if (!searchTerm || searchTerm.trim().length === 0) return;
    setRecentSearches(prev => {
      const updated = [searchTerm, ...prev.filter(s => s !== searchTerm)].slice(0, 3);
      if (isRunningOnClient()) {
        localStorage.setItem("recentSearches", JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const openSearch = () => {
    const willOpen = !showSearch;
    setShowSearch(willOpen);

    if (willOpen) {
      setTimeout(() => {
        if (isRunningOnClient()) {
          inputRef.current?.focus();
          inputRef.current?.setSelectionRange?.(
            searchText.length,
            searchText.length
          );
          // Show recent searches if no text when opening
          if (!searchText || searchText.length === 0) {
            setShowRecentSearches(true);
            setHasInputValue(false);
          }
        }
      }, 100);
    } else {
      setShowRecentSearches(false);
    }
  };

  const closeSearch = () => {
    setShowSearch(false);
    setSearchText("");
    setIsSearchFocused(false);
    setHasInputValue(false);
    setShowRecentSearches(false);
    if (inputRef?.current) inputRef.current.value = "";
  };

  const handleOutsideClick = () => {
    if (showSearch) {
      closeSearch();
    }
  };

  const getEnterSearchData = (searchText) => {
    setShowSearchSuggestions(false);

    if (isAlgoliaEnabled) {
      const BASE_URL = `${window.location.origin}/ext/algolia/application/api/v1.0/products`;
      const url = new URL(BASE_URL);
      url.searchParams.append("page_size", "4");
      url.searchParams.append("q", searchText);

      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          const productDataNormalization = data.items?.map((item) => ({
            ...item,
            media: item.medias,
          }));
          if (productDataNormalization.length) {
            setSearchData(productDataNormalization);
            setTotalCount(data.page?.item_total || 0);
          } else {
            setSearchData([]);
            setTotalCount(0);
          }
        })
        .finally(() => {
          setShowSearchSuggestions(searchText?.length > 2);
        });
    } else {
      const payload = {
        pageNo: 1,
        search: searchText,
        filterQuery: "",
        enableFilter: false,
        sortOn: "",
        first: 8,
        after: "",
        pageType: "number",
      };
      fpi
        .executeGQL(SEARCH_PRODUCT, payload, { skipStoreUpdate: true })
        .then((res) => {
          setSearchData(res?.data?.products?.items);
          setTotalCount(res?.data?.products?.page?.item_total || 0);
        })
        .finally(() => {
          setShowSearchSuggestions(searchText?.length > 2);
        });
    }
    fpi
      .executeGQL(AUTOCOMPLETE, { query: searchText })
      .then((res) => {
        const { items } = res?.data?.searchProduct || {};
        const filteredCollections = items
          ?.filter((item) => 
          //   item.type === "brand" 
          // || 
          // item.type === "category"
          //  ||
            item.type === "collection"
          )
          ?.map((item) => ({
            ...item,
            action: item.action,
          }));
        setCollectionsData(filteredCollections || []);
      })
      .finally(() => { });
  };

  
  const groupedCollections = collectionsData.reduce((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const setEnterSearchData = useCallback(
    debounce((e) => {
      if (!showSearch) {
        setShowSearch(true);
      }
      setSearchText(e.target.value);
      getEnterSearchData(e.target.value);
    }, 400),
    []
  );

  const handleInputChange = (e) => {
    const value = e.target.value;
    // Immediately update hasInputValue for label animation (no delay)
    setHasInputValue(value.length > 0);
    // Show/hide recent searches based on input value
    if (value.length > 0) {
      setShowRecentSearches(false);
    } else {
      setShowRecentSearches(true);
    }
    // Call debounced search function
    setEnterSearchData(e);
  };
  const clearSearchInput = () => {
    setSearchText("");
    setHasInputValue(false);
    setSearchData([]);
    setCollectionsData([]);
    setTotalCount(0);
    setShowSearchSuggestions(false);
    setShowRecentSearches(true); // Show recent searches when input is cleared
    if (inputRef?.current) inputRef.current.value = "";
  };

  const redirectToProduct = (link = "/") => {
    if (link) {
      saveRecentSearch(searchText);
      navigate(link);
    }
    closeSearch();
    setSearchText("");
    setHasInputValue(false);
    if (inputRef?.current) inputRef.current.value = "";
  };

  const handleRecentSearchClick = (searchTerm) => {
    setSearchText(searchTerm);
    setHasInputValue(true);
    setShowRecentSearches(false);
    if (inputRef?.current) inputRef.current.value = searchTerm;
    redirectToProduct(`/products/?q=${searchTerm}`);
  };

  const getProductSearchSuggestions = (results) => results?.slice(0, 6);
  const checkInput = () => {
    // Check the actual input value, not the debounced searchText state
    if (inputRef.current?.value) {
      return;
    }
    setIsSearchFocused(false);
    setHasInputValue(false);
  };

  const getDisplayData = (product) => {
    let displayName;

    if (screen === "mobile" && product.name.length > 40) {
      displayName = `${product.name.substring(0, 40)}...`;
    } else if (product.name.length > 95) {
      displayName = `${product.name.substring(0, 95)}...`;
    } else {
      displayName = product.name;
    }

    // Use displayName in your JSX
    return <div>{displayName}</div>;
  };

  const getImage = (product) => {
    if (Array.isArray(product?.media)) {
      return product.media?.find((item) => item.type === "image") || "";
    }
    return "";
  };

  return (
    <div
      className={
        isDoubleRowHeader
          ? styles["double-row-search"]
          : styles["single-row-search"]
      }
    >
      <button
        // className={styles.searchIcon}
        onClick={openSearch}
        aria-label="search"
        type="button"
        style={{
          display: alwaysOnSearch ? "none" : "block",
        }}
      >
        <SearchIcon className={`${styles.searchIcon} ${styles.headerIcon}`} />
      </button>
      <OutsideClickHandler onOutsideClick={handleOutsideClick}>
        <motion.div
          className={`${styles.search} ${customSearchClass}`}
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{
            scaleY: showSearch ? 1 : 0,
            opacity: showSearch ? 1 : 0,
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          style={{
            transformOrigin: "top",
          }}
        >
          <div
            className={`${styles.search__wrapper} ${customSearchWrapperClass}`}
          >
            <div className={styles.search__input}>
              <input
                ref={inputRef}
                className={`${styles["search__input--text"]} ${isSearchFocused ? styles["search__input--removeSpace"] : ""}`.trim()}
                type="text"
                id="searchInput"
                autoComplete="off"
                defaultValue={searchText}
                // placeholder={
                //   isDoubleRowHeader ? t("resource.facets.search") : ""
                // }
                placeholder="Search"
                onChange={handleInputChange}
                onKeyUp={(e) =>
                  e.key === "Enter" &&
                  e.target?.value &&
                  redirectToProduct(`/products/?q=${e.target?.value}`)
                }
                onFocus={() => {
                  setIsSearchFocused(true);
                  // Show recent searches when focused and no text
                  const currentValue = inputRef.current?.value || searchText;
                  if (!currentValue || currentValue.length === 0) {
                    setShowRecentSearches(true);
                  }
                }}
                onBlur={() => {
                  // Delay hiding recent searches to allow click
                  setTimeout(() => {
                    checkInput();
                  }, 200);
                }}
                aria-labelledby="search-input-label"
                aria-label="search-input-label"
              />
              {/* {!isSearchFocused && (
                <InputSearchIcon
                  className={styles["search__input--search-icon"]}
                  onClick={() => getEnterSearchData(searchText)}
                />
              )} */}
              {/* eslint-disable jsx-a11y/label-has-associated-control */}
              {/* <label
                htmlFor="searchInput"
                id="search-input-label"
                className={`${styles["search__input--label"]} b1 ${styles.fontBody
                  } ${isSearchFocused || hasInputValue ? styles.active : ""}`}
                style={{ display: !isDoubleRowHeader ? "block" : "none" }}
              >
                {t("resource.facets.search")}
              </label> */}
            </div>

            <div className="flex flex-row gap-2">
              {
                searchText?.length > 0 && (
              <span className="text-[14px] font-normal leading-[18px] text-[#000000] cursor-pointer" onClick={clearSearchInput}>
                Clear
              </span>
              )}

            {showCloseButton && (
              <CloseIcon
                className={styles["search--closeIcon"]}
                onClick={closeSearch}
              />
            )}
            </div>

            {/* Recent Searches - Show when input is empty */}
            {showSearch && recentSearches.length > 0 && !hasInputValue && (!searchText || searchText.length === 0) && (
              <div
                className={`flex justify-center items-center ${styles.search__suggestions}`}
                style={{ display: "block" }}
              >
                <div className={`${styles["search__suggestions--products"]} flex flex-col`}>
                  <div className="w-full px-[16px] py-[14px]">
                    <div className="font-poppins font-semibold text-[14.5px] leading-[19.33px] text-[#595959] py-[6px] px-[8px]">
                      Recent searches
                    </div>
                    <div className="flex flex-col">
                      {recentSearches.map((searchTerm, index) => (
                        <button
                          key={index}
                          onClick={() => handleRecentSearchClick(searchTerm)}
                          onMouseDown={(e) => e.preventDefault()} // Prevent blur before click
                          className="text-left px-2 py-1.5 hover:bg-[#E8e9eb] rounded text-[14.5px] font-normal leading-[20.71px] text-[#222222] font-poppins cursor-pointer"
                        >
                          {searchTerm}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search Results - Show when user has typed */}
            {showSearch && (hasInputValue || searchText?.length > 0) && (
            <div
              className={`flex justify-center items-center ${styles.search__suggestions}`}
              style={{ display: searchText?.length > 2 ? "block" : "none" }}
            >
              <div className={`${styles["search__suggestions--products"]} flex flex-row justify-between items-stretch`}>
                {showSearchSuggestions ? (
                  <>
                    <SideBarCollection
                      groupedCollections={groupedCollections}
                      redirectToProduct={redirectToProduct}
                    />
                    <ProductRenderingSection
                      searchData={searchData}
                      totalCount={totalCount}
                      searchText={searchText}
                      collectionsData={collectionsData}
                      redirectToProduct={redirectToProduct}
                      getProductSearchSuggestions={getProductSearchSuggestions}
                      getImage={getImage}
                      getDisplayData={getDisplayData}
                      globalConfig={globalConfig}
                      screen={screen}
                      fpi={fpi}
                    />
                  </>
                ) : (
                 <Skeleton />
                )}
              </div>
            </div>
            )}
          </div>
        </motion.div>
      </OutsideClickHandler>
    </div>
  );
}

export default Search;


// <div className={styles["search__suggestions--products"]}>
//   {showSearchSuggestions ? (
//     <>
     
//       {Object.keys(groupedCollections).length > 0 && (
//         <div className={styles.collectionsSection}>
//           {Object.entries(groupedCollections).map(
//             ([type, items]) => (
//               <div key={type} className={styles.collectionGroup}>
//                 <div
//                   className={styles["search__suggestions--title"]}
//                 >
//                   {type}
//                 </div>
//                 <ul>
//                   {items.map((item, index) => (
//                     <li
//                       key={index}
//                       className={
//                         styles["search__suggestions--item"]
//                       }
//                     >
//                       <FDKLink
//                         action={item.action}
//                         className={styles.linkButton}
//                         title={item.display}
//                         onClick={() =>
//                           redirectToProduct(
//                             item.action?.path || "/"
//                           )
//                         }
//                       >
//                         {item.display}
//                       </FDKLink>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             )
//           )}
//         </div>
//       )}

//       {searchData?.length > 0 && (
//         <>
//           <div
//             className={`b1 ${styles["search__suggestions--title"]} fontBody`}
//           >
//             Products
//           </div>
//           <ul>
//             {getProductSearchSuggestions(searchData)?.map(
//               (product, index) => {
//                 const productUrl = `/product/${product.slug}`;
//                 return (
//                   <FDKLink
//                     key={index}
//                     action={product.action}
//                     onClick={() =>
//                       redirectToProduct(
//                         product.action?.path ||
//                         `/product/${product.slug}`
//                       )
//                     }
//                     className={
//                       styles["search__suggestions--item-link"]
//                     }
//                   >
//                     <li
//                       className={`${styles["search__suggestions--item"]} ${styles.flexAlignCenter}`}
//                     >
//                       <div className={styles.productThumb}>
//                         <FyImage
//                           src={getImage(product)?.url}
//                           alt={getImage(product)?.alt}
//                           sources={[{ width: 100 }]}
//                           globalConfig={globalConfig}
//                           aspectRatio={getProductImgAspectRatio(
//                             globalConfig
//                           )}
//                         />
//                       </div>
//                       <div
//                         className={`${styles.productTitle} b1 ${styles.fontBody}`}
//                       >
//                         {getDisplayData(product)}
//                       </div>
//                     </li>
//                   </FDKLink>
//                 );
//               }
//             )}
//           </ul>
//         </>
//       )}
//       {searchData?.length > 0 && totalCount > 4 && (
//         <div className={styles["search__suggestions--button"]}>
//           <FDKLink
//             to={`/products/?q=${searchText}`}
//             onClick={() => redirectToProduct()}
//             className="btnLink fontBody"
//             title={`See all ${totalCount} products`}
//           >
//             <span>SEE ALL {totalCount} PRODUCTS</span>
//           </FDKLink>
//         </div>
//       )}
      
//       {searchData?.length === 0 &&
//         collectionsData?.length === 0 && (
//           <ul>
//             <li
//               className={`${styles.flexAlignCenter} ${styles.noResult} fontBody`}
//             >
//               <ul className={styles.noResultContainer}>
//                 <li className={styles.noResultMessage}>
//                   <div>
//                     Sorry, nothing found for{" "}
//                     <strong>{searchText}</strong>
//                   </div>

//                   <FDKLink
//                     to="/products"
//                     onClick={() => redirectToProduct("/products")}
//                     className={`${styles.noResultLink} btnPrimary `}
//                     title="See all products"
//                   >
//                     SEE ALL PRODUCTS &rarr;
//                   </FDKLink>
//                 </li>
//               </ul>
//             </li>
//           </ul>
//         )}
//     </>
//   ) : (
//     <div
//       className={`${styles["search__suggestions--item"]} ${styles.fontBody}`}
//     >
//       {t("resource.common.loading")}
//     </div>
//   )}
// </div>