import React, { useEffect, useState, useMemo, useRef } from "react";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import { useLocation } from "react-router-dom";
import {
  FETCH_FOLLOWED_PRODUCTS,
  FOLLOWED_PRODUCTS_IDS,
} from "../../queries/wishlistQuery";
import { PLP_PRODUCTS } from "../../queries/plpQuery";
import {
  useThemeConfig,
  useWishlist,
  useAccounts,
} from "../../helper/hooks/index";
import EmptyState from "../../components/empty-state/empty-state";
import { getProductImgAspectRatio } from "../../helper/utils";
import placeholder from "../../assets/images/placeholder3x4.png";
import useAddToCartModal from "../plp/useAddToCartModal";
import useInternational from "../../components/header/useInternational";

const useWishlistPage = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const location = useLocation();
  const followedlList = useGlobalStore(fpi.getters.FOLLOWED_LIST);
  const [wishListData, setWishListData] = useState({});
  const [loading, setLoading] = useState(false);
  const [isFetchingProducts, setIsFetchingProducts] = useState(false);
  const [hiddenProducts, setHiddenProducts] = useState(new Set());
  const [optimisticFollowedIds, setOptimisticFollowedIds] = useState(new Set());

  // Check if this is a shared wishlist (has products query param)
  const isSharedWishlist = useMemo(() => {
    if (typeof window === "undefined") return false;
    const urlParams = new URLSearchParams(location.search);
    return !!urlParams.get("products");
  }, [location.search]);

  const sharedProductUids = useMemo(() => {
    if (!isSharedWishlist) return [];
    const urlParams = new URLSearchParams(location.search);
    const productsParam = urlParams.get("products");
    if (!productsParam) return [];

    try {
      const decodedUids = atob(productsParam);
      return decodedUids.split(",").filter(Boolean);
    } catch (error) {
      return productsParam.split(",").filter(Boolean);
    }
  }, [isSharedWishlist, location.search]);

  const { isInternational } = useInternational({
    fpi,
  });

  const { globalConfig, pageConfig } = useThemeConfig({
    fpi,
    page: "wishlist",
  });

  const {
    show_add_to_cart = true,
    card_cta_text = t("resource.common.add_to_cart"),
    mandatory_pincode = false,
    hide_single_size = false,
    preselect_size = false,
  } = pageConfig || {};

  const addToCartConfigs = {
    mandatory_pincode,
    hide_single_size,
    preselect_size,
  };

  const addToCartModalProps = useAddToCartModal({
    fpi,
    pageConfig: addToCartConfigs,
  });

  const breadcrumb = useMemo(
    () => [
      { label: t("resource.common.breadcrumb.home"), link: "/" },
      { label: t("resource.common.breadcrumb.wishlist") },
    ],
    []
  );

  const fetchSharedProducts = () => {
    if (!sharedProductUids.length)
      return Promise.resolve({ items: [], page: { item_total: 0 } });

    setIsFetchingProducts(true);
    // Build filter query for UIDs: uid:17342336:::uid:17342483
    // Using ::: separator for multiple filter conditions
    const filterQuery = sharedProductUids
      .map((uid) => `uid:${uid}`)
      .join(":::");

    return fpi
      .executeGQL(PLP_PRODUCTS, {
        filterQuery,
        enableFilter: false,
        first: sharedProductUids.length,
        pageNo: 1,
      })
      .then((res) => {
        if (res?.errors) {
          throw res?.errors?.[0];
        }

        const products = res?.data?.products?.items || [];
        const formattedData = {
          items: products,
          page: {
            item_total: products.length,
            has_next: false,
            has_previous: false,
            current: 1,
            size: products.length,
          },
        };

        setWishListData(formattedData);
        return formattedData;
      })
      .catch((err) => {
        console.error("Error fetching shared products:", err);
        setWishListData({ items: [], page: { item_total: 0 } });
        return { items: [], page: { item_total: 0 } };
      })
      .finally(() => {
        setIsFetchingProducts(false);
      });
  };

  const fetchProducts = (payload = {}, append = false) => {
    setIsFetchingProducts(true);
    const wishlistPayload = {
      ...payload,
      collectionType: "products",
      pageSize: 12,
    };
    return fpi
      .executeGQL(FETCH_FOLLOWED_PRODUCTS, wishlistPayload)
      .then((res) => {
        if (res?.errors) {
          throw res?.errors?.[0];
        }
        if (append) {
          setWishListData((prevState) => {
            return {
              ...prevState,
              ...res?.data?.followedListing,
              items: prevState?.items?.concat(
                res?.data?.followedListing?.items || []
              ),
            };
          });
        } else {
          setWishListData(res?.data?.followedListing);
        }

        return res?.data?.followedListing;
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setIsFetchingProducts(false);
      });
  };

  const handleLoadmore = () => {
    fetchProducts(
      {
        pageId: wishListData?.page?.next_id,
      },
      true
    );
  };

  useEffect(() => {
    setLoading(true);
    if (isSharedWishlist) {
      fetchSharedProducts().finally(() => {
        setLoading(false);
      });
    } else {
      fetchProducts().finally(() => {
        setLoading(false);
      });
    }
  }, [isSharedWishlist, sharedProductUids.join(",")]);

  // Sync wishListData when global FOLLOWED_LIST changes (e.g., when product is removed from modal)
  // This ensures that if a product is removed via the modal, it stays removed after modal closes
  useEffect(() => {
    if (isSharedWishlist || !followedlList?.items) {
      return;
    }

    const globalWishlistUids = new Set(
      followedlList.items.map((item) => item.uid?.toString())
    );

    // Remove products from wishListData that are no longer in the global wishlist
    if (wishListData?.items?.length) {
      const productsToRemove = wishListData.items.filter(
        (product) => !globalWishlistUids.has(product.uid?.toString())
      );

      if (productsToRemove.length > 0) {
        setWishListData((prevState) => {
          const updatedItems = prevState.items.filter((product) =>
            globalWishlistUids.has(product.uid?.toString())
          );

          return {
            ...prevState,
            items: updatedItems,
            page: {
              ...prevState.page,
              item_total: Math.max(
                (prevState.page?.item_total || 0) - productsToRemove.length,
                0
              ),
            },
          };
        });

        // Also remove from hiddenProducts since they're now permanently removed
        productsToRemove.forEach((product) => {
          setHiddenProducts((prev) => {
            const newSet = new Set(prev);
            newSet.delete(product.uid);
            return newSet;
          });
        });
      }
    }
  }, [followedlList?.items, isSharedWishlist]);

  const EmptyStateComponent = () => (
    <EmptyState
      title={t("resource.wishlist.no_product_in_wishlist")}
      description={
        isSharedWishlist
          ? "This shared wishlist has no products."
          : t("resource.wishlist.add_products_to_wishlist")
      }
      btnTitle={t("resource.common.continue_shopping")}
    />
  );

  const { isLoggedIn, openLogin } = useAccounts({ fpi });
  const toggleWishlistRef = useRef(null);

  const {
    removeFromWishlist,
    toggleWishlist,
    followedIdList: wishlistFollowedIdList,
    addToWishList,
  } = useWishlist({ fpi });

  toggleWishlistRef.current = toggleWishlist;

  const handleUndo = (productToRestore) => {
    setHiddenProducts((prev) => {
      const newSet = new Set(prev);
      newSet.delete(productToRestore?.uid);
      return newSet;
    });

    // Restore product to wishListData if it was already removed
    if (productToRestore) {
      const productExists = wishListData?.items?.some(
        (item) => item.uid === productToRestore.uid
      );

      if (!productExists) {
        setWishListData((prevState) => {
          const updatedItems = [...(prevState?.items || [])];
          updatedItems.unshift(productToRestore);

          return {
            ...prevState,
            items: updatedItems,
            page: {
              ...prevState.page,
              item_total: (prevState.page?.item_total || 0) + 1,
            },
          };
        });
      }
    }

    if (productToRestore?.uid) {
      setOptimisticFollowedIds((prev) =>
        new Set(prev).add(productToRestore.uid)
      );
    }

    fpi
      .executeGQL(FOLLOWED_PRODUCTS_IDS, {
        collectionType: "products",
        pageSize: 500,
      })
      .then(() => {
        if (productToRestore?.uid) {
          setOptimisticFollowedIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(productToRestore.uid);
            return newSet;
          });
        }
      });

    if (addToWishList && productToRestore) {
      addToWishList(productToRestore, true);
    }
  };

  const handleConfirmRemove = (product) => {
    const productIndex = wishListData?.items?.findIndex(
      (item) => item.uid === product.uid
    );

    if (productIndex !== -1) {
      const updatedProductList = [...wishListData?.items];
      updatedProductList.splice(productIndex, 1);

      setWishListData((prevState) => ({
        ...prevState,
        items: updatedProductList,
        page: {
          ...prevState.page,
          item_total: Math.max((prevState.page?.item_total || 1) - 1, 0),
        },
      }));

      setHiddenProducts((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.uid);
        return newSet;
      });
    }
  };

  const handleWishlistToggle = async (data) => {
    console.log("data", data);
    if (!isLoggedIn) {
      openLogin({ redirect: true });
      return;
    }

    const { product, currentShade, isFollowed } = data || {};

    console.log("data inside handleWishlistToggle", data);

    // Use currentShade if provided, otherwise fall back to product
    const productToUse = currentShade || product;

    // Early return if product is missing or invalid
    if (!productToUse || !productToUse.uid) {
      console.warn("handleWishlistToggle: product or product.uid is missing", { product, currentShade, productToUse, data });
      return;
    }

    if (isFollowed && !isSharedWishlist) {
      console.log("data inside handleWishlistToggle if", productToUse, isSharedWishlist);
      setHiddenProducts((prev) => new Set(prev).add(productToUse.uid));

      setOptimisticFollowedIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productToUse.uid);
        return newSet;
      });

      try {
        await removeFromWishlist(productToUse, true);
      } catch (err) {
        // Revert optimistic update so heart and list stay in sync with backend
        setHiddenProducts((prev) => {
          const newSet = new Set(prev);
          newSet.delete(productToUse.uid);
          return newSet;
        });
        setOptimisticFollowedIds((prev) => {
          const newSet = new Set(prev);
          newSet.add(productToUse.uid);
          return newSet;
        });
        return;
      }
    } else {
      // Optimistically add uid so heart icon shows filled immediately (mirrors remove path)
      setOptimisticFollowedIds((prev) => {
        const newSet = new Set(prev);
        newSet.add(productToUse.uid);
        return newSet;
      });
      try {
        await toggleWishlist({ product: productToUse, isFollowed });
      } catch (err) {
        // Revert optimistic update if add fails
        setOptimisticFollowedIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(productToUse.uid);
          return newSet;
        });
        return;
      }
    }
    await fetchProducts();
  };

  const handleRemoveClick = async ({ product }, index) => {
    if (isSharedWishlist) {
      return;
    }

    setHiddenProducts((prev) => new Set(prev).add(product.uid));

    if (product?.uid) {
      setOptimisticFollowedIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.uid);
        return newSet;
      });
    }

    try {
      await removeFromWishlist(product, true);
    } catch (err) {
      // Revert optimistic update so heart and list stay in sync with backend
      setHiddenProducts((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.uid);
        return newSet;
      });
      if (product?.uid) {
        setOptimisticFollowedIds((prev) => {
          const newSet = new Set(prev);
          newSet.add(product.uid);
          return newSet;
        });
      }
    }
  };

  // Handler for removing from wishlist when called from modal
  // This ensures the wishlist page's local state is updated when product is removed from modal
  const handleRemoveFromWishlistModal = async (product) => {
    if (!product?.uid || isSharedWishlist) {
      return;
    }

    // Optimistically update UI - hide the product immediately
    setHiddenProducts((prev) => new Set(prev).add(product.uid));

    if (product?.uid) {
      setOptimisticFollowedIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.uid);
        return newSet;
      });
    }

    // Remove from wishlist API call
    try {
      await removeFromWishlist(product, true);
      // After successful removal, update local state to remove from wishListData
      // This ensures the product stays removed even after modal closes
      handleConfirmRemove(product);
    } catch (error) {
      // On error, revert optimistic update
      setHiddenProducts((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.uid);
        return newSet;
      });
      if (product?.uid) {
        setOptimisticFollowedIds((prev) => {
          const newSet = new Set(prev);
          newSet.add(product.uid);
          return newSet;
        });
      }
    }
  };

  const imgSrcSet = useMemo(() => {
    if (globalConfig?.img_hd) {
      return [];
    }
    return [
      { breakpoint: { min: 1024 }, width: 600 },
      { breakpoint: { min: 768 }, width: 300 },
      { breakpoint: { min: 481 }, width: 300 },
      { breakpoint: { max: 390 }, width: 300 },
      { breakpoint: { max: 480 }, width: 300 },
    ];
  }, [globalConfig?.img_hd]);

  // Filter out hidden products from the display
  const visibleProducts = useMemo(() => {
    return (wishListData?.items || []).filter(
      (product) => !hiddenProducts.has(product.uid)
    );
  }, [wishListData?.items, hiddenProducts]);

  return {
    loading,
    breadcrumb,
    productList: visibleProducts,
    title: isSharedWishlist ? "Shared Wishlist" : "My Wishlist",
    totalCount: isSharedWishlist
      ? visibleProducts.length
      : visibleProducts.length,
    isImageFill: globalConfig?.img_fill,
    imageBackgroundColor: globalConfig?.img_container_bg,
    isBrand: true,
    isSaleBadge: globalConfig?.show_sale_badge,
    isPrice: globalConfig?.show_price,
    showImageOnHover: globalConfig?.show_image_on_hover,
    imagePlaceholder: placeholder,
    imgSrcSet,
    aspectRatio: getProductImgAspectRatio(globalConfig),
    isProductOpenInNewTab: false,
    listingPrice: "range",
    hasNext: isSharedWishlist ? false : !!wishListData?.page?.has_next,
    isLoading: isFetchingProducts,
    onLoadMore: isSharedWishlist ? () => { } : handleLoadmore,
    EmptyStateComponent,
    onRemoveClick: handleRemoveClick,
    addToCartModalProps: {
      ...addToCartModalProps,
      onRemoveFromWishlist: handleRemoveFromWishlistModal,
    },
    showAddToCart:
      !isInternational && show_add_to_cart && !globalConfig?.disable_cart,
    actionButtonText: card_cta_text,
    globalConfig,
    fpi,
    isSharedWishlist,
    onWishlistClick: handleWishlistToggle,
    isLoggedIn,
    followedIdList: useMemo(() => {
      const baseList = wishlistFollowedIdList || [];
      const optimisticArray = Array.from(optimisticFollowedIds);
      const mergedList = [...baseList];
      optimisticArray.forEach((uid) => {
        if (!mergedList.includes(uid)) {
          mergedList.push(uid);
        }
      });
      return mergedList;
    }, [wishlistFollowedIdList, optimisticFollowedIds]),
  };
};

export default useWishlistPage;