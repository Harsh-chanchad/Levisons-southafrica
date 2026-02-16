import React from "react";
import { Skeleton } from "../../core/skeletons";
import styles from "./chip-item-skeleton.less";

const ChipItemSkeleton = () => {
  return (
    <div className={styles.cartItem}>
      <div className={styles.eachItemContainer}>
        <Skeleton
          width="100%"
          aspectRatio={2 / 3}
          className="customChipSkeleton"
        />
        <div>
          <Skeleton width={50} className="customChipSkeleton" />
          <Skeleton
            width={100}
            className={`${styles.topSpacing} customChipSkeleton`}
          />
          <Skeleton
            width={200}
            className={`${styles.topSpacing} customChipSkeleton`}
          />
          <div className={`${styles.itemWrapper} ${styles.topSpacing}`}>
            <Skeleton width={100} className="customChipSkeleton" />
            <Skeleton width={120} className="customChipSkeleton" />
          </div>
          <div className={`${styles.itemWrapper} ${styles.topSpacing}`}>
            <Skeleton width={40} className="customChipSkeleton" />
            <Skeleton width={30} className="customChipSkeleton" />
            <Skeleton width={50} className="customChipSkeleton" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChipItemSkeleton;
