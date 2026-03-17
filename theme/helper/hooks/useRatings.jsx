import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { useSnackbar } from "./hooks";
import { useGlobalStore } from "fdk-core/utils";
import { isRunningOnClient } from "../utils";

const DEFAULT_SORT = "desc_date";
const PAGE_SIZE = 10;

const getEmptyQueryState = () => ({
  items: [],
  itemTotal: 0,
  currentPage: 0,
  hasNext: true,
  status: "idle",
  error: null,
});

const initialState = {
  metrics: null,
  productConfig: null,
  formConfig: null,
  reviewQueries: {},
  activeSort: DEFAULT_SORT,
  modalPage: 1,
  initialLoading: false,
  isSubmitting: false,
};

function ratingsReducer(state, action) {
  switch (action.type) {
    case "RESET_PRODUCT":
      return {
        ...initialState,
        activeSort: DEFAULT_SORT,
      };

    case "SET_INITIAL_LOADING":
      return {
        ...state,
        initialLoading: action.payload,
      };

    case "SET_SUBMITTING":
      return {
        ...state,
        isSubmitting: action.payload,
      };

    case "SET_CONFIGS":
      return {
        ...state,
        productConfig: action.payload.productConfig,
        formConfig: action.payload.formConfig,
      };

    case "SET_METRICS":
      return {
        ...state,
        metrics: action.payload,
      };

    case "SET_ACTIVE_SORT":
      return {
        ...state,
        activeSort: action.payload,
        modalPage: 1,
      };

    case "SET_MODAL_PAGE":
      return {
        ...state,
        modalPage: action.payload,
      };

    case "SET_QUERY_LOADING": {
      const { sortBy, isLoading } = action.payload;
      const nextQuery = state.reviewQueries[sortBy] || getEmptyQueryState();

      return {
        ...state,
        reviewQueries: {
          ...state.reviewQueries,
          [sortBy]: {
            ...nextQuery,
            status: isLoading ? "loading" : "idle",
            error: null,
          },
        },
      };
    }

    case "SET_QUERY_ERROR": {
      const { sortBy, error } = action.payload;
      const nextQuery = state.reviewQueries[sortBy] || getEmptyQueryState();

      return {
        ...state,
        reviewQueries: {
          ...state.reviewQueries,
          [sortBy]: {
            ...nextQuery,
            status: "error",
            error,
          },
        },
      };
    }

    case "UPSERT_QUERY": {
      const { sortBy, data, page } = action.payload;
      const prevQuery = state.reviewQueries[sortBy] || getEmptyQueryState();
      const nextItems =
        page > 1
          ? [...prevQuery.items, ...(data?.items || [])]
          : data?.items || [];
      const itemTotal = Number(data?.page?.item_total) || 0;
      const currentPage = Number(data?.page?.current) || page;
      const pageSize = Number(data?.page?.size) || PAGE_SIZE;
      const hasNext =
        typeof data?.page?.has_next === "boolean"
          ? data.page.has_next
          : currentPage * pageSize < itemTotal;

      return {
        ...state,
        reviewQueries: {
          ...state.reviewQueries,
          [sortBy]: {
            items: nextItems,
            itemTotal,
            currentPage,
            hasNext,
            status: "success",
            error: null,
          },
        },
      };
    }

    default:
      return state;
  }
}

