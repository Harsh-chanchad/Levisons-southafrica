import React, { useMemo, useReducer } from "react";
import { useFPI, useGlobalStore } from "fdk-core/utils";
import FyButton from "../core/fy-button/fy-button";
import FyDropdownLib from "../core/fy-dropdown/fy-dropdown-lib";
import Modal from "../core/modal/modal";
import InfiniteLoader from "../infinite-loader/infinite-loader";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import ReviewModal from "./review-modal.jsx";
import ReviewsRatingsSkeleton from "./reviews-ratings-skeleton.jsx";
import styles from "./reviews-ratings.less";
import { useAccounts, useSnackbar } from "../../helper/hooks";
import useRating from "../../helper/hooks/useRatings.jsx";
// import { DEFAULT_REVIEW_SUMMARY, REVIEW_ITEMS } from "../../helper/constant";

const INITIAL_REVIEWS_COUNT = 7;
const ALL_REVIEWS_PAGE_SIZE = 10;
const READ_MORE_CHAR_THRESHOLD = 180;
const ENABLE_REVIEW_VOTING = false;
const SORT_OPTIONS = [
  { key: "desc_rating", display: "Highest Rating" },
  { key: "asc_rating", display: "Lowest Rating" },
  { key: "desc_date", display: "Most Recent" },
  { key: "asc_date", display: "Oldest" },
];
const FILTER_OPTIONS = [
  { key: "all", display: "All Ratings" },
  { key: "5", display: "5 Star" },
  { key: "4", display: "4 Star" },
  { key: "3", display: "3 Star" },
  { key: "2", display: "2 Star" },
  { key: "1", display: "1 Star" },
];

const initialUiState = {
  isReviewModalOpen: false,
  isAllReviewsModalOpen: false,
  isCheckingEligibility: false,
  selectedFilter: FILTER_OPTIONS[0],
};

const initialReviewUiState = {
  expandedReviews: {},
  voteStateByReview: {},
};

function uiReducer(state, action) {
  switch (action.type) {
    case "OPEN_REVIEW_MODAL":
      return {
        ...state,
        isReviewModalOpen: true,
        isAllReviewsModalOpen: false,
      };
    case "CLOSE_REVIEW_MODAL":
      return {
        ...state,
        isReviewModalOpen: false,
      };
    case "OPEN_ALL_REVIEWS_MODAL":
      return {
        ...state,
        isAllReviewsModalOpen: true,
      };
    case "CLOSE_ALL_REVIEWS_MODAL":
      return {
        ...state,
        isAllReviewsModalOpen: false,
      };
    case "SET_CHECKING_ELIGIBILITY":
      return {
        ...state,
        isCheckingEligibility: action.payload,
      };
    case "SET_FILTER":
      return {
        ...state,
        selectedFilter: action.payload,
      };
    default:
      return state;
  }
}

function reviewUiReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_EXPANDED":
      return {
        ...state,
        expandedReviews: {
          ...state.expandedReviews,
          [action.payload]: !state.expandedReviews[action.payload],
        },
      };
    case "SET_VOTE_STATE":
      return {
        ...state,
        voteStateByReview: {
          ...state.voteStateByReview,
          [action.payload.reviewId]: action.payload.value,
        },
      };
    default:
      return state;
  }
}

function ThumbUpIcon({ className = "", filled = false }) {
  return (
    <SvgWrapper
      svgSrc={filled ? "thumb-up-filled" : "thumb-up-outline"}
      className={className}
    />
  );
}

function ThumbDownIcon({ className = "", filled = false }) {
  return (
    <SvgWrapper
      svgSrc={filled ? "thumb-down-filled" : "thumb-down-outline"}
      className={className}
    />
  );
}

