import React, { useCallback } from "react";
import { FDKLink } from "fdk-core/components";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import styles from "./pagination.less";
import { useGlobalTranslation } from "fdk-core/utils";

const Pagination = ({
  current = 1,
  hasPrevious = false,
  hasNext = true,
  pages = [],
  prevPageLink = "",
  nextPageLink = "",
}) => {
  const { t } = useGlobalTranslation("translation");
  const scrollToTop = useCallback(() => {
    if (window) {
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "auto",
        });
      }, 500);
    }
  }, []);

  return (
    <div className={styles.pagination}>
      {hasPrevious && (
        <FDKLink
          to={prevPageLink}
          onClick={scrollToTop}
          aria-label={t("resource.facets.prev")}
        >
          <SvgWrapper className={`${styles.arrowIcon} ${styles.leftArrow}`} svgSrc="arrow-down" />
        </FDKLink>
      )}
      <div className={styles.pageContainer}>
        {pages.map((page) => (
          <FDKLink
            key={page.index}
            className={`${styles.pageBtn} ${current === page.index ? styles.active : ""
              }`}
            to={page.link}
            onClick={scrollToTop}
          >
            {page.index}
          </FDKLink>
        ))}
      </div>
      {hasNext && (
        <FDKLink
          to={nextPageLink}
          onClick={scrollToTop}
          aria-label={t("resource.facets.next")}
        >
          <SvgWrapper className={`${styles.arrowIcon} ${styles.rightArrow}`} svgSrc="arrow-down" />
        </FDKLink>
      )}
    </div>
  );
};

export default Pagination;
