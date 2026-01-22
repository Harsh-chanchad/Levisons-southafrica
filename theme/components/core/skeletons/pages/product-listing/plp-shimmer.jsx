import React from "react";
import ProductCardSkeleton from "./product-card-skeleton";
import Skeleton from "../../core/skeleton";
import plpStyles from "../../../../../styles/product-listing.less";

function PLPShimmer({
  gridDesktop = 3,
  gridTablet = 3,
  gridMobile = 2,
  showFilters = true,
  showSortBy = true,
  showPagination = true,
  productCount = 12,
  className = "",
  isFilterSidebarOpen = false,
}) {
  
  const renderProductGrid = () => {
    return Array.from({ length: productCount }, (_, index) => (
      <ProductCardSkeleton
        key={index}
        aspectRatio={1}
        showWishlist={true}
        showSaleTag={Math.random() > 0.7} // Randomly show sale tags
        showAddToCart={false}
      />
    ));
  };

  return (
    <div className={`${plpStyles.plpWrapper} ${className}`}>
      {/* Title Section */}
      <div className="flex justify-center items-center w-full md:pt-[37px] md:pb-[1.5px] pt-[22px] pb-[1.5px]">
        <Skeleton width="200px" height={32} borderRadius={4} className="md:hidden" />
        <Skeleton width="300px" height={40} borderRadius={4} className="hidden md:block" />
      </div>

      {/* Main Content Wrapper */}
      <div className={`${plpStyles.contentWrapper} ${isFilterSidebarOpen ? plpStyles.filterSidebarOpen : ""}`}>
        {/* Right Header - Filter, Product Count, Sort */}
        <div className={`${plpStyles.rightHeader} flex justify-between items-center lg:py-5`}>
          {/* Filter Button - Order: 2 on mobile, 1 on desktop */}
          <div className="flex items-center gap-[24px] order-2 lg:order-1 lg:justify-start justify-end max-w-[50%] lg:max-w-full py-[12px] px-[16px] lg:px-0 lg:py-0 w-full lg:w-fit">
            <div className="flex items-center gap-[10px] cursor-pointer flex-row-reverse lg:flex-row w-full lg:w-fit sm:justify-start justify-between lg:justify-start">
              <div className="flex justify-center items-center">
                <Skeleton width={20} height={20} borderRadius={4} />
              </div>
              <Skeleton width="60px" height={20} borderRadius={4} className="block lg:hidden" />
              <Skeleton width="50px" height={20} borderRadius={4} className="hidden lg:block" />
            </div>
          </div>

          {/* Product Count - Hidden on mobile, Order: 2 on desktop */}
          <div className="hidden lg:block order-3 lg:order-2">
            <Skeleton width="100px" height={20} borderRadius={4} />
          </div>

          {/* Sort - Order: 1 on mobile, 3 on desktop */}
          <div className={`${plpStyles.headerRight} ${plpStyles.sortWrapper} flex items-center order-1 lg:order-3 lg:justify-end justify-start py-[12px] px-[16px] lg:px-0 lg:py-0 max-w-[50%] lg:max-w-full`}>
            {showSortBy && (
              <Skeleton width="150px" height={40} borderRadius={4} />
            )}
          </div>
        </div>

        <div className={plpStyles.right}>
          {/* Filter Sidebar - Desktop only when open */}
          {showFilters && isFilterSidebarOpen && (
            <div className="flex-col max-w-[22.5%] pr-4 w-full hidden lg:flex lg:mr-[16px]">
              {/* Filter Tags Container */}
              <div className={`pb-[28px]`}>
                <div className="flex flex-wrap gap-2 mb-4">
                  {Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} width="80px" height={32} borderRadius={16} />
                  ))}
                </div>
              </div>

              {/* Filter Items */}
              {Array.from({ length: 5 }, (_, idx) => (
                <div key={idx} className="mb-6">
                  <Skeleton width="120px" height={20} borderRadius={4} className="mb-4" />
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 4 }, (_, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <Skeleton width={16} height={16} borderRadius="50%" />
                        <Skeleton width="100px" height={16} borderRadius={4} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Mobile Header - Product Count and Grid View Controls */}
          <div className={plpStyles.mobileHeader}>
            <div className={plpStyles.headerLeft}>
              <Skeleton width="100px" height={20} borderRadius={4} />
            </div>
            <div className={plpStyles.headerRight}>
              {/* Mobile Grid View Button */}
              <div className={`${plpStyles.colIconBtn} ${plpStyles.mobile} ${plpStyles.active}`}>
                <Skeleton width={20} height={20} borderRadius={2} />
              </div>
              {/* Tablet Grid View Button */}
              <div className={`${plpStyles.colIconBtn} ${plpStyles.tablet} ${plpStyles.active}`}>
                <Skeleton width={20} height={20} borderRadius={2} />
              </div>
            </div>
          </div>

          {/* Product Grid Container */}
          <div className={plpStyles["plp-container"]}>
            <div
              className={plpStyles.productContainer}
              style={{
                "--desktop-col": gridDesktop,
                "--tablet-col": gridTablet,
                "--mobile-col": gridMobile,
              }}
            >
              {renderProductGrid()}
            </div>

            {/* Pagination Skeleton */}
            {showPagination && (
              <div className={plpStyles.paginationWrapper}>
                <div className="flex gap-2 items-center">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Skeleton
                      key={index}
                      width={40}
                      height={40}
                      borderRadius={6}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PLPShimmer;
