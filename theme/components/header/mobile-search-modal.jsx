import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation, useNavigate, useGlobalStore } from "fdk-core/utils";
import { isRunningOnClient, debounce, getProductImgAspectRatio, currencyFormat, formatLocale } from "../../helper/utils";
import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
import "@gofynd/theme-template/components/core/fy-image/fy-image.css";
import ArrowLeft from "../../assets/images/arrow-left.svg";
import CloseIcon from "../../assets/images/close.svg";
import { SEARCH_PRODUCT, AUTOCOMPLETE } from "../../queries/headerQuery";
import LeftGreyIcon from "../../assets/images/left-grey-arrow.svg";
import styles from "./styles/mobile-search-modal.less";
import RightBlackIcon from "../../assets/images/right-black.svg";

const MobileSearchModal = ({
  isOpen,
  onClose,
  fpi,
  globalConfig,
  screen = "mobile",
  onBackToSidebar,
  lastSearchQuery = "",
  onSearchNavigate
}) => {
  const { t } = useGlobalTranslation("translation");
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const i18nDetails = useGlobalStore(fpi?.getters?.i18N_DETAILS) || {};
  const locale = i18nDetails?.language?.locale || "en";
  const countryCode = i18nDetails?.countryCode || "ZA";

  const [searchText, setSearchText] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [searchData, setSearchData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [collectionsData, setCollectionsData] = useState([]);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const isAlgoliaEnabled = globalConfig?.algolia_enabled;

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("noscroll");
      // Restore last search in input when modal opens (survives unmount)
      if (lastSearchQuery) {
        setInputValue(lastSearchQuery);
        setSearchText(lastSearchQuery);
        if (inputRef?.current) inputRef.current.value = lastSearchQuery;
      }
      // Focus input when modal opens
      setTimeout(() => {
        if (isRunningOnClient() && inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    } else {
      document.body.classList.remove("noscroll");
    }
    return () => {
      document.body.classList.remove("noscroll");
    };
  }, [isOpen, lastSearchQuery]);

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
    const stored = isRunningOnClient() ? localStorage.getItem("recentSearches") : null;
    let prev = [];
    try { prev = stored ? JSON.parse(stored) : []; } catch (e) { prev = []; }
    const updated = [searchTerm, ...prev.filter(s => s !== searchTerm)].slice(0, 3);
    if (isRunningOnClient()) {
      localStorage.setItem("recentSearches", JSON.stringify(updated));
    }
    setRecentSearches(updated);
  }, []);

  const getEnterSearchData = useCallback((searchText) => {
    if (!searchText || searchText.trim().length === 0) {
      setSearchData([]);
      setCollectionsData([]);
      setTotalCount(0);
      setShowSearchSuggestions(false);
      return;
    }

    setShowSearchSuggestions(false);

    if (isAlgoliaEnabled) {
      const BASE_URL = `${window.location.origin}/ext/algolia/application/api/v1.0/products`;
      const url = new URL(BASE_URL);
      url.searchParams.append("page_size", "8");
      url.searchParams.append("q", searchText);

      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          const productDataNormalization = data.items?.map((item) => ({
            ...item,
            media: item.medias,
          }));
          console.log("productDataNormalization", productDataNormalization);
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
          console.log("res", res);
          setSearchData(res?.data?.products?.items || []);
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
          ?.filter((item) => item.type === "collection")
          ?.map((item) => ({
            ...item,
            action: item.action,
          }));
        setCollectionsData(filteredCollections || []);
      })
      .finally(() => { });
  }, [fpi, isAlgoliaEnabled]);

  // When modal opens with lastSearchQuery, fetch and show results (not just loading)
  useEffect(() => {
    if (isOpen && lastSearchQuery?.trim()) {
      getEnterSearchData(lastSearchQuery);
    }
  }, [isOpen, lastSearchQuery, getEnterSearchData]);

  console.log("collectionsData", collectionsData);
  useEffect(() => {
    console.log("seach data", searchData);
  }, [searchData]);

  const setEnterSearchData = useCallback(
    debounce((value) => {
      setSearchText(value);
      getEnterSearchData(value);
    }, 400),
    [getEnterSearchData]
  );

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    setEnterSearchData(value);
  };

  const clearSearchInput = () => {
    setSearchText("");
    setInputValue("");
    setSearchData([]);
    setCollectionsData([]);
    setTotalCount(0);
    setShowSearchSuggestions(false);

    if (onSearchNavigate) {
      onSearchNavigate("");
    }

    if (inputRef?.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
  };

  const handleBack = () => {
    // Callback to handle going back to sidebar (sidebar is already open)
    if (onBackToSidebar) {
      onBackToSidebar();
    }
    setSearchText("");
    setInputValue("");
    setSearchData([]);
    setCollectionsData([]);
    setTotalCount(0);
    setShowSearchSuggestions(false);
    if (inputRef?.current) inputRef.current.value = "";
  };

  const redirectToProduct = (link = "/") => {
    if (link) {
      saveRecentSearch(searchText);
      navigate(link);
    }
    // Persist last search in parent so sidebar + modal show it when reopened
    if (onSearchNavigate) {
      onSearchNavigate(searchText || inputValue);
    }
    // Close the modal without going back to sidebar when navigating
    if (onClose) {
      onClose();
    }
    // Reset results only
    setSearchData([]);
    setCollectionsData([]);
    setTotalCount(0);
    setShowSearchSuggestions(false);
    if (inputRef?.current) inputRef.current.value = "";
  };

  const handleRecentSearchClick = (searchTerm) => {
    setSearchText(searchTerm);
    setInputValue(searchTerm);
    if (inputRef?.current) inputRef.current.value = searchTerm;
    getEnterSearchData(searchTerm);
  };


  const getDisplayData = (product) => {
    let displayName;
    if (product.name.length > 40) {
      displayName = `${product.name.substring(0, 40)}...`;
    } else {
      displayName = product.name;
    }
    return displayName;
  };

  const getImage = (product) => {
    if (Array.isArray(product?.media)) {
      return product.media?.find((item) => item.type === "image") || "";
    }
    return "";
  };

  const getProductPrice = (product, priceType) => {
    if (!product?.price?.[priceType]) return "";
    const priceDetails = product.price[priceType];
    const currencySymbol = priceDetails?.currency_symbol || "";

    if (priceDetails.min !== priceDetails.max) {
      return `${currencyFormat(priceDetails.min, currencySymbol, formatLocale(locale, countryCode, true))} - ${currencyFormat(priceDetails.max, currencySymbol, formatLocale(locale, countryCode, true))}`;
    }
    return currencyFormat(priceDetails.max, currencySymbol, formatLocale(locale, countryCode, true));
  };

  const hasDiscount = (product) => {
    if (!product?.price) return false;
    return product.price.effective?.min !== product.price.marked?.min ||
      product.price.effective?.max !== product.price.marked?.max;
  };

  const handleKeyUp = (e) => {
    if (e.key === "Enter" && inputValue) {
      saveRecentSearch(inputValue);
      redirectToProduct(`/products/?q=${inputValue}`);
    }
  };
  if (!isOpen) return null;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header with back arrow and search input */}
      <div className="flex justify-between items-center gap-[16px] pl-[16px] pr-[20px] py-[10px] border-b border-gray-200">
        <button
          onClick={handleBack}
          className="flex-shrink-0"
          aria-label="Back"
        >
          <LeftGreyIcon />
        </button>

        <div className="flex-1 relative !bg-white rounded-[10px]">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search"
            className={`w-full px-4 py-2.5 !bg-[#f8f8f8] rounded-[50px] text-[16px] leading-[100%] font-poppins font-regular text-[#222222] placeholder-gray-400 focus:outline-none focus:border-gray-400 ${styles.searchInput}`}
            onChange={handleInputChange}
            onKeyUp={handleKeyUp}
            value={inputValue}
          />
          {inputValue?.length > 0 && (
            <button
              onClick={clearSearchInput}
              className="absolute w-[20px] h-[20px] right-[10px] top-[50%] translate-y-[-50%]"
              aria-label="Clear"
            >
              <CloseIcon className=" text-gray-800" />
            </button>
          )}
        </div>


      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto !bg-[#f8f8f8]">
        {!showSearchSuggestions && inputValue.length === 0 ? (
          // Recent Searches View
          <div className="px-2 h-full">
            {recentSearches.length > 0 && (
              <>
                <h2 className="font-poppins font-semibold text-[13px] leading-[17.33px] text-[#595959] !py-[10px] text-center">
                  Recent searches
                </h2>
                <div className="flex flex-col">
                  {recentSearches.map((search, index) => (
                    <div
                      key={index}
                      onClick={() => handleRecentSearchClick(search)}
                      className="block no-underline py-[6px] px-[12px] w-full box-border bg-white"
                      style={{
                        boxShadow: index < recentSearches.length - 1 ? 'inset 0 -1px #e1e3e5' : 'none'
                      }}>
                      <div className="font-poppins font-normal text-[13px] leading-[18.57px] tracking-[0%] text-[#222222] w-full">
                        {search}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : showSearchSuggestions && searchData.length > 0 ? (
          // Search Results View
          <div className="flex flex-col h-full relative">
            <div className="px-2 bg-[#f8f8f8] h-[calc(100%-53px)] overflow-y-auto pb-[10px]">
              <h2 className="font-poppins font-semibold text-[13px] leading-[17.33px] text-[#595959] !py-[10px] text-center">
                Products
              </h2>
              <div className="grid grid-cols-2 bg-[#FFFFFF] rounded-[4px]">
                {searchData.map((product, index) => {
                  const discount = hasDiscount(product);
                  const currentPrice = getProductPrice(product, "effective");
                  const originalPrice = discount
                    ? getProductPrice(product, "marked")
                    : null;

                  return (
                    <FDKLink
                      key={index}
                      action={product.action}
                      onClick={() =>
                        redirectToProduct(
                          product.action?.path || `/product/${product.slug}`
                        )
                      }
                      className="block no-underline py-[10px] px-[12px]"
                    >
                      <div className="bg-white">
                        <div className="relative w-full aspect-square mb-2 bg-gray-100 rounded overflow-hidden">
                          <FyImage
                            src={getImage(product)?.url}
                            alt={getImage(product)?.alt}
                            sources={[{ width: 300 }]}
                            globalConfig={globalConfig}
                            aspectRatio={getProductImgAspectRatio(globalConfig)}
                          />
                        </div>
                        <div className={`line-clamp-2 font-poppins font-normal text-[13px] leading-[18.57px] tracking-[0%] text-[#222222] ${styles.productName}`}>
                          {getDisplayData(product)}
                        </div>
                        {product.brand?.name && (
                          <div className="
                          font-poppins font-normal text-[13px] leading-[17.33px] tracking-[0%] text-[#595959]
                        ">
                            {product.brand.name}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          {currentPrice && (
                            <span className={`font-poppins font-bold text-[13px] leading-[18.57px] tracking-[0%] text-[#222222] ${discount ? styles.discountPrice : ''}
                          `}>
                              {currentPrice}
                            </span>
                          )}
                          {originalPrice && (
                            <span className="font-poppins font-bold text-[13px] leading-[18.57px] tracking-[0%] text-[#595959] line-through">
                              {originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    </FDKLink>
                  );
                })}
              </div>

              {
                collectionsData.length > 0 && (
                  <>
                    <h2 className="font-poppins font-semibold text-[13px] leading-[17.33px] text-[#595959] !py-[10px] text-center">
                      Collections
                    </h2>
                    <div className="flex flex-col items-start bg-[#FFFFFF] rounded-[4px] w-full">
                      {collectionsData.map((collection, index) => (
                        <FDKLink
                          key={index}
                          action={collection.action}
                          onClick={() =>
                            redirectToProduct(
                              collection.action?.path || `/collection/${collection.slug}`
                            )
                          }
                          className="block no-underline py-[6px] px-[12px] w-full box-border"
                          style={{
                            boxShadow: index < collectionsData.length - 1 ? 'inset 0 -1px #e1e3e5' : 'none'
                          }}>
                          <div className="font-poppins font-normal text-[13px] leading-[18.57px] tracking-[0%] text-[#222222] w-full">
                            {collection.display}
                          </div>
                        </FDKLink>
                      ))}
                    </div>
                  </>
                )
              }
            </div>
            {searchData?.length > 0 && (
              <div className="text-center py-[16px] flex justify-center items-center w-full bg-white">
                <FDKLink
                  to={`/products/?q=${inputValue}`}
                  onClick={() => redirectToProduct()}
                  title={`See all ${totalCount} products`}
                  className="flex justify-center items-center gap-[10px]"
                >
                  <span className="levisons-dark-400 ">View all results</span>
                  <RightBlackIcon />
                </FDKLink>
              </div>
            )}
          </div>


        ) : inputValue.length > 0 && !showSearchSuggestions ? (
          // Loading state
          <div className="flex items-center justify-center min-h-0 flex-1 text-gray-500">
            <div className="p-4 text-center">
              {t("resource.common.loading")}
            </div>
          </div>
        ) : inputValue.length > 0 &&
          searchData.length === 0 &&
          showSearchSuggestions ? (
          // No results
          <div className="flex items-center justify-center min-h-0 flex-1">
            <div className="p-4 text-center">
              <div className="mb-4">
                Sorry, nothing found for <strong>{inputValue}</strong>
              </div>
              {/* <FDKLink
                to="/products"
                onClick={() => redirectToProduct("/products")}
                className="inline-block px-4 py-2 bg-gray-900 text-white rounded no-underline"
              >
                SEE ALL PRODUCTS →
              </FDKLink> */}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default MobileSearchModal;

