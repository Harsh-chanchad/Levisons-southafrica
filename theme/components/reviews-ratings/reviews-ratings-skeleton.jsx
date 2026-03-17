import React from "react";
import Skeleton from "../core/skeletons/core/skeleton";
import styles from "./reviews-ratings-skeleton.less";

function ReviewsRatingsSkeleton() {
  return (
    <div className={styles.summarySkeleton}>
      <Skeleton
        type="rectangle"
        width="100%"
        height="100%"
        className={styles.title}
      />

      <div className={styles.starsRow}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton
            key={index}
            type="rectangle"
            width="100%"
            height="100%"
            className={styles.star}
          />
        ))}
      </div>

      <div className={styles.metaRow}>
        <Skeleton
          type="rectangle"
          width="100%"
          height="100%"
          className={styles.metaText}
        />
        <Skeleton
          type="rectangle"
          width="100%"
          height="100%"
          className={styles.metaText}
        />
      </div>

      <Skeleton
        type="rectangle"
        width="100%"
        height="100%"
        className={styles.button}
      />
    </div>
  );
}

export default ReviewsRatingsSkeleton;