function StarRating({
  rating,
  totalStars = 5,
  compact = false,
  filledIconSrc,
  emptyIconSrc,
}) {
  const filledIcon =
    filledIconSrc || (compact ? "star-filled-small" : "star-filled-large");
  const emptyIcon =
    emptyIconSrc || (compact ? "star-empty-small" : "star-empty-large");

  const getLargeStarIcon = (fill) => {
    if (fill >= 1) return "star-filled-large";
    if (fill >= 0.75) return "star-majority-large";
    if (fill >= 0.5) return "star-half-large";
    if (fill >= 0.25) return "star-quarter-large";
    return "star-empty-large";
  };

  return (
    <div
      className={`${styles.starRating} ${compact ? styles.compactStars : ""}`}
      aria-label={`${rating} out of ${totalStars} stars`}
    >
      {Array.from({ length: totalStars }).map((_, index) => {
        const fill = Math.max(0, Math.min(1, rating - index));

        if (!compact) {
          return (
            <span key={`${rating}-${index}`} className={styles.star}>
              <SvgWrapper
                svgSrc={getLargeStarIcon(fill)}
                className={styles.starAsset}
              />
            </span>
          );
        }

        if (fill >= 1) {
          return (
            <span key={`${rating}-${index}`} className={styles.star}>
              <SvgWrapper svgSrc={filledIcon} className={styles.starAsset} />
            </span>
          );
        }

        if (fill <= 0) {
          return (
            <span key={`${rating}-${index}`} className={styles.star}>
              <SvgWrapper svgSrc={emptyIcon} className={styles.starAsset} />
            </span>
          );
        }

        return (
          <span key={`${rating}-${index}`} className={styles.star}>
            <SvgWrapper svgSrc={emptyIcon} className={styles.starBase} />
            <span
              className={styles.starFill}
              style={{ width: `${fill * 100}%` }}
            >
              <SvgWrapper svgSrc={filledIcon} className={styles.starFilled} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

function ResponsiveStarRating({ rating, totalStars = 5 }) {
  return (
    <>
      <div className={styles.desktopOnlyStars}>
        <StarRating rating={rating} totalStars={totalStars} />
      </div>
      <div className={styles.mobileOnlyStars}>
        <StarRating rating={rating} totalStars={totalStars} compact />
      </div>
    </>
  );
}

function formatReviewDate(value) {
  if (!value) return "";

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeReview(review, index) {
  const authorName = [review?.user?.first_name, review?.user?.last_name]
    .filter(Boolean)
    .join(" ");

  return {
    id:
      review?.id ||
      review?._id ||
      review?.review_id ||
      `${authorName || review?.author || review?.user?.name || "review"}-${index}`,
    author:
      authorName ||
      review?.author ||
      review?.user?.name ||
      review?.reviewer_name ||
      "Anonymous",
    date: formatReviewDate(
      review?.date || review?.created_at || review?.updated_at,
    ),
    recommends:
      review?.recommends ??
      review?.recommend ??
      review?.is_recommended ??
      false,
    title:
      review?.review?.title ||
      review?.title ||
      review?.heading ||
      review?.review_title ||
      "",
    description:
      review?.review?.description ||
      review?.description ||
      review?.comment ||
      "",
    upvotes:
      review?.vote_count?.upvote ??
      review?.upvotes ??
      review?.upvote_count ??
      review?.upvote ??
      0,
    downvotes:
      review?.vote_count?.downvote ??
      review?.downvotes ??
      review?.downvote_count ??
      review?.downvote ??
      0,
    createdAt: review?.created_at || review?.updated_at || review?.date || "",
    rating:
      Number(review?.rating?.value) ||
      Number(review?.rating) ||
      Number(review?.score) ||
      5,
  };
}

function shouldShowReadMore(description = "") {
  return description.trim().length > READ_MORE_CHAR_THRESHOLD;
}

function ReviewCard({
  review,
  isLast = false,
  expanded = false,
  onToggleExpand = () => {},
  expandedMode = false,
  enableReadMore = false,
  onVote = () => {},
  onOpenReportModal = () => {},
}) {
  return (
    <article
      className={`${styles.reviewCard} ${expandedMode ? styles.reviewCardModal : ""} ${
        isLast ? styles.reviewCardLast : styles.reviewCardBorder
      }`}
    >
      <div className={styles.reviewSidebar}>
        <div className={styles.reviewSidebarHeader}>
          <StarRating rating={review.rating} compact />
          <p className={styles.reviewMeta}>
            {review.author}, {review.date}
          </p>
        </div>
        {review.recommends ? (
          <p className={styles.recommendText}>Recommend to Friends: Yes</p>
        ) : null}
      </div>

      <div className={styles.reviewContent}>
        <h3 className={styles.reviewTitle}>{review.title}</h3>
        <p
          className={`${styles.reviewDescription} ${
            expanded ? styles.reviewDescriptionExpanded : ""
          } ${
            expandedMode && !enableReadMore ? styles.reviewDescriptionModal : ""
          }`}
        >
          {review.description}
        </p>
        {enableReadMore && shouldShowReadMore(review.description) && (
          <button
            type="button"
            className={styles.readMoreButton}
            onClick={onToggleExpand}
            aria-label={
              expanded
                ? `Read less of review by ${review.author}`
                : `Read more of review by ${review.author}`
            }
          >
            <span className={styles.readMoreLabel}>
              {expanded ? "READ LESS" : "READ MORE"}
            </span>
            <SvgWrapper
              svgSrc="chevron-down"
              className={`${styles.readMoreIcon} ${
                expanded ? styles.readMoreIconExpanded : ""
              }`}
            />
          </button>
        )}

        <div className={styles.helpfulRow}>
          {ENABLE_REVIEW_VOTING ? (
            <>
              <span className={styles.helpfulText}>
                Was this review helpful?
              </span>
              <div className={styles.voteActions}>
                <button
                  type="button"
                  className={styles.voteButton}
                  aria-label={`Mark review by ${review.author} as helpful`}
                  onClick={() =>
                    onVote(
                      "upvote",
                      review.id,
                      review.upvotes,
                      review.downvotes,
                    )
                  }
                >
                  <ThumbUpIcon
                    className={styles.voteIcon}
                    filled={review.userVote === "upvote"}
                  />
                  <span>{review.upvotes}</span>
                </button>
                <button
                  type="button"
                  className={styles.voteButton}
                  aria-label={`Mark review by ${review.author} as not helpful`}
                  onClick={() =>
                    onVote(
                      "downvote",
                      review.id,
                      review.upvotes,
                      review.downvotes,
                    )
                  }
                >
                  <ThumbDownIcon
                    className={styles.voteIcon}
                    filled={review.userVote === "downvote"}
                  />
                  <span>{review.downvotes}</span>
                </button>
              </div>
            </>
          ) : null}
          <button
            type="button"
            className={styles.reportAbuseButton}
            onClick={() => onOpenReportModal(review)}
          >
            <SvgWrapper
              svgSrc="flagpost"
              className={styles.reportAbuseIcon}
              aria-hidden="true"
            />
            Report Abuse
          </button>
        </div>
      </div>
    </article>
  );
}

function RatingsBreakdown({ items = [] }) {
  return (
    <div className={styles.ratingsBreakdown}>
      {items.map((item) => (
        <div key={item.ratingValue} className={styles.ratingBreakdownRow}>
          <div className={styles.ratingBreakdownLabel}>
            <SvgWrapper
              svgSrc="star-filled-small"
              className={styles.ratingBreakdownStar}
            />
            <span>{item.ratingValue}</span>
          </div>
          <div className={styles.ratingBreakdownTrack}>
            <div
              className={styles.ratingBreakdownFill}
              style={{ width: `${item.percentage}%` }}
            />
          </div>
          <div className={styles.ratingBreakdownValue}>{item.percentage}%</div>
        </div>
      ))}
    </div>
  );
}

export function ReviewsRatings({ title }) {
  const fpi = useFPI();
  const PRODUCT = useGlobalStore(fpi.getters.PRODUCT);
  const { isLoggedIn, openLogin } = useAccounts({ fpi });
  const { showSnackbar } = useSnackbar();
  const [uiState, dispatchUi] = useReducer(uiReducer, initialUiState);
  const [reviewUiState, dispatchReviewUi] = useReducer(
    reviewUiReducer,
    initialReviewUiState,
  );
  const [reportingReview, setReportingReview] = React.useState(null);
  const [isSubmittingReport, setIsSubmittingReport] = React.useState(false);
  const productDetails = PRODUCT?.product_details || {};
  const productName = productDetails?.name || "Product";
  const productImage = productDetails?.media?.[0]?.url || "";
  const productUrl = productDetails?.slug
    ? `/product/${productDetails.slug}`
    : "";
  const {
    reviews,
    modalReviews,
    submitReview,
    itemTotal,
    isSubmitting,
    averageRating,
    reviewCount,
    apiLoading,
    canReviewType,
    checkReviewEligibility,
    metrics,
    submitVote,
    reportAbuse,
    sortdd,
    currentPage: modalCurrentPage,
    setCurrentPage: setModalCurrentPage,
    modalApiLoading,
    setSortdd: setModalSortdd,
    hasMoreReviews,
  } = useRating(fpi, productDetails);

  const normalizedReviews = useMemo(() => {
    if (Array.isArray(reviews?.items) && reviews.items.length) {
      return reviews.items.map(normalizeReview);
    }

    return [];
    // return REVIEW_ITEMS.map(normalizeReview);
  }, [reviews]);
  const normalizedModalReviews = useMemo(() => {
    if (Array.isArray(modalReviews?.items) && modalReviews.items.length) {
      return modalReviews.items.map(normalizeReview);
    }

    return [];
  }, [modalReviews]);

  const summaryRating =
    Number.isFinite(averageRating) && averageRating > 0 ? averageRating : 0;
  // : DEFAULT_REVIEW_SUMMARY.rating;
  const summaryCount =
    reviewCount || itemTotal || normalizedReviews.length || 0;
  // DEFAULT_REVIEW_SUMMARY.reviewCount;
  const ratingsBreakdown = useMemo(() => {
    const ratingMetricMap = new Map(
      (metrics?.[0]?.rating_metric || []).map((item) => [
        Number(item?.rating),
        Number(item?.count) || 0,
      ]),
    );

    return [5, 4, 3, 2, 1].map((ratingValue) => {
      const count = ratingMetricMap.get(ratingValue) || 0;
      return {
        ratingValue,
        count,
        percentage: summaryCount ? Math.round((count / summaryCount) * 100) : 0,
      };
    });
  }, [metrics, summaryCount]);
  const allReviews = useMemo(() => {
    return uiState.selectedFilter.key === "all"
      ? normalizedModalReviews
      : normalizedModalReviews.filter(
          (review) =>
            Number(review.rating) === Number(uiState.selectedFilter.key),
        );
  }, [normalizedModalReviews, uiState.selectedFilter]);
  const pdpReviews = useMemo(() => {
    if (
      uiState.selectedFilter.key === "all" &&
      (sortdd || "desc_date") === "desc_date"
    ) {
      return normalizedReviews;
    }

    return allReviews;
  }, [allReviews, normalizedReviews, sortdd, uiState.selectedFilter.key]);
  const displayedReviews = pdpReviews.slice(0, INITIAL_REVIEWS_COUNT);
  const showingStart = allReviews.length ? 1 : 0;
  const showingCount = Math.min(allReviews.length, ALL_REVIEWS_PAGE_SIZE);
  const pdpShowingStart = displayedReviews.length ? 1 : 0;
  const pdpShowingCount = displayedReviews.length;
  const showSummarySkeleton =
    apiLoading && !reviews?.items?.length && (!metrics || metrics.length === 0);

  const toggleExpandedReview = (reviewId) => {
    dispatchReviewUi({ type: "TOGGLE_EXPANDED", payload: reviewId });
  };

  const handleOpenReviewModal = async () => {
    if (canReviewType === "signed_in_user" && !isLoggedIn) {
      showSnackbar("Login to post a review.", "error");
      return;
    }

    if (canReviewType === "verified_user") {
      dispatchUi({ type: "SET_CHECKING_ELIGIBILITY", payload: true });
      const eligibility = await checkReviewEligibility();
      dispatchUi({ type: "SET_CHECKING_ELIGIBILITY", payload: false });

      if (!eligibility?.ok) {
        showSnackbar(
          "Reviews can be submitted by verified purchasers only",
          "error",
        );
        return;
      }
    }

    if (!isLoggedIn && canReviewType && canReviewType !== "guest_user") {
      openLogin({ redirect: true });
      return;
    }

    dispatchUi({ type: "OPEN_REVIEW_MODAL" });
  };

  const getReviewWithVoteState = (review) => {
    const voteState = reviewUiState.voteStateByReview[review.id];
    if (!voteState) return review;

    return {
      ...review,
      upvotes: voteState.upvotes,
      downvotes: voteState.downvotes,
      userVote: voteState.userVote,
    };
  };

  const handleVote = async (vote, reviewId, upvotes, downvotes) => {
    if (!ENABLE_REVIEW_VOTING) return;

    if (!isLoggedIn) {
      showSnackbar("Login to submit a vote.", "error");
      return;
    }

    const nextVoteState =
      vote === "upvote"
        ? {
            upvotes: upvotes + 1,
            downvotes: downvotes > 0 ? Math.max(downvotes - 1, 0) : downvotes,
            userVote: "upvote",
          }
        : {
            upvotes: upvotes > 0 ? Math.max(upvotes - 1, 0) : upvotes,
            downvotes: downvotes + 1,
            userVote: "downvote",
          };

    try {
      await submitVote(vote, reviewId, upvotes, downvotes);
      dispatchReviewUi({
        type: "SET_VOTE_STATE",
        payload: { reviewId, value: nextVoteState },
      });
    } catch (error) {
      // submitVote already handles snackbar
    }
  };

  const handleSubmitReportAbuse = async () => {
    if (!reportingReview?.id) return;

    setIsSubmittingReport(true);
    try {
      await reportAbuse(reportingReview.id);
      showSnackbar("Review reported successfully.", "success");
      setReportingReview(null);
    } catch (error) {
      showSnackbar("Failed to report review.", "error");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleLoadMoreReviews = () => {
    if (!hasMoreReviews || modalApiLoading) return;
    setModalCurrentPage(modalCurrentPage + 1);
  };

  const handleSortChange = (option) => {
    dispatchUi({ type: "SET_FILTER", payload: FILTER_OPTIONS[0] });
    setModalCurrentPage(1);
    setModalSortdd(option?.key || "desc_date");
  };

  return (
    <section className={styles.reviewsRatings}>
      {showSummarySkeleton ? (
        <ReviewsRatingsSkeleton />
      ) : (
        <div className={styles.summarySection}>
          <div className={styles.summaryHeaderTop}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.summaryRatingBlock}>
              <div className={styles.summaryMobileRatingValue}>
                {summaryRating.toFixed(1)}
              </div>
              <ResponsiveStarRating rating={summaryRating} />
              <div className={styles.summaryMeta}>
                <span>{summaryRating.toFixed(1)} Stars</span>
                <span>{summaryCount} Reviews</span>
              </div>
            </div>
          </div>
          <FyButton
            variant="outlined"
            size="large"
            className={styles.reviewButton}
            ariaLabel="Write a review"
            onClick={handleOpenReviewModal}
            disabled={uiState.isCheckingEligibility}
          >
            {uiState.isCheckingEligibility ? "Loading..." : "WRITE A REVIEW"}
          </FyButton>
        </div>
      )}

      <div className={styles.reviewList}>
        <div className={styles.pdpMobileInsights}>
          <div className={styles.allReviewsControls}>
            <div className={styles.allReviewsControlItem}>
              <div className={styles.allReviewsControlLabel}>Sort By</div>
              <FyDropdownLib
                label=""
                placeholder="Sort By"
                options={SORT_OPTIONS}
                value={
                  SORT_OPTIONS.find((option) => option.key === sortdd) ||
                  SORT_OPTIONS[0]
                }
                onChange={handleSortChange}
                containerClassName={styles.allReviewsDropdownContainer}
                buttonClassName={styles.allReviewsDropdownButton}
                dropdownListClassName={styles.allReviewsDropdownList}
              />
            </div>
            <div className={styles.allReviewsControlItem}>
              <div className={styles.allReviewsControlLabel}>Filter By</div>
              <FyDropdownLib
                label=""
                placeholder="Filter By"
                options={FILTER_OPTIONS}
                value={uiState.selectedFilter}
                onChange={(option) =>
                  dispatchUi({ type: "SET_FILTER", payload: option })
                }
                containerClassName={styles.allReviewsDropdownContainer}
                buttonClassName={styles.allReviewsDropdownButton}
                dropdownListClassName={styles.allReviewsDropdownList}
              />
            </div>
          </div>

          <div className={styles.pdpMobileShowingCount}>
            Showing {pdpShowingStart}-{pdpShowingCount} of {summaryCount}{" "}
            reviews
          </div>

          <RatingsBreakdown items={ratingsBreakdown} />
        </div>

        {displayedReviews.map((review, index) => (
          <ReviewCard
            key={`${review.id}-${index}`}
            review={getReviewWithVoteState(review)}
            isLast={index === displayedReviews.length - 1}
            expanded={Boolean(reviewUiState.expandedReviews[review.id])}
            onToggleExpand={() => toggleExpandedReview(review.id)}
            enableReadMore={true}
            onVote={handleVote}
            onOpenReportModal={setReportingReview}
          />
        ))}

        <div className={styles.reviewListFooter}>
          {summaryCount > 0 ? (
            <FyButton
              variant="outlined"
              size="large"
              className={styles.viewAllButton}
              ariaLabel="View all reviews"
              onClick={() => dispatchUi({ type: "OPEN_ALL_REVIEWS_MODAL" })}
            >
              VIEW ALL REVIEWS
            </FyButton>
          ) : null}
        </div>
      </div>

      <ReviewModal
        isOpen={uiState.isReviewModalOpen}
        onClose={() => dispatchUi({ type: "CLOSE_REVIEW_MODAL" })}
        onSubmit={async (formData) => {
          await submitReview(formData);
          dispatchUi({ type: "CLOSE_REVIEW_MODAL" });
        }}
        isSubmitting={isSubmitting}
        productName={productName}
        productImage={productImage}
        productUrl={productUrl}
      />

      <Modal
        isOpen={uiState.isAllReviewsModalOpen}
        closeDialog={() => dispatchUi({ type: "CLOSE_ALL_REVIEWS_MODAL" })}
        modalType="center-modal"
        hideHeader={true}
        containerClassName={styles.allReviewsModalContainer}
        bodyClassName={styles.allReviewsModalBody}
      >
        <div className={styles.allReviewsModalContent}>
          <div className={styles.allReviewsModalHeader}>
            <button
              type="button"
              className={styles.allReviewsCloseButton}
              onClick={() => dispatchUi({ type: "CLOSE_ALL_REVIEWS_MODAL" })}
              aria-label="Close all reviews modal"
            >
              <SvgWrapper svgSrc="close" />
            </button>

            <div className={styles.allReviewsHeaderSummary}>
              <div className={styles.allReviewsHeaderTop}>
                <h3 className={styles.allReviewsTitle}>
                  <span className={styles.allReviewsTitleDesktop}>
                    All Reviews
                  </span>
                  <span className={styles.allReviewsTitleMobile}>
                    All Reviews
                  </span>
                </h3>

                <div className={styles.allReviewsRatingBlock}>
                  <div className={styles.allReviewsMobileRatingValue}>
                    {summaryRating.toFixed(1)}
                  </div>
                  <ResponsiveStarRating rating={summaryRating} />
                  <div className={styles.allReviewsMeta}>
                    <span>{summaryRating.toFixed(1)} Stars</span>
                    <span>{summaryCount} Reviews</span>
                  </div>
                </div>
              </div>

              <FyButton
                variant="outlined"
                size="large"
                className={styles.allReviewsWriteButton}
                ariaLabel="Write a review"
                onClick={handleOpenReviewModal}
                disabled={uiState.isCheckingEligibility}
              >
                <span>
                  {uiState.isCheckingEligibility
                    ? "Loading..."
                    : "WRITE A REVIEW"}
                </span>
                <SvgWrapper
                  svgSrc="pencil-icon"
                  className={styles.allReviewsWriteIcon}
                />
              </FyButton>

              <RatingsBreakdown items={ratingsBreakdown} />

              <div className={styles.allReviewsControls}>
                <div className={styles.allReviewsControlItem}>
                  <div className={styles.allReviewsControlLabel}>Sort By</div>
                  <FyDropdownLib
                    label=""
                    placeholder="Sort By"
                    options={SORT_OPTIONS}
                    value={
                      SORT_OPTIONS.find((option) => option.key === sortdd) ||
                      SORT_OPTIONS[0]
                    }
                    onChange={handleSortChange}
                    containerClassName={styles.allReviewsDropdownContainer}
                    buttonClassName={styles.allReviewsDropdownButton}
                  />
                </div>
                <div className={styles.allReviewsControlItem}>
                  <div className={styles.allReviewsControlLabel}>Filter By</div>
                  <FyDropdownLib
                    label=""
                    placeholder="Filter By"
                    options={FILTER_OPTIONS}
                    value={uiState.selectedFilter}
                    onChange={(option) =>
                      dispatchUi({ type: "SET_FILTER", payload: option })
                    }
                    containerClassName={styles.allReviewsDropdownContainer}
                    buttonClassName={styles.allReviewsDropdownButton}
                  />
                </div>
              </div>

              <div className={styles.allReviewsShowingCount}>
                Showing {showingStart}-{showingCount} of {summaryCount} reviews
              </div>
            </div>
          </div>

          <div className={styles.allReviewsModalList}>
            <InfiniteLoader
              isLoading={modalApiLoading}
              hasNext={hasMoreReviews}
              loadMore={handleLoadMoreReviews}
              infiniteLoaderEnabled={uiState.isAllReviewsModalOpen}
            >
              {allReviews.map((review, index) => (
                <ReviewCard
                  key={`${review.id}-${index}`}
                  review={getReviewWithVoteState(review)}
                  isLast={false}
                  expanded={Boolean(reviewUiState.expandedReviews[review.id])}
                  onToggleExpand={() => toggleExpandedReview(review.id)}
                  expandedMode={true}
                  enableReadMore={true}
                  onVote={handleVote}
                  onOpenReportModal={setReportingReview}
                />
              ))}
            </InfiniteLoader>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(reportingReview)}
        closeDialog={() => setReportingReview(null)}
        modalType="center-modal"
        containerClassName={styles.reportAbuseModalContainer}
        bodyClassName={styles.reportAbuseModalBody}
        hideHeader={true}
      >
        <div className={styles.reportAbuseModalContent}>
          <button
            type="button"
            className={styles.reportAbuseCloseButton}
            onClick={() => setReportingReview(null)}
            aria-label="Close report abuse modal"
          >
            <SvgWrapper svgSrc="close" />
          </button>
          <h3 className={styles.reportAbuseModalTitle}>REPORT ABUSE</h3>
          <p className={styles.reportAbuseModalDescription}>
            A few common reasons customers report reviews:
          </p>
          <ul className={styles.reportAbuseModalList}>
            <li>Harassment, profanity</li>
            <li>Spam, advertisement, promotions</li>
            <li>Given in exchange for cash, discounts</li>
          </ul>
          <p className={styles.reportAbuseModalNote}>
            When we get your report, we will check if the review meets our
            community guidelines. If it doesn&apos;t, we&apos;ll remove it.
          </p>
          <div className={styles.reportAbuseModalActions}>
            <FyButton
              size="large"
              className={styles.reportAbuseSubmitButton}
              ariaLabel="Submit report abuse"
              onClick={handleSubmitReportAbuse}
              disabled={isSubmittingReport}
            >
              {isSubmittingReport ? "SUBMITTING..." : "SUBMIT"}
            </FyButton>
          </div>
        </div>
      </Modal>
    </section>
  );
}

export default ReviewsRatings;