const useRating = (fpi, productDetails) => {
  const [state, dispatch] = useReducer(ratingsReducer, initialState);
  const { showSnackbar } = useSnackbar();
  const CONFIGURATION = useGlobalStore(fpi?.getters?.CONFIGURATION);
  const companyId = CONFIGURATION?.application?.company_id || "";
  const inFlightRequestsRef = useRef({});
  const latestRequestIdByQueryRef = useRef({});
  const latestProductUidRef = useRef(productDetails?.uid || null);

  const getAuthenticatedFetchOptions = (options = {}) => ({
    credentials: "include",
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  });

  const fetchJson = useCallback(async (path, options) => {
    const response = await fetch(
      path,
      options ? getAuthenticatedFetchOptions(options) : undefined,
    );
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  }, []);

  const fetchProductReviewConfig = useCallback(async () => {
    try {
      return await fetchJson(
        "/ext/reviews/api/v2.0/configurations?widget=product_review",
      );
    } catch (error) {
      console.error("Error fetching review config:", error);
      return null;
    }
  }, [fetchJson]);

  const fetchReviewFormConfig = useCallback(async () => {
    try {
      return await fetchJson(
        "/ext/reviews/api/v2.0/configurations?widget=review_form",
      );
    } catch (error) {
      console.error("Error fetching review form config:", error);
      return null;
    }
  }, [fetchJson]);

  const fetchMetrics = useCallback(async () => {
    if (!productDetails?.uid) return null;

    try {
      return await fetchJson(
        `/ext/reviews/api/v1.0/review/summary/entity/product/entity-id/${productDetails.uid}/`,
      );
    } catch (error) {
      console.error("Error fetching metrics:", error);
      return null;
    }
  }, [fetchJson, productDetails?.uid]);

  const fetchReviewsPage = useCallback(
    async ({ sortBy = DEFAULT_SORT, page = 1 }) => {
      if (!productDetails?.uid) return null;

      try {
        return await fetchJson(
          `/ext/reviews/api/v1.0/review-rating/entity/product/entity-id/${productDetails.uid}/?page_no=${page}&page_size=${PAGE_SIZE}&media_count=10&sort_by=${sortBy}`,
        );
      } catch (error) {
        console.error("Error fetching product reviews:", error);
        return null;
      }
    },
    [fetchJson, productDetails?.uid],
  );

  const loadReviewsPage = useCallback(
    async ({ sortBy = DEFAULT_SORT, page = 1 }) => {
      const productUid = productDetails?.uid;
      if (!productUid) return;

      const queryKey = `${productUid}:${sortBy}:${page}`;
      if (inFlightRequestsRef.current[queryKey]) return;

      const requestId = (latestRequestIdByQueryRef.current[queryKey] || 0) + 1;
      latestRequestIdByQueryRef.current[queryKey] = requestId;
      inFlightRequestsRef.current[queryKey] = true;

      dispatch({
        type: "SET_QUERY_LOADING",
        payload: { sortBy, isLoading: true },
      });

      const data = await fetchReviewsPage({ sortBy, page });
      const isLatestRequest =
        latestRequestIdByQueryRef.current[queryKey] === requestId;
      const isSameProduct = latestProductUidRef.current === productUid;

      delete inFlightRequestsRef.current[queryKey];

      if (!isLatestRequest || !isSameProduct) {
        return;
      }

      if (!data) {
        dispatch({
          type: "SET_QUERY_ERROR",
          payload: {
            sortBy,
            error: "Failed to load reviews.",
          },
        });
        return;
      }

      dispatch({
        type: "UPSERT_QUERY",
        payload: { sortBy, data, page },
      });
    },
    [fetchReviewsPage, productDetails?.uid],
  );

  useEffect(() => {
    if (!productDetails?.uid) return;

    let isCancelled = false;
    latestProductUidRef.current = productDetails.uid;
    inFlightRequestsRef.current = {};
    latestRequestIdByQueryRef.current = {};

    const fetchInitialData = async () => {
      dispatch({ type: "RESET_PRODUCT" });
      dispatch({ type: "SET_INITIAL_LOADING", payload: true });

      try {
        const [productConfigData, formConfigData, metricsData] =
          await Promise.all([
            fetchProductReviewConfig(),
            fetchReviewFormConfig(),
            fetchMetrics(),
          ]);

        if (isCancelled) return;

        dispatch({
          type: "SET_CONFIGS",
          payload: {
            productConfig: productConfigData?.data?.[0]?.config || null,
            formConfig: formConfigData?.data?.[0]?.config || null,
          },
        });

        if (metricsData) {
          dispatch({ type: "SET_METRICS", payload: metricsData });
        }
      } catch (error) {
        console.error("Error in fetching ratings data:", error);
      } finally {
        if (!isCancelled) {
          dispatch({ type: "SET_INITIAL_LOADING", payload: false });
        }
      }
    };

    fetchInitialData();

    return () => {
      isCancelled = true;
    };
  }, [
    fetchMetrics,
    fetchProductReviewConfig,
    fetchReviewFormConfig,
    fetchReviewsPage,
    productDetails?.uid,
  ]);

  useEffect(() => {
    if (!productDetails?.uid) return;

    const activeQuery = state.reviewQueries[state.activeSort];
    const shouldLoadFirstPage = !activeQuery || activeQuery.status === "idle";
    const shouldLoadNextPage =
      activeQuery?.status === "success" &&
      activeQuery.currentPage < state.modalPage;

    if (
      activeQuery?.status === "loading" ||
      activeQuery?.status === "error" ||
      (!shouldLoadFirstPage && !shouldLoadNextPage)
    ) {
      return;
    }

    loadReviewsPage({ sortBy: state.activeSort, page: state.modalPage });
  }, [
    loadReviewsPage,
    productDetails?.uid,
    state.activeSort,
    state.modalPage,
    state.reviewQueries,
  ]);

  const refreshDefaultReviews = useCallback(async () => {
    await loadReviewsPage({ sortBy: DEFAULT_SORT, page: 1 });
  }, [loadReviewsPage]);

  const refreshActiveReviews = useCallback(async () => {
    await loadReviewsPage({ sortBy: state.activeSort, page: 1 });
  }, [loadReviewsPage, state.activeSort]);

  const refreshMetrics = useCallback(async () => {
    const metricsData = await fetchMetrics();
    if (metricsData) {
      dispatch({ type: "SET_METRICS", payload: metricsData });
    }
  }, [fetchMetrics]);

  const checkReviewEligibility = useCallback(
    async (overrideProductUid) => {
      const targetProductUid = overrideProductUid || productDetails?.uid;

      try {
        const response = await fetch(
          `/ext/reviews/api/v2.0/products/${targetProductUid}/check-eligibility`,
          getAuthenticatedFetchOptions(),
        );
        const data = await response.json().catch(() => null);

        return {
          ok: response.ok && Boolean(data?.data),
          statusCode: data?.statusCode || response.status,
          message: "Reviews can be submitted by verified purchasers only",
          data: data?.data,
        };
      } catch (error) {
        console.error("Error checking review eligibility:", error);
        return {
          ok: false,
          statusCode: 500,
          message: "Unable to verify review eligibility.",
          data: false,
        };
      }
    },
    [productDetails?.uid],
  );

  const submitReview = useCallback(
    async (formData) => {
      if (!isRunningOnClient()) return;

      dispatch({ type: "SET_SUBMITTING", payload: true });

      try {
        if (!formData || !formData.rating) {
          throw new Error("Form data is incomplete or missing.");
        }

        const reviewPayload = {
          product_details: {
            id: productDetails?.uid,
            name: productDetails?.name,
          },
          ratings_by_category: {
            ratings: [],
          },
          rating: {
            value: formData.rating,
            attributes: [],
          },
          review: {
            title: formData.reviewHeading || "",
            description: formData.reviewBody || "",
            product_url: window.location.href,
            media: formData.media || [],
            additional_questions: formData.additionalQuestions,
          },
          recommend: formData.recommend,
        };

        const response = await fetch(
          `/ext/reviews/api/v2.0/products/${productDetails?.uid}`,
          getAuthenticatedFetchOptions({
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(reviewPayload),
          }),
        );

        if (!response.ok) {
          throw new Error("Failed to submit review.");
        }

        await response.json();
        showSnackbar("Review submitted successfully!", "success");
        await Promise.all([
          refreshDefaultReviews(),
          refreshActiveReviews(),
          refreshMetrics(),
        ]);
      } catch (error) {
        showSnackbar("Failed to submit review.", "error");
        console.error("Error submitting review:", error);
        throw error;
      } finally {
        dispatch({ type: "SET_SUBMITTING", payload: false });
      }
    },
    [
      productDetails?.name,
      productDetails?.uid,
      refreshActiveReviews,
      refreshDefaultReviews,
      refreshMetrics,
      showSnackbar,
    ],
  );

  const submitVote = useCallback(
    async (vote, reviewId, upVoteCount, downVoteCount) => {
      try {
        let votePayload = {};

        if (vote === "upvote") {
          votePayload =
            downVoteCount === 0 ? { upvote: 1 } : { upvote: 1, downvote: -1 };
        } else if (vote === "downvote") {
          votePayload =
            upVoteCount === 0 ? { downvote: 1 } : { downvote: 1, upvote: -1 };
        } else {
          throw new Error("Invalid vote type.");
        }

        const response = await fetch(
          `/ext/reviews/api/v1.0/votes/entity/review/entity-id/${reviewId}?company_id=${companyId}`,
          getAuthenticatedFetchOptions({
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(votePayload),
          }),
        );

        if (!response.ok) {
          showSnackbar("Failed to submit vote.", "error");
          throw new Error("Failed to submit vote.");
        }

        return response.json();
      } catch (error) {
        console.error("Error while voting:", error);
        showSnackbar("Failed to submit vote.", "error");
        throw error;
      }
    },
    [showSnackbar],
  );

  const reportAbuse = useCallback(
    async (reviewId) => {
      try {
        const response = await fetch(
          `/ext/reviews/api/v2.0/products/${productDetails?.uid}/review/${reviewId}/report-abuse/`,
          getAuthenticatedFetchOptions({
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
          }),
        );

        if (!response.ok) {
          throw new Error("Failed to report.");
        }

        return response.json();
      } catch (error) {
        console.error("Error while reporting:", error);
        throw error;
      }
    },
    [productDetails?.uid],
  );

  const defaultQuery =
    state.reviewQueries[DEFAULT_SORT] || getEmptyQueryState();
  const activeQuery =
    state.reviewQueries[state.activeSort] || getEmptyQueryState();

  const averageRating = useMemo(() => {
    const summary = state.metrics?.[0];
    return summary?.rating_count
      ? Number(summary.rating_sum) / Number(summary.rating_count)
      : 0;
  }, [state.metrics]);

  return {
    reviews: defaultQuery,
    modalReviews: activeQuery,
    metrics: state.metrics,
    productConfig: state.productConfig,
    canReviewType: state.productConfig?.can_review || "",
    checkReviewEligibility,
    submitReview,
    formConfig: state.formConfig,
    apiLoading: state.initialLoading,
    submitVote,
    reportAbuse,
    setSortdd: (sortBy) =>
      dispatch({ type: "SET_ACTIVE_SORT", payload: sortBy || DEFAULT_SORT }),
    sortdd: state.activeSort,
    currentPage: state.modalPage,
    setCurrentPage: (page) =>
      dispatch({
        type: "SET_MODAL_PAGE",
        payload: Math.max(1, Number(page) || 1),
      }),
    itemTotal: defaultQuery.itemTotal,
    modalItemTotal: activeQuery.itemTotal,
    PAGE_SIZE,
    isSubmitting: state.isSubmitting,
    reviewCount: Number(state.metrics?.[0]?.review_count) || 0,
    averageRating,
    modalApiLoading: activeQuery.status === "loading",
    hasMoreReviews: activeQuery.hasNext,
  };
};

export default useRating;
