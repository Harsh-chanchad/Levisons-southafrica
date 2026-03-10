import { useState, useMemo, useRef } from "react";
import { useGlobalStore, useGlobalTranslation } from "fdk-core/utils";
import {
  ADD_WISHLIST,
  REMOVE_WISHLIST,
  FOLLOWED_PRODUCTS_ID,
} from "../../queries/wishlistQuery";
import { useSnackbar } from "./hooks";

export const useWishlist = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const [isLoading, setIsLoading] = useState(false);
  const pageSizeRef = useRef(500);
  const followedList = useGlobalStore(fpi.getters.FOLLOWED_LIST);
  const { showSnackbar } = useSnackbar();

  function fetchFollowedProductsId() {
    const payload = {
      collectionType: "products",
      pageSize: pageSizeRef.current,
    };
    return fpi.executeGQL(FOLLOWED_PRODUCTS_ID, payload).then((res) => {
      return res;
    });
  }

  function addToWishList(product) {
    setIsLoading(true);
    const payload = {
      collectionType: "products",
      collectionId: product?.uid?.toString(),
    };
    return fpi
      .executeGQL(ADD_WISHLIST, payload)
      .then((res) => {
        if (res?.errors?.length) {
          const msg = res.errors[0]?.message || t("resource.wishlist.product_removed");
          showSnackbar(msg, "error");
          return Promise.reject(new Error(msg));
        }
        if (res?.data?.followById?.message) {
          showSnackbar(t("resource.common.wishlist_add_success"), "success");
          return fetchFollowedProductsId().then(() => res?.data?.followById);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  function removeFromWishlist(product, fromWishlist = false) {
    setIsLoading(true);
    const payload = {
      collectionType: "products",
      collectionId: product?.uid?.toString(),
    };
    if (fromWishlist) {
      return fpi
        .executeGQL(REMOVE_WISHLIST, payload)
        .then((res) => {
          if (res?.errors?.length) {
            const msg = res.errors[0]?.message || t("resource.wishlist.product_removed");
            showSnackbar(msg, "error");
            return Promise.reject(new Error(msg));
          }
          showSnackbar(t("resource.wishlist.product_removed"), "success");
          return fetchFollowedProductsId().then(() => res);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      return fpi
        .executeGQL(REMOVE_WISHLIST, payload)
        .then((res) => {
          if (res?.errors?.length) {
            const msg = res.errors[0]?.message || t("resource.wishlist.product_removed");
            showSnackbar(msg, "error");
            return Promise.reject(new Error(msg));
          }
          if (res?.data?.unfollowById?.message) {
            showSnackbar(t("resource.wishlist.product_removed"), "success");
            return fetchFollowedProductsId().then(
              () => res?.data?.unfollowById
            );
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }

  function toggleWishlist({ product, isFollowed }) {
    console.log("data inside toggleWishlist", product, isFollowed);
    if (isLoading) {
      return Promise.resolve();
    }
    if (isFollowed) {
      return removeFromWishlist(product, true);
    } else {
      return addToWishList(product);
    }
  }

  const followedIdList = useMemo(() => {
    return followedList?.items?.map((item) => item.uid) || [];
  }, [followedList]);

  return {
    isLoading,
    followedIdList,
    followedCount: followedList?.page?.item_total || 0,
    addToWishList,
    removeFromWishlist,
    toggleWishlist,
  };
};
