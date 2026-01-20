import React, { useCallback, useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useLocation, useParams } from "react-router-dom";
import OrdersHeader from "../../components/order/order-header";
import BeneficiaryList from "../../components/order/beneficiary-list";
import ReasonsList from "../../components/order/reasons-list";
import styles from "./styles/profile-shipment-update-page.less";
import useShipmentDetails from "../orders/useShipmentDetails";
import useRefundDetails from "../orders/useRefundDetails";
import { useSnackbar, useThemeConfig } from "../../helper/hooks";
import EmptyState from "../../components/empty-state/empty-state";
import Loader from "../../components/loader/loader";
import ProfileRoot from "../../components/profile/profile-root";
import AddPayment from "../../components/order/add-payment";
import { useNavigate, useGlobalTranslation } from "fdk-core/utils";
import {
  COMPLETE_MEDIA_UPLOAD,
  START_MEDIA_UPLOAD,
} from "../../queries/shipmentQuery";
import CrossContainedIcon from "../../assets/images/cross-contained-black.svg";
import { getGroupedShipmentBags } from "../../helper/utils";

function ProfileShipmentUpdatePage({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const { globalConfig } = useThemeConfig({ fpi });
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const DEFAULT_ERROR_TEXT = t("resource.common.error_message");
  const [updatedQty, setUpdatedQty] = useState(1);
  const [selectedBagId, setSelectedBagId] = useState("");
  const [extraComment, setExtraComment] = useState("");
  const [type, setType] = useState("");
  const [reasonList, setReasonsList] = useState([]);
  const [previewList, setPreviewList] = useState([]);
  const [imageList, setImageList] = useState([]);
  const [accordianlv1, setAccordianlv1] = useState({});
  const [selectedReason, setSelectedReason] = useState({});
  const [selectedBeneficary, setSelectedBeneficary] = useState(null);
  const [showBeneficiariesAccordion, setShowBeneficiariesAccordion] =
    useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [inProgress, setInProgress] = useState(false);
  const [updateError, setUpdateError] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorText, setErrorText] = useState(
    t("resource.common.error_message")
  );
  const [reasonOtherText, setReasonOtherText] = useState("");
  const { showSnackbar } = useSnackbar();
  const {
    isLoading,
    shipmentDetails,
    reasonsList,
    getBagReasons,
    updateShipment,
  } = useShipmentDetails(fpi);
  const { refundDetails, getRefundDetails } = useRefundDetails(fpi);

  const queryParams = new URLSearchParams(location.search);
  const selected_bag_id = queryParams.get("selectedBagId") || "";
  const shipmentIdsFromQuery = queryParams.get("shipmentIds") || "";
  const bagQuantitiesParam = queryParams.get("bagQuantities") || "";

  // Parse selected bag IDs (can be comma-separated)
  const selectedBagIds = useMemo(() => {
    if (!selected_bag_id) return [];
    return selected_bag_id
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
  }, [selected_bag_id]);

  const bagQuantities = useMemo(() => {
    if (!bagQuantitiesParam) return {};
    try {
      return JSON.parse(bagQuantitiesParam);
    } catch (e) {
      console.error("Error parsing bagQuantities:", e);
      return {};
    }
  }, [bagQuantitiesParam]);
  
  // Find which shipment(s) the selected bag IDs belong to
  const currentShipment = useMemo(() => {
    if (!Array.isArray(shipmentDetails) || shipmentDetails.length === 0) {
      return null;
    }
    if (selectedBagIds.length === 0) {
      return shipmentDetails[0];
    }

    for (const shipment of shipmentDetails) {
      if (!shipment?.bags || !Array.isArray(shipment.bags)) continue;

      const bagIdsInShipment = shipment.bags.map((bag) => String(bag.id));
      const hasSelectedBags = selectedBagIds.some((selectedId) =>
        bagIdsInShipment.includes(selectedId)
      );

      if (hasSelectedBags) {
        return shipment;
      }
    }

    return shipmentDetails[0];
  }, [shipmentDetails, selectedBagIds]);

  const shipmentIds = useMemo(() => {
    if (shipmentIdsFromQuery) {
      return shipmentIdsFromQuery;
    }
    const pathParts = location.pathname.split("/profile/orders/shipment/");
    if (pathParts.length > 1) {
      const shipmentIdsFromPath = pathParts[1].split("/")[0].split("?")[0];
      if (shipmentIdsFromPath) {
        return shipmentIdsFromPath;
      }
    }
    if (Array.isArray(shipmentDetails) && shipmentDetails.length > 0) {
      return shipmentDetails
        .map((s) => s.shipment_id)
        .filter(Boolean)
        .join(",");
    }
    return "";
  }, [shipmentIdsFromQuery, shipmentDetails, location.pathname]);

  const updateType = (cancelBtn) => {
    if (currentShipment) {
      if (currentShipment?.can_cancel) {
        if (cancelBtn === "cancelBtn") {
          return t("resource.facets.cancel");
        } else {
          return "your cancellation";
        }
      } else if (currentShipment?.can_return) {
        if (cancelBtn === "cancelBtn") {
          return t("resource.facets.return");
        } else {
          return t("resource.profile.return_request");
        }
      }
      return "";
    }
    return "";
  };

  useEffect(() => {
    if (
      currentShipment?.shipment_id &&
      currentShipment?.order_id &&
      selected_bag_id
    ) {
      const bagIdForReasons =
        selectedBagIds.length > 0 ? selectedBagIds[0] : selected_bag_id;
      getBagReasons({
        shipmentId: currentShipment.shipment_id,
        bagId: bagIdForReasons,
      });
      getRefundDetails(currentShipment.order_id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentShipment?.shipment_id,
    currentShipment?.order_id,
    selected_bag_id,
    selectedBagIds,
  ]);

  useEffect(() => {
    if (reasonsList && reasonsList.reasons) {
      setAccordianlv1({
        0: reasonsList.reasons,
      });
    }
    return () => {};
  }, [reasonsList]);

  useEffect(() => {
    if (Object.keys(selectedReason).length > 0) {
      const lastKey =
        Object.keys(selectedReason)[Object.keys(selectedReason).length - 1];
      const selectedReasonText =
        selectedReason[lastKey]?.reason_other_text || "";
      setReasonOtherText(selectedReasonText);
    }
  }, [selectedReason]);

  const { bags, bundleGroups, bundleGroupArticles } = useMemo(() => {
    return getGroupedShipmentBags(currentShipment?.bags, {
      isPartialCheck: params?.type === "return",
    });
  }, [currentShipment?.bags, params?.type]);

  const getBag = useMemo(() => {
    if (!bags) {
      return [];
    }

    const foundBags = [];
    const processedBagIds = new Set();

    for (const selectedBagId of selectedBagIds) {
      const selectedIdNum = Number(selectedBagId);
      if (isNaN(selectedIdNum)) continue;

      if (processedBagIds.has(selectedBagId)) continue;
      processedBagIds.add(selectedBagId);

      let matchedBag = null;
      let isBundle = false;

      for (const [groupId, groupBags] of Object.entries(bundleGroups || {})) {
        const groupArr = Array.isArray(groupBags) ? groupBags : [];
        matchedBag = groupArr.find((b) => b?.id === selectedIdNum);
        if (matchedBag) {
          const baseBag =
            groupArr.find((b) => b?.bundle_details?.is_base) || matchedBag;
          foundBags.push({
            ...baseBag,
            bag_ids: [selectedBagId],
          });
          isBundle = true;
          break;
        }
      }

      if (!isBundle) {
        const directMatch = bags.find((b) => b.id === selectedIdNum);
        if (directMatch) {
          foundBags.push({
            ...directMatch,
            bag_ids: [selectedBagId],
          });
        }
      }
    }

    return foundBags;
  }, [bags, bundleGroups, selectedBagIds]);

  // useEffect(() => {
  //   const item = getBag?.[0];
  //   if (item) {
  //     if (
  //       item.bundle_details?.bundle_group_id &&
  //       bundleGroups[item.bundle_details.bundle_group_id]
  //     ) {
  //       setUpdatedQty(item.bundle_details.bundle_count);
  //     } else {
  //       setUpdatedQty(item.quantity);
  //     }
  //   }
  // }, [getBag]);

  const updatedQuantity = (qty) => {
    setUpdatedQty(qty);
  };

  const onDontUpdate = async () => {
    if (shipmentIds) {
      navigate(`/profile/orders/shipment/${shipmentIds}`);
    } else {
      navigate(`/profile/orders`);
    }
  };
  const showimg = () => {
    return (
      selectedReason[selectLast()]?.reasons?.length === 0 &&
      getStatusForUpdate() === "return_pre_qc"
    );
  };

  const selectLast = () => {
    return Object.keys(selectedReason)[Object.keys(selectedReason).length - 1];
  };
  const getStatusForUpdate = () => {
    if (currentShipment?.can_cancel) {
      return "cancelled_customer";
    } else if (currentShipment?.can_return) {
      return selectedReason?.[selectLast()]?.qc_type?.includes?.("pre_qc")
        ? "return_pre_qc"
        : "return_initiated";
    }
  };
  const onReasonChange = (reason, idx) => {
    const listObj = deleteNext(accordianlv1, idx);
    if (reason?.reasons?.length > 0) {
      setAccordianlv1({
        ...listObj,
        [+idx + 1]: reason.reasons,
      });
    } else {
      setAccordianlv1({ ...listObj });
    }
    const selectObj = deleteNext(selectedReason, idx);

    setSelectedReason({
      ...selectObj,
      [+idx]: reason,
    });
  };

  const onOtherReason = (event, i) => {
    setSelectedReason((prev) => ({
      ...prev,
      [i]: {
        ...prev[i],
        reason_other_text: event,
      },
    }));
  };
  const beneficiaryError = () => {
    return refundDetails?.user_beneficiaries_detail?.beneficiaries?.length > 0
      ? t("resource.profile.select_one_refund_option")
      : t("resource.profile.add_payment_method");
  };
  const showSuccess = (type) => {
    if (type === "payment" && currentShipment?.order_id) {
      getRefundDetails(currentShipment.order_id);
    } else if (type === "refund") {
      redirectToOrders();
    }
    setType(type);
  };
  const getBeneficiaryDetails = () => {
    if (currentShipment?.order_id) {
      getRefundDetails(currentShipment.order_id);
    }
  };
  const onBeneficiariesChange = (beneficiary) => {
    setSelectedBeneficary(beneficiary);
  };

  const deleteNext = (obj, idx) => {
    const select = { ...obj };
    for (const key in select) {
      if (+key > +idx) {
        delete select[key];
      }
    }
    return select;
  };
  const buttondisable = useMemo(() => {
    const currentReason = selectedReason[selectLast()];
    if (
      currentReason?.meta?.remark_required &&
      !currentReason?.reason_other_text?.trim()
    ) {
      return true;
    }
    return currentShipment?.can_cancel
      ? !(selectLast() && !selectedReason[selectLast()].reasons?.length > 0)
      : !(
          selectLast() &&
          !selectedReason[selectLast()].reasons?.length > 0 &&
          (showimg() ? imageList.length > 0 : true)
        );
  }, [currentShipment, selectedReason, imageList]);

  const getUpdatedBagsList = () => {
    const arrBags = [];

    // for (let i = 0; i < getBag.length; i++) {
    //   if (refs?.current[i]?.getUpdatedBags())
    //     arrBags = arrBags.concat(refs?.current[i]?.getUpdatedBags());
    // }
    return arrBags;
  };
  const getProductDetails = () => {
    if (!getBag || getBag.length === 0) {
      return [];
    }

    const bag = getBag[0];
    // Handle bundle case - bundles are complex, so handle first bag's bundle if it exists
    if (
      bag?.bundle_details?.bundle_group_id &&
      bundleGroups[bag.bundle_details.bundle_group_id]
    ) {
      const bagId = String(bag.id || bag.bag_ids?.[0] || "");
      const bundleReturnQty = bagQuantities[bagId] || updatedQty || 1;
      const bundleBags = bundleGroups[bag.bundle_details.bundle_group_id];
      const bundleUniqueArticles = [
        ...(bundleGroupArticles?.[bag.bundle_details.bundle_group_id] || []),
      ];
      const articleReturnQuantity = bundleUniqueArticles.reduce(
        (acc, article) => {
          if (
            article?.bundle_details?.article_bundle_id &&
            article?.bundle_details?.bundle_article_quantity
          ) {
            acc.set(
              article.bundle_details.article_bundle_id,
              article.bundle_details.bundle_article_quantity * bundleReturnQty
            );
          }
          return acc;
        },
        new Map()
      );
      const returnBags = [];
      for (const bagItem of bundleBags) {
        if (
          bagItem?.bundle_details?.article_bundle_id &&
          articleReturnQuantity.has(bagItem.bundle_details.article_bundle_id)
        ) {
          const { bundle_details, line_number, seller_identifier, quantity } =
            bagItem;
          const returnQty = articleReturnQuantity.get(
            bundle_details.article_bundle_id
          );
          const remainQty = returnQty - quantity;
          if (remainQty >= 0) {
            articleReturnQuantity.set(
              bundle_details.article_bundle_id,
              remainQty
            );
            returnBags.push({
              quantity,
              line_number,
              identifier: seller_identifier,
            });
          } else {
            returnBags.push({
              quantity: returnQty,
              line_number,
              identifier: seller_identifier,
            });
            articleReturnQuantity.delete(bundle_details.article_bundle_id);
          }
        }
        if (!articleReturnQuantity.size) break;
      }
      return returnBags;
    }

    const productsArr = getBag.map((bagItem) => {
      const bagId = String(bagItem.id || bagItem.bag_ids?.[0] || "");
      const quantity = bagQuantities[bagId] || updatedQty || 1;
      
      return {
        quantity,
        line_number: bagItem.line_number,
        identifier: bagItem.seller_identifier,
      };
    });

    return productsArr;
  };

  const getUpdateConfigParams = (reason, cdn_urls) => {
    const getProducts = getProductDetails();

    const finalReasons = getProducts.map(() => ({
      data: {
        reason_id: reason[selectLast()]?.id,
        reason_text: reason[selectLast()]?.reason_other_text || reasonOtherText,
      },
      filters: getProducts,
    }));

    if (currentShipment?.can_cancel) {
      return {
        shipmentId: currentShipment?.shipment_id,
        updateShipmentStatusRequestInput: {
          force_transition: true,

          statuses: [
            {
              shipments: [
                {
                  identifier: currentShipment?.shipment_id,
                  products: getProducts,
                  reasons: {
                    products: finalReasons,
                  },
                },
              ],
              status: "cancelled_customer",
            },
          ],
        },
        order_id: currentShipment?.order_id,
        products: getProducts,
        selected_reason: { ...reason[selectLast()] },
        // other_reason_text: extraComment,
      };
    } else {
      return {
        shipmentId: currentShipment?.shipment_id,
        updateShipmentStatusRequestInput: {
          force_transition: true,

          statuses: [
            {
              shipments: [
                {
                  data_updates: {
                    products: [
                      {
                        data: {
                          meta: {
                            return_qc_json: {
                              images: cdn_urls,
                              return_reason: { ...reason[selectLast()] },
                            },
                          },
                        },
                      },
                    ],
                  },
                  identifier: currentShipment?.shipment_id,
                  products: getProducts,
                  reasons: {
                    products: finalReasons,
                  },
                },
              ],
              status: getStatusForUpdate(),
            },
          ],
        },
        shimpment_id: currentShipment?.shipment_id,
        order_id: currentShipment?.order_id,
        selected_reason: { ...reason[selectLast()] },
        // other_reason_text: extraComment,
        beneficiary_id: refundDetails?.user_beneficiaries_detail
          ?.show_beneficiary_details
          ? selectedBeneficary?.beneficiary_id
          : "",
        qc_image_urls: cdn_urls,
        products: getProducts,
      };
    }
  };

  const setUpdatedOrders = (obj) => {
    setInProgress(true);
    if (!updateShipment || typeof updateShipment !== "function") {
      console.error("updateShipment is not available");
      setInProgress(false);
      showUpdateErrorText(DEFAULT_ERROR_TEXT);
      return;
    }
    if (currentShipment?.can_cancel) {
      updateShipment(obj, "cancel");
    } else if (currentShipment?.can_return) {
      updateShipment(obj, "return");
    } else {
      const updateType =
        params?.type || (currentShipment?.can_cancel ? "cancel" : "return");
      if (updateType) {
        updateShipment(obj, updateType);
      } else {
        console.error(
          "Cannot determine update type. currentShipment:",
          currentShipment,
          "params:",
          params
        );
        setInProgress(false);
        showUpdateErrorText(DEFAULT_ERROR_TEXT);
      }
    }
  };
  const redirectToOrders = () => {
    navigate(`/profile/orders?selected_date_filter=730`);
  };
  const showUpdateErrorText = (text) => {
    setConfirmReturn(false);
    setUpdateError(true);
    setInProgress(false);
    window.scrollTo(0, 0);
    if (text) {
      showSnackbar(text.toString(), "error");
    } else {
      showSnackbar(DEFAULT_ERROR_TEXT, "error");
    }
  };
  const onUpdate = async () => {
    let cdnUrls = [];

    if (getStatusForUpdate() === "return_pre_qc") {
      const images = imageList.filter((item) =>
        ["image/png", "image/jpg", "image/jpeg"].includes(item.type)
      );
      const videos = imageList.filter((item) =>
        ["video/quicktime", "video/mp4"].includes(item.type)
      );
      if (images.length > 4)
        return showUpdateErrorText(
          t("resource.profile.max_4_images_allowed_upload")
        );
      if (videos.length > 1)
        return showUpdateErrorText(
          t("resource.profile.max_1_video_allowed_upload")
        );
      if (images.length < 2)
        return showUpdateErrorText(
          t("resource.profile.min_2_images_required_upload")
        );

      const filesizecheck = images.every((item) => item.size / 1000 < 5000);

      if (!filesizecheck)
        return showUpdateErrorText(t("resource.profile.image_size_max_5mb"));
      if (videos?.length) {
        const filesizecheckvideo = videos.every(
          (item) => item.size / 1000 < 25000
        );

        if (!filesizecheckvideo)
          return showUpdateErrorText(t("resource.profile.video_size_max_25mb"));
      }

      const filetype = imageList.every((item) =>
        [
          "image/png",
          "image/jpg",
          "image/jpeg",
          "video/quicktime",
          "video/mp4",
        ].includes(item.type)
      );
      if (!filetype)
        return showUpdateErrorText(
          t("resource.profile.valid_file_formats_required")
        );
    }

    // if (!confirmReturn) {
    //   setConfirmReturn(true);
    //   return;
    // }
    if (getStatusForUpdate() === "return_pre_qc") {
      setInProgress(true);
      const startUploadResponse = await Promise.all(
        imageList.map((item) => {
          return fpi.executeGQL(START_MEDIA_UPLOAD, {
            startUploadReqInput: {
              file_name: item.name,
              content_type: item.type,
              size: item.size,
            },
            namespace: "misc",
          });
        })
      );

      await Promise.all(
        startUploadResponse.map((mediaObj, index) => {
          const item = mediaObj.data?.startUpload || {};

          return fetch(item.upload?.url, {
            method: item.method,
            body: imageList[index].file,
            headers: {
              "Content-Type": item.content_type,
            },
          });
        })
      );

      const completeUploadResponse = await Promise.all(
        startUploadResponse.map((mediaObj) => {
          const item = mediaObj.data?.startUpload || {};

          return fpi.executeGQL(COMPLETE_MEDIA_UPLOAD, {
            completeUploadReqInput: {
              file_name: item.file_name,
              file_path: item.file_path,
              content_type: item.content_type,
              method: item.method,
              namespace: item.namespace,
              operation: item.operation,
              size: item.size,
              upload: item.upload,
            },
            namespace: "misc", // Storage location
          });
        })
      );

      setInProgress(false);
      cdnUrls = completeUploadResponse.map((item) => {
        return { desc: "", url: item.data?.completeUpload?.cdn?.url };
      });
    }

    const reason = selectedReason;
    // let updateBags = getUpdatedBagsList();
    // if (updateBags.length === 0) {
    //   return showUpdateErrorText("No Items to return");
    // } else
    if (
      reason[0]?.display_name === "Others" &&
      reason[0]?.reason_other_text?.length <= 0
    ) {
      return showUpdateErrorText(
        t("resource.profile.write_reason_for_cancellation")
      );
    } else if (!reason) {
      return showUpdateErrorText(t("resource.profile.select_one_reason_below"));
    } else if (
      !selectedBeneficary &&
      currentShipment?.can_return &&
      currentShipment?.beneficiary_details &&
      refundDetails?.user_beneficiaries_detail?.show_beneficiary_details
    ) {
      return showUpdateErrorText(beneficiaryError());
    }

    const config = getUpdateConfigParams(reason, cdnUrls);
    setUpdatedOrders(config);
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);

    if (!files?.length) return;

    let showFileExistError = false;

    const newFiles = files
      .map((file) => {
        const fileExists = imageList.some(
          (uploadedFile) => uploadedFile.name === file.name
        );

        if (fileExists) {
          showFileExistError = true;
          return null;
        }

        return {
          id: Date.now() + file.name, // Unique ID for each file
          name: file.name,
          type: file.type,
          size: file.size,
          preview: URL.createObjectURL(file),
          file,
        };
      })
      .filter((file) => file);

    setImageList((prevList) => [...prevList, ...newFiles]);

    if (showFileExistError) {
      showSnackbar("File already exists", "error");
    }

    event.target.value = null;
  };

  const handleRemoveFile = (id) => {
    // Revoke URL for the removed file to free memory
    const removedFile = imageList.find((file) => file.id === id);
    if (removedFile) URL.revokeObjectURL(removedFile.preview);

    setImageList((prevList) => prevList.filter((file) => file.id !== id));
  };

  return (
    <ProfileRoot fpi={fpi}>
      {isLoading ? (
        <Loader />
      ) : (
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { duration: 0.5 } },
          }}
          initial="hidden"
          animate="visible"
          className="basePageContainer"
        >
          {(!Array.isArray(shipmentDetails) ||
            shipmentDetails.length === 0 ||
            !currentShipment) && (
            <div className={`${styles.error} ${styles.shipment}`}>
              <EmptyState></EmptyState>
            </div>
          )}
          {currentShipment && (
            <div className={` ${styles.shipment}`}>
              {/* <OrdersHeader
                flag={true}
                title={`${updateType()}`}
              ></OrdersHeader> */}
              <div className={`${styles.reasonsList}`}>
                {Object.values(accordianlv1).map((item, i) => (
                  <div className={`${styles.reasonItem}`} key={i}>
                    <OrdersHeader
                      flag={true}
                      className={`${styles.refundTitle}`}
                      customClassName={`${styles.unsetPadding}`}
                      title={
                        i === 0
                          ? `${t("resource.profile.reason_for")} ${updateType()?.toLowerCase()}`
                          : t("resource.profile.more_details")
                      }
                    ></OrdersHeader>
                    <ReasonsList
                      reasons={item}
                      change={(e) => onReasonChange(e, i)}
                      selectedReason={selectedReason[i]}
                      otherReason={(e) => onOtherReason(e, i)}
                    ></ReasonsList>
                  </div>
                ))}

                <div className={`${styles.divider}`}></div>
                {currentShipment?.beneficiary_details &&
                  currentShipment?.can_return &&
                  refundDetails?.user_beneficiaries_detail
                    ?.show_beneficiary_details && (
                    <div>
                      <div className={styles.refundOption}>
                        {t("resource.profile.select_refund_option")}
                      </div>
                      {/* <ukt-accordion> */}
                      <div>
                        <BeneficiaryList
                          className={`${styles.beneficiaryList}`}
                          beneficiaries={
                            refundDetails?.user_beneficiaries_detail
                              ?.beneficiaries || []
                          }
                          change={onBeneficiariesChange}
                          selectedBeneficiary={selectedBeneficary}
                        ></BeneficiaryList>
                        <AddPayment
                          shipment={currentShipment}
                          fpi={fpi}
                          getBeneficiaryDetails={getBeneficiaryDetails}
                        ></AddPayment>
                      </div>
                      {/* // </ukt-accordion> */}
                      {/* {selectedBeneficary && (
                    <BeneficiaryItem
                      beneficiary={selectedBeneficary}
                      selectedBeneficiary={selectedBeneficary}
                    ></BeneficiaryItem>
                  )} */}
                    </div>
                  )}

                {currentShipment?.beneficiary_details &&
                  currentShipment?.can_return &&
                  refundDetails?.user_beneficiaries_detail
                    ?.show_beneficiary_details && (
                    <div className={`${styles.divider}`}></div>
                  )}

                {/* Comments (Optional) section - always visible */}
                <div className={`${styles.commentsSection}`}>
                  <div className={`${styles.commentsLabel}`}>
                    {t("resource.common.comments")}{" "}
                    <span>({t("resource.common.optional")})</span>
                  </div>
                  <div className={`${styles.textareaWrapper}`}>
                    <textarea
                      className={`${styles.commentsTextarea}`}
                      placeholder={"Enter your reason"}
                      value={
                        Object.keys(selectedReason).length > 0
                          ? selectedReason[selectLast()]?.reason_other_text ||
                            ""
                          : reasonOtherText
                      }
                      onChange={(e) => {
                        const value = e.target.value?.slice(0, 500) || "";
                        setReasonOtherText(value);
                        if (Object.keys(selectedReason).length > 0) {
                          const lastKey = selectLast();
                          onOtherReason(value, lastKey);
                        }
                      }}
                      rows={5}
                      maxLength={500}
                    ></textarea>
                    <span className={`${styles.charCount}`}>
                      {
                        (Object.keys(selectedReason).length > 0
                          ? selectedReason[selectLast()]?.reason_other_text ||
                            ""
                          : reasonOtherText
                        ).length
                      }
                      /500
                    </span>
                  </div>
                </div>
              </div>

              {showimg() && (
                <div className={`${styles.cancelimg}`}>
                  <div className={`${styles.header} ${styles.boldmd}`}>
                    {t("resource.profile.add_product_images")}
                  </div>
                  <div className={`${styles.addPhoto} ${styles.boldmd}`}>
                    {/* <SvgWrapper svgSrc="add-photo" /> */}
                    <label className={`${styles.addImg}`} htmlFor="my-file">
                      {t("resource.profile.add_images_videos")}
                      <input
                        type="file"
                        accept="video/*, image/*"
                        multiple="multiple"
                        onChange={handleFileUpload}
                        className={`${styles.formControlFile}`}
                        id="my-file"
                      />
                    </label>

                    <ul className={styles.fileList}>
                      {imageList.map((file) => (
                        <li key={file.id} className={styles.fileItem}>
                          {file.type.includes("image") ? (
                            <img
                              className={styles.uploadedImage}
                              src={file.preview}
                              alt={file.name}
                            />
                          ) : (
                            <video
                              className={styles.uploadedImage}
                              src={file.preview}
                            />
                          )}
                          <span
                            className={styles.cancel}
                            onClick={() => handleRemoveFile(file.id)}
                          >
                            <CrossContainedIcon />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`${styles.makesure}`}>
                    {t("resource.profile.ensure_product_tag_visible")}
                  </div>
                  <div className={`${styles.accept}`}>
                    {t("resource.profile.accepted_image_formats_and_size")}
                  </div>
                  <div className={`${styles.accept}`}>
                    {t("resource.profile.accepted_video_formats_and_size")}
                  </div>
                  {previewList.length > 0 && (
                    <div className={`${styles.previewImg}`}>
                      {previewList?.map((item, index) => (
                        <div key={index}>
                          <span></span>
                          {item.includes("data:video") && (
                            <video
                              width="120px"
                              height="120px"
                              muted
                              autoPlay
                              loop
                            >
                              <source src="item" type="video/quicktime" />
                              <source src="item" type="video/mp4" />
                            </video>
                          )}
                          <div onClick="removeImg(index)">
                            {/* <SvgWrapper
                              svgSrc="close-photo"
                              className={`${styles.svg}`}
                            /> */}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* <div className={`${styles.divider}`}></div> */}
              {/* <div className={`${styles.textarea}`}>
                <div>
                  {t("resource.common.comments")}{" "}
                  <span>({t("resource.common.optional")})</span>
                </div>
                <textarea
                  placeholder={t("resource.common.enter_reason")}
                  value={extraComment}
                  onChange={(e) =>
                    setExtraComment(e.target.value.slice(0, 1000))
                  }
                ></textarea>
              </div> */}
              <div className={`${styles.btndiv}`}>
                <div className={`${styles.updateBtns}`}>
                  <button
                    type="button"
                    className={`${styles.commonBtn} ${styles.cancelBtn}`}
                    onClick={onDontUpdate}
                  >
                    {"No"}
                  </button>
                  <button
                    type="button"
                    className={`${styles.commonBtn} ${styles.btn}`}
                    disabled={buttondisable}
                    onClick={() => onUpdate()}
                  >
                    {"Yes"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </ProfileRoot>
  );
}

export default ProfileShipmentUpdatePage;
