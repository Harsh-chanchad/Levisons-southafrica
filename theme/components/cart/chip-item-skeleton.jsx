import React from "react";
import { Skeleton } from "../core/skeletons";
import styles from "./chip-item-skeleton.less";

const ChipItemSkeleton = () => {
  return (
    <div className={styles.cartItemsListContainer}>
      <div className="flex gap-4 relative pb-4 md:pb-6 border-b border-[#D8D8D8]">
        {/* Image Container */}
        <div className={`${styles.itemImageContainer} w-full h-full lg:max-w-[30%] md:max-w-[26%] max-w-[124px]`}>
          <Skeleton width="100%" aspectRatio={2 / 3} className="rounded" />
        </div>

        {/* Item Details Container */}
        <div className="flex flex-col justify-between w-full">
          <div className={`${styles.eachItemDetailsContainer} flex flex-col md:flex-row items-start justify-between h-full`}>
            {/* Left Column: Product Info */}
            <div className="flex flex-col justify-between h-full">
              {/* Product Name */}
              <div className="flex items-start justify-between flex-col">
                <Skeleton width={200} height={21} className="mb-1" />
                {/* Color/Brand Info */}
                <Skeleton width={120} height={16} className="mt-1" />
              </div>
              {/* Save Button */}
              <Skeleton width={60} height={20} className="mt-2" />
            </div>

            {/* Right Column: Quantity + Price + Remove */}
            <div className="flex w-full gap-0 md:gap-[30px] justify-between md:!justify-end items-start pt-[14px] md:pt-0">
              {/* Quantity Control */}
              <div className="flex items-center">
                <Skeleton width={100} height={36} />
              </div>

              {/* Price + Remove Button */}
              <div className="flex items-center gap-[30px] md:gap-[10px] lg:gap-[30px]">
                {/* Price */}
                <div className="flex flex-col items-end">
                  <Skeleton width={80} height={21} className="pt-[5px]" />
                  <Skeleton width={60} height={16} className="mt-1" />
                </div>
                {/* Remove Button - Desktop */}
                <Skeleton width={24} height={24} className="hidden md:block" />
              </div>
              {/* Remove Button - Mobile */}
              <Skeleton width={24} height={24} className="md:hidden absolute right-0 top-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChipItemSkeleton;
