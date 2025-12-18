import React, { useState, useEffect, Suspense } from "react";
import PropTypes from "prop-types";
import styles from "./size-guide.less";
import FyHTMLRenderer from "../../../components/core/fy-html-renderer/fy-html-renderer";
import "@gofynd/theme-template/components/core/modal/modal.css";
import { FDKLink } from "fdk-core/components";
import { useGlobalTranslation } from "fdk-core/utils";
import CloseBoldIcon from "../../../assets/images/close-bold.svg";
import { useMobile } from "../../../helper/hooks/useMobile";
const Modal = React.lazy(
  () => import("@gofynd/theme-template/components/core/modal/modal")
);
function SizeGuide({ isOpen, productMeta, onCloseDialog }) {
  const { t } = useGlobalTranslation("translation");
  const isMobile = useMobile();
  const [previewSelectedMetric, setPreviewSelectedMetric] = useState("cm");
  const [selectedMetric, setSelectedMetric] = useState("cm");
  const [touched, setTouched] = useState(false);

  const values = {
    in: t("resource.product.inch"),
    cm: t("resource.product.cm"),
  };

  const headers = Object.entries(productMeta?.size_chart?.headers ?? {}).filter(
    ([key, val]) => !key?.includes("__") && val !== null
  );

  useEffect(() => {
    if (productMeta?.size_chart?.unit) {
      setPreviewSelectedMetric(productMeta?.size_chart.unit);
      setSelectedMetric(productMeta?.size_chart.unit);
    }
  }, [productMeta]);

  const changeSelectedMetric = (val) => {
    setPreviewSelectedMetric(val);

    if (selectedMetric === val) {
      setTouched(false);
    } else {
      setTouched(true);
    }
  };

  const isSizeChartAvailable = () => {
    const sizeChartHeader = productMeta?.size_chart?.headers || {};
    return Object.keys(sizeChartHeader).length > 0;
  };

  const convertMetrics = (val) => {
    if (previewSelectedMetric === "cm" && touched) {
      let finalVal = "";
      val = val.split("-");
      for (let i = 0; i < val.length; i += 1) {
        if (i !== 0 && i < val.length) {
          finalVal += "-";
        }
        if (!Number.isNaN(Number(val[i]))) {
          finalVal += (Number(val[i]) * 2.54).toFixed(1); // inches to cm
        } else {
          finalVal += val[i];
        }
      }
      return finalVal;
    }

    if (previewSelectedMetric === "in" && touched) {
      let finalVal = "";
      val = val.split("-");
      for (let i = 0; i < val.length; i += 1) {
        if (i !== 0 && i < val.length) {
          finalVal += "-";
        }
        if (!Number.isNaN(Number(val[i]))) {
          finalVal += (Number(val[i]) / 2.54).toFixed(1); // cm to inches
        } else {
          finalVal += val[i];
        }
      }
      return finalVal;
    }

    return val;
  };

  return (
    <Suspense fallback={<div />}>
      <Modal
        modalType={isMobile ? "" : "center-modal"}
        isOpen={isOpen}
        title=""
        hideHeader
        closeDialog={(e) => onCloseDialog(e)}
        containerClassName={styles.sizeGuideModalContainer}
        bodyClassName={styles.sizeContainer}
      >
        {/* Custom Header with Title and Close Icon */}
        <div className={styles.customHeader}>
          {productMeta?.size_chart?.title && (
            <h4 className="font-tenorsans text-[17px] font-bold leading-[19.5px] md:text-[18px] md:leading-[24.75px] tracking-normal text-[#000000]">{productMeta?.size_chart?.title}</h4>
          )}
          <button
            type="button"
            className={styles.closeButton}
            onClick={(e) => onCloseDialog(e)}
          >
            <CloseBoldIcon />
          </button>
        </div>

        {/* Body */}
        <div className={styles.sidebarBody}>
          {/* Left Container */}
          <div className={styles.leftContainer}>
            {/* Button Group */}
            {isSizeChartAvailable() && (
              <div className={styles.btnGroup}>
                <div className={styles.description}>
                  The measurements on the size chart are body measurements. Find
                  your correct size in the chart below. Scroll horizontally to
                  see more sizes.
                </div>
                <div className={styles.btnContainer}>
                  {Object.entries(values)?.map(([key, val]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        changeSelectedMetric(key);
                      }}
                      className={`h5 ${styles.unitBtn} ${styles.fontBody} ${previewSelectedMetric === key
                        ? styles.unitBtnSelected
                        : ""
                        }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Size Description */}
            {productMeta?.size_chart &&
              productMeta?.size_chart?.description && (
                <div className={styles.sizeDesc}>
                  <FyHTMLRenderer
                    htmlContent={productMeta?.size_chart?.description}
                  />
                </div>
              )}

            {isSizeChartAvailable() && (
              <div className={styles.sizeInfo}>
                <table className={styles.sizeTable}>
                  <thead>
                    <tr>
                      {headers?.map(
                        ([key, val]) =>
                          val !== null && (
                            <th
                              key={`column${key}`}
                              className={`${styles.sizeHeader}`}
                            >
                              {val?.value}
                            </th>
                          )
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {productMeta?.size_chart?.sizes?.map((row, index) => (
                      <tr key={`row_${index}`} className={styles.sizeRow}>
                        {Object.entries(row)
                          .filter(
                            ([key, val]) => !key?.includes("__") && val !== null
                          )
                          ?.map(([key, val], index2) => (
                            <td
                              key={`cell_${key}`}
                              className={`captionNormal ${styles.sizeCell}`}
                            >
                              {headers[index2][1]?.convertable
                                ? convertMetrics(val)
                                : val}
                            </td>
                          ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!isSizeChartAvailable() && (
              <div className={styles.notAvailable}>
                <h3 className={`${styles.fontHeader} fontHeader`}>
                  {t("resource.common.size_not_available_info_heading")}
                </h3>
                <p className="fontBody">
                  {" "}
                  {t("resource.common.size_not_available_info_description")}
                </p>
                <FDKLink to="/contact-us" target="_blank">
                  <button
                    type="button"
                    className={`${styles.contactUs} ${styles.btnPrimary} ${styles.fontBody}`}
                  >
                    {t("resource.common.contact_us_caps")}
                  </button>
                </FDKLink>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </Suspense>
  );
}

SizeGuide.propTypes = {
  isOpen: PropTypes.bool,
  productMeta: PropTypes.shape({
    sizeChart: PropTypes.shape({
      unit: PropTypes.string,
    }),
  }),
  onCloseDialog: PropTypes.func,
};

export default SizeGuide;
