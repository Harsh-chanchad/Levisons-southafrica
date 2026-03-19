import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import useSortModal from "./useSortModal";
import useFilterModal from "./useFilterModal";
import {
  COLLECTION_DETAILS,
  COLLECTION_WITH_ITEMS,
} from "../../queries/collectionsQuery";
import {
  getProductImgAspectRatio,
  isRunningOnClient,
} from "../../helper/utils";
import useAddToCartModal from "../plp/useAddToCartModal";
import { useWishlist, useAccounts, useThemeConfig } from "../../helper/hooks";
import useInternational from "../../components/header/useInternational";
import {
  useNavigate,
  useGlobalTranslation,
  useGlobalStore,
} from "fdk-core/utils";

const INFINITE_PAGE_SIZE = 12;
// Previous: centered window of 5 pages
// const PAGES_TO_SHOW = 5;
// const PAGE_OFFSET = 2;
// New: 4 pages at a time, current page first
const PAGES_TO_SHOW = 4;

const useCollectionListing = ({ fpi, slug, props }) => {
  const { t } = useGlobalTranslation("translation");
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleWishlist, followedIdList } = useWishlist({ fpi });
  const { isInternational, i18nDetails, defaultCurrency } = useInternational({
    fpi,
  });
  const { globalConfig, listingPrice } = useThemeConfig({
    fpi,
    page: "collection-listing",
  });
  const {
    product_number = true,
    loading_options = "pagination",
    page_size = 12,
    back_top = true,
    in_new_tab = true,
    hide_brand = false,
    grid_desktop = 3,
    grid_tablet = 3,
    grid_mob = 2,
    show_add_to_cart = true,
    card_cta_text = t("resource.common.add_to_cart"),
    desktop_banner,
    mobile_banner,
    button_link,
    img_resize = 300,
    img_resize_mobile = 500,
  } = Object.entries(props).reduce((acc, [key, { value }]) => {
    acc[key] = value;
    return acc;
  }, {});

  const pageSize =
    loading_options === "infinite" ? INFINITE_PAGE_SIZE : page_size;

  const addToCartConfigs = {
    mandatory_pincode: props.mandatory_pincode?.value,
    hide_single_size: props.hide_single_size?.value,
    preselect_size: props.preselect_size?.value,
    show_size_guide: props.show_size_guide?.value,
    tax_label: props.tax_label?.value,
    size_selection_style: props.size_selection_style?.value,
  };

  const {
    headerHeight = 0,
    isCollectionsSsrFetched,
    customCollectionList,
    customCollection,
  } = useGlobalStore(fpi.getters.CUSTOM_VALUE);

  const {
    name: collectionName,
    description: collectionDesc,
    seo,
    _custom_json: customJson,
  } = customCollection || {};

  // Extract banner images from _custom_json (e.g. { "am-bentton": [{ url, target }] })
  const collectionBannerImages = useMemo(() => {
    if (!customJson || typeof customJson !== "object") return [];
    return Object.values(customJson).flat().filter((item) => item?.url);
  }, [customJson]);
  const {
    filters = [],
    sort_on: sortOn,
    page: pageInfo,
    items,
  } = customCollectionList || {};

  const [productList, setProductList] = useState(items || undefined);
  const currentPage = pageInfo?.current ?? 1;
  const [apiLoading, setApiLoading] = useState(!isCollectionsSsrFetched);
  const [isPageLoading, setIsPageLoading] = useState(!isCollectionsSsrFetched);

  const locationDetails = useGlobalStore(fpi?.getters?.LOCATION_DETAILS);
  const {
    user_plp_columns = {
      desktop: Number(props?.grid_desktop?.value) || 3,
      tablet: Number(props?.grid_tablet?.value) || 3,
      mobile: Number(props?.grid_mob?.value) || 2,
    },
  } = useGlobalStore(fpi?.getters?.CUSTOM_VALUE) ?? {};

  const isAlgoliaEnabled = globalConfig?.algolia_enabled || false;

  const [isResetFilterDisable, setIsResetFilterDisable] = useState(false);

  const addToCartModalProps = useAddToCartModal({
    fpi,
    pageConfig: addToCartConfigs,
  });

  const desktopModalProps = useAddToCartModal({
    fpi,
    pageConfig: addToCartConfigs,
  });

  const breadcrumb = useMemo(
    () => [
      { label: t("resource.common.breadcrumb.home"), link: "/" },
      {
        label: t("resource.common.breadcrumb.collections"),
        link: "/collections",
      },
      { label: collectionName },
    ],
    [collectionName]
  );

  const isClient = useMemo(() => isRunningOnClient(), []);

  useEffect(() => {
    fpi.custom.setValue("isCollectionsSsrFetched", false);
  }, []);

  useEffect(() => {
    if (!isCollectionsSsrFetched && isAlgoliaEnabled) {
      fpi
        .executeGQL(COLLECTION_DETAILS, { slug })
        .then((res) => {
          fpi.custom.setValue("customCollection", res?.data?.collection);
        });
    }
  }, [isAlgoliaEnabled]);

  useEffect(() => {
    if (!isCollectionsSsrFetched) {
      const searchParams = isClient
        ? new URLSearchParams(location?.search)
        : null;

      const pageNo = Number(searchParams?.get("page_no"));

      const payload = {
        slug,
        pageType: "number",
        first: pageSize,
        search: appendDelimiter(searchParams?.toString()) || undefined,
        sortOn: searchParams?.get("sort_on") || undefined,
      };

      if (loading_options === "pagination") payload.pageNo = pageNo || 1;
      fetchProducts(payload);

      const resetableFilterKeys =
        Array.from(searchParams?.keys?.() ?? [])?.filter?.(
          (i) => !["q", "sort_on", "page_no"].includes(i)
        ) ?? [];
      setIsResetFilterDisable(!resetableFilterKeys?.length);
    }
  }, [location?.search, locationDetails, slug]);

  const convertQueryParamsForAlgolia = () => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(location?.search);
    const filterParams = [];

    const skipKeys = new Set(["sort_on", "siteTheme", "page_no", "q"]);

    params.forEach((value, key) => {
      if (skipKeys.has(key)) return;

      const decodedValue = decodeURIComponent(value);

      // Check if the key already exists in the filterParams
      const existingParam = filterParams.find((param) =>
        param.startsWith(`${key}:`)
      );

      if (existingParam) {
        // If the key already exists, append the new value using "||"
        const updatedParam = `${existingParam}||${decodedValue}`;
        filterParams[filterParams.indexOf(existingParam)] = updatedParam;
      } else {
        // Otherwise, add the key-value pair
        filterParams.push(`${key}:${decodedValue}`);
      }
    });

    // Join all the filters with ":::"
    return filterParams.join(":::");
  };

  const fetchProducts = (payload, append = false) => {
    setApiLoading(true);

    if (isAlgoliaEnabled) {
      const BASE_URL = `${window.location.origin}/ext/algolia/application/api/v1.0/collections/${slug}/items`;

      const url = new URL(BASE_URL);
      url.searchParams.append(
        "page_id",
        payload?.pageNo === 1 || !payload?.pageNo ? "*" : payload?.pageNo - 1
      );
      url.searchParams.append("page_size", payload?.first);

      const filterQuery = convertQueryParamsForAlgolia();

      if (payload?.sortOn) {
        url.searchParams.append("sort_on", payload?.sortOn);
      }
      if (filterQuery) {
        url.searchParams.append("f", filterQuery);
      }

      fetch(url, {
        headers: {
          "x-location-detail": JSON.stringify({
            country_iso_code: i18nDetails?.countryCode || "ZA",
          }),
          "x-currency-code":
            i18nDetails?.currency?.code || defaultCurrency?.code,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          const productDataNormalization = data.items?.map((item) => ({
            ...item,
            media: item.medias,
          }));

          data.page.current = payload?.pageNo;

          const productList = {
            filters: data?.filters,
            items: productDataNormalization,
            page: data?.page,
            sort_on: data?.sort_on,
          };
          setApiLoading(false);
          fpi.custom.setValue("customCollectionList", productList);
          if (append) {
            setProductList((prevState) => {
              return prevState.concat(productList?.items || []);
            });
          } else {
            setProductList(productList?.items || []);
          }
        })
        .finally(() => {
          setIsPageLoading(false);
          setApiLoading(false);
        });
    } else {
      fpi
        .executeGQL(COLLECTION_WITH_ITEMS, payload)
        .then((res) => {
          if (res.errors) {
            // Decide: treat error as “not found” or “error state”
            fpi.custom.setValue("customCollection", null);
            fpi.custom.setValue("customCollectionList", {
              items: [],
              filters: [],
              page: { item_total: 0 },
            });
            throw res.errors[0];
          }
          fpi.custom.setValue(
            "customCollectionList",
            res?.data?.collectionItems
          );
          fpi.custom.setValue("customCollection", res?.data?.collection);
          if (append) {
            setProductList((prevState) => {
              return prevState.concat(res?.data?.collectionItems?.items || []);
            });
          } else {
            setProductList(res?.data?.collectionItems?.items || []);
          }
          setApiLoading(false);
        })
        .finally(() => {
          setIsPageLoading(false);
          setApiLoading(false);
        });
    }
  };

  const handleLoadMoreProducts = () => {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;
    const payload = {
      slug,
      pageNo: currentPage + 1,
      pageType: "number",
      first: pageSize,
      search: appendDelimiter(searchParams?.toString()) || undefined,
      sortOn: searchParams?.get("sort_on") || undefined,
    };
    fetchProducts(payload, true);
  };

  function appendDelimiter(queryString) {
    const searchParams = isClient ? new URLSearchParams(queryString) : null;
    const params = Array.from(searchParams?.entries() || []);

    const result = params.reduce((acc, [key, value]) => {
      if (key !== "page_no" && key !== "sort_on") {
        acc.push(`${key}:${value}`);
      }
      return acc;
    }, []);
    // Append ::: to each parameter except the last one
    return result.join(":::");
  }

  const handleFilterUpdate = async ({ filter, item, clearAll = false }) => {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;
    const {
      key: { name, kind },
    } = filter;
    const { value, is_selected } = item;

    if (kind === "range") {
      if (value) searchParams?.set(name, value);
      else searchParams?.delete(name);
    } else if (clearAll) {
      // Delete all values for this filter key
      searchParams?.delete(name);
    } else if (!searchParams?.has(name, value) && !is_selected) {
      searchParams?.append(name, value);
    } else {
      searchParams?.delete(name, value);
    }
    searchParams?.delete("page_no");
    navigate?.(
      location?.pathname +
      (searchParams?.toString() ? `?${searchParams.toString()}` : "")
    );
  };

  const handleSortUpdate = (value) => {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;
    if (value) {
      searchParams?.set("sort_on", value);
    } else {
      searchParams?.delete("sort_on");
    }
    searchParams?.delete("page_no");
    navigate?.(
      location?.pathname +
      (searchParams?.toString() ? `?${searchParams.toString()}` : "")
    );
  };

  function resetFilters() {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;
    filters.forEach((filter) => {
      searchParams?.delete(filter.key.name);
    });
    searchParams?.delete("page_no");
    navigate?.(
      location?.pathname +
      (searchParams?.toString() ? `?${searchParams.toString()}` : "")
    );
  }

  const getPageUrl = (pageNo) => {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;
    searchParams?.set("page_no", pageNo);
    return `${location?.pathname}?${searchParams?.toString()}`;
  };

  // Previous: centered window (current in middle, 2 before + 2 after)
  // const getStartPage = ({ current, totalPageCount }) => {
  //   const index = Math.max(current - PAGE_OFFSET, 1);
  //   const lastIndex = Math.max(totalPageCount - PAGES_TO_SHOW + 1, 1);
  //   if (index <= 1) {
  //     return 1;
  //   } else if (index > lastIndex) {
  //     return lastIndex;
  //   } else {
  //     return index;
  //   }
  // };

  const paginationProps = useMemo(() => {
    if (!pageInfo) {
      return;
    }
    const {
      current,
      has_next: hasNext,
      has_previous: hasPrevious,
      item_total,
    } = pageInfo || {};
    const totalPageCount = Math.ceil(item_total / pageSize);
    const currentPage = current || 1;

    // New: 4 pages at a time, current page first in window
    const startingPage = currentPage;
    const displayPageCount = Math.min(
      PAGES_TO_SHOW,
      totalPageCount - currentPage + 1
    );

    const pages = [];
    for (let i = 0; i < displayPageCount; i++) {
      pages.push({
        link: getPageUrl(startingPage + i),
        index: startingPage + i,
      });
    }

    return {
      current: currentPage,
      hasNext,
      hasPrevious,
      prevPageLink: hasPrevious ? getPageUrl(currentPage - 1) : "",
      nextPageLink: hasNext ? getPageUrl(currentPage + 1) : "",
      pages,
    };
  }, [pageInfo]);

  const handleColumnCountUpdate = ({ screen, count }) => {
    fpi.custom.setValue("user_plp_columns", {
      ...user_plp_columns,
      [screen]: count,
    });
  };

  const filterList = useMemo(() => {
    const searchParams = isClient
      ? new URLSearchParams(location?.search)
      : null;

    return (filters ?? []).map((filter) => {
      const isNameInQuery =
        searchParams?.has(filter?.key?.name) ||
        filter?.values?.some(({ is_selected }) => is_selected);
      return { ...filter, isOpen: isNameInQuery };
    });
  }, [filters, location?.search]);

  const isFilterOpen = filterList.some((filter) => filter.isOpen);

  if (!isFilterOpen && filterList.length > 0) {
    filterList[0].isOpen = true;
  }

  const currentSearchParams = useMemo(
    () => (isClient ? new URLSearchParams(location?.search) : null),
    [isClient, location?.search]
  );

  const hasSearchQuery = currentSearchParams?.has("q") || false;

  const hasAppliedFilters = useMemo(() => {
    if (!isClient) return false;
    const skipKeys = new Set(["q", "sort_on", "page_no", "siteTheme"]);
    return Array.from(currentSearchParams?.keys() || []).some(
      (key) => !skipKeys.has(key),
    );
  }, [currentSearchParams]);

  const isEmptyResult =
    !isPageLoading && !apiLoading && (productList || []).length === 0;

  const isSearchNotFound = isEmptyResult && hasSearchQuery;
  const isCollectionNotFound =
    !isPageLoading &&
    !apiLoading &&
    !customCollection.slug &&
    !hasSearchQuery &&
    !hasAppliedFilters;
  const isCollectionEmptyView =
    isEmptyResult &&
    !!customCollection &&
    (!productList || productList.length === 0) &&
    !hasSearchQuery &&
    !hasAppliedFilters;
  const { openSortModal, ...sortModalProps } = useSortModal({
    sortOn,
    handleSortUpdate,
  });
  const { openFilterModal, ...filterModalProps } = useFilterModal({
    filters: filterList,
    resetFilters,
    handleFilterUpdate,
  });
  const { isLoggedIn, openLogin } = useAccounts({ fpi });

  const handleWishlistToggle = (data) => {
    if (!isLoggedIn) {
      openLogin({ redirect: true });
      return;
    }
    toggleWishlist(data);
  };

  const selectedFilters = useMemo(() => {
    const searchParams = isRunningOnClient()
      ? new URLSearchParams(location?.search)
      : null;

    return filterList?.reduce((acc, curr) => {
      const selectedValues = curr?.values?.filter(
        (filter) =>
          searchParams?.getAll(curr?.key?.name).includes(filter?.value) ||
          filter?.is_selected
      );

      if (selectedValues.length > 0) {
        return [...acc, { key: curr?.key, values: selectedValues }];
      }

      return acc;
    }, []);
  }, [filterList]);

  const imgSrcSet = useMemo(() => {
    if (globalConfig?.img_hd) {
      return [];
    }
    return [
      { breakpoint: { min: 481 }, width: img_resize },
      { breakpoint: { max: 480 }, width: img_resize_mobile },
    ];
  }, [globalConfig?.img_hd, img_resize, img_resize_mobile]);

  return {
    seo,
    isProductCountDisplayed: product_number,
    isScrollTop: back_top,
    isBrand: !hide_brand,
    isSaleBadge: globalConfig?.show_sale_badge,
    isPrice: globalConfig?.show_price,
    imgSrcSet,
    isResetFilterDisable,
    isProductOpenInNewTab: in_new_tab,
    breadcrumb,
    title: collectionName,
    description: collectionDesc || "",
    productCount: pageInfo?.item_total,
    columnCount: user_plp_columns,
    filterList,
    selectedFilters,
    sortList: sortOn,
    productList: productList || items || [],
    isProductLoading: apiLoading,
    banner: {
      desktopBanner: desktop_banner,
      mobileBanner: mobile_banner,
      redirectLink: button_link,
      collectionBannerImages,
    },
    isPageLoading,
    loadingOption: loading_options,
    listingPrice,
    paginationProps,
    sortModalProps,
    filterModalProps,
    followedIdList,
    isImageFill: globalConfig?.img_fill,
    imageBackgroundColor: globalConfig?.img_container_bg,
    showImageOnHover: globalConfig?.show_image_on_hover,
    imagePlaceholder: "",
    showAddToCart:
      !isInternational && show_add_to_cart && !globalConfig?.disable_cart,
    actionButtonText: card_cta_text
      ? card_cta_text
      : t("resource.common.add_to_cart"),
    addToCartModalProps,
    desktopModalProps,
    stickyFilterTopOffset: headerHeight + 30,
    globalConfig,
    aspectRatio: getProductImgAspectRatio(globalConfig),
    onResetFiltersClick: resetFilters,
    onColumnCountUpdate: handleColumnCountUpdate,
    onSortUpdate: handleSortUpdate,
    onFilterUpdate: handleFilterUpdate,
    onFilterModalBtnClick: openFilterModal,
    onSortModalBtnClick: openSortModal,
    onWishlistClick: handleWishlistToggle,
    onViewMoreClick: handleLoadMoreProducts,
    onLoadMoreProducts: handleLoadMoreProducts,
    showColorVariants: globalConfig?.show_color_variants,
    isWishlistIcon: true,
    isSearchNotFound,
    isCollectionNotFound,
    isCollectionEmptyView,
    hasAppliedFilters,
  };
};

export default useCollectionListing;