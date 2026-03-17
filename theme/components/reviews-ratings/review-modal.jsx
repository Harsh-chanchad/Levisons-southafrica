import React, { useEffect, useRef, useState } from "react";
import { useFPI } from "fdk-core/utils";
import Modal from "../core/modal/modal";
import FyButton from "../core/fy-button/fy-button";
import FyInput from "../core/fy-input/fy-input";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import { useSnackbar } from "../../helper/hooks";
import {
  START_UPLOAD,
  COMPLETE_UPLOAD,
} from "../../queries/reviewsRatingsQuery.js";
import styles from "./review-modal.less";
import { FDKLink } from "fdk-core/components";

const MAX_FILES = 5;
const MIN_REVIEW_LENGTH = 10;
const MAX_TITLE_LENGTH = 150;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const VALID_FILE_TYPES = ["image/jpeg", "image/png", "image/jpg"];

function getValidationErrors(formState) {
  const errors = {};

  if (!formState.rating) {
    errors.rating = "Please select a rating.";
  }

  if (
    !formState.reviewBody ||
    formState.reviewBody.trim().length < MIN_REVIEW_LENGTH
  ) {
    errors.reviewBody = `Please enter at least ${MIN_REVIEW_LENGTH} characters.`;
  }

  if (!formState.reviewHeading || !formState.reviewHeading.trim()) {
    errors.reviewHeading = "Please enter a review title.";
  } else if (formState.reviewHeading.trim().length > MAX_TITLE_LENGTH) {
    errors.reviewHeading = `Please keep the title within ${MAX_TITLE_LENGTH} characters.`;
  }

  if (typeof formState.recommend !== "boolean") {
    errors.recommend = "Please select if you recommend this product.";
  }

  return errors;
}

function HelperText({ children }) {
  return (
    <div className={styles.helperText}>
      <SvgWrapper svgSrc="info-icon2" className={styles.helperIcon} />
      <span>{children}</span>
    </div>
  );
}

function ReviewModal({
  isOpen = false,
  onClose = () => {},
  onSubmit = () => {},
  isSubmitting = false,
  productName = "",
  productImage = "",
  productUrl = "",
}) {
  const fpi = useFPI();
  const { showSnackbar } = useSnackbar();
  const fileInputRef = useRef(null);
  const [formState, setFormState] = useState({
    rating: 0,
    reviewBody: "",
    reviewHeading: "",
    recommend: null,
    media: [],
  });
  const [errors, setErrors] = useState({});
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFormState({
        rating: 0,
        reviewBody: "",
        reviewHeading: "",
        recommend: null,
        media: [],
      });
      setErrors({});
    }
  }, [isOpen]);

  const updateField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const uploadFile = async (file) => {
    const startPayload = {
      namespace: "misc",
      startUploadReqInput: {
        file_name: file.name,
        content_type: file.type,
        size: file.size,
      },
    };

    const startUploadResponse = await fpi.executeGQL(
      START_UPLOAD,
      startPayload,
    );
    const startUploadData = startUploadResponse?.data?.startUpload;

    if (!startUploadData?.upload?.url) {
      throw new Error("Unable to start media upload.");
    }

    const uploadResponse = await fetch(startUploadData.upload.url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error("Media upload failed.");
    }

    const completePayload = {
      namespace: startUploadData.namespace,
      completeUploadReqInput: {
        file_name: startUploadData.file_name,
        file_path: startUploadData.file_path,
        content_type: startUploadData.content_type,
        method: startUploadData.method,
        namespace: startUploadData.namespace,
        operation: startUploadData.operation,
        size: startUploadData.size,
        tags: startUploadData.tags,
        upload: startUploadData.upload,
      },
    };

    const completeUploadResponse = await fpi.executeGQL(
      COMPLETE_UPLOAD,
      completePayload,
    );
    const uploadedUrl =
      completeUploadResponse?.data?.completeUpload?.cdn?.absolute_url;

    if (!uploadedUrl) {
      throw new Error("Media upload completed without a CDN URL.");
    }

    return {
      url: uploadedUrl,
      type: "image",
      fileName: file.name,
    };
  };

  const handleAddPhotos = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selectedFiles.length) return;

    const remainingSlots = MAX_FILES - formState.media.length;
    if (remainingSlots <= 0) {
      showSnackbar(`You can upload up to ${MAX_FILES} photos only.`, "error");
      return;
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);

    for (const file of filesToUpload) {
      if (!VALID_FILE_TYPES.includes(file.type)) {
        showSnackbar(
          "Invalid file type. Please upload a JPEG or PNG image.",
          "error",
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        showSnackbar(
          "File size exceeds 5 MB. Please upload a smaller image.",
          "error",
        );
        return;
      }
    }

    setIsUploadingMedia(true);

    try {
      const uploadedFiles = await Promise.all(filesToUpload.map(uploadFile));

      setFormState((prev) => ({
        ...prev,
        media: [...prev.media, ...uploadedFiles].slice(0, MAX_FILES),
      }));

      setErrors((prev) => {
        if (!prev.media) return prev;
        const next = { ...prev };
        delete next.media;
        return next;
      });

      showSnackbar("Photo uploaded successfully.", "success");
    } catch (error) {
      showSnackbar(error?.message || "Unable to upload photo.", "error");
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleRemoveMedia = (fileName) => {
    setFormState((prev) => ({
      ...prev,
      media: prev.media.filter(
        (file) => (file?.fileName || file?.name) !== fileName,
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = getValidationErrors(formState);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    await onSubmit({
      rating: formState.rating,
      reviewBody: formState.reviewBody.trim(),
      reviewHeading: formState.reviewHeading.trim(),
      recommend: formState.recommend,
      media: formState.media,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      closeDialog={onClose}
      hideHeader={true}
      modalType="center-modal"
      containerClassName={styles.modalContainer}
      bodyClassName={styles.modalBody}
    >
      <div className={styles.modalContent}>
        <div className={styles.productStrip}>
          {productUrl ? (
            <FDKLink to={productUrl} className={styles.productLink}>
              <div className={styles.productThumb}>
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName}
                    className={styles.productThumbImage}
                  />
                ) : null}
              </div>
              <h3 className={styles.productName}>{productName}</h3>
            </FDKLink>
          ) : (
            <>
              <div className={styles.productThumb}>
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName}
                    className={styles.productThumbImage}
                  />
                ) : null}
              </div>
              <h3 className={styles.productName}>{productName}</h3>
            </>
          )}
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close review modal"
          >
            <SvgWrapper svgSrc="close" />
          </button>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.contentMain}>
            <div className={styles.headerRow}>
              <div>
                <h3 className={styles.title}>Write a Review</h3>
                <p className={styles.description}>
                  Your feedback will help other shoppers make good choices, and
                  we&apos;ll use it to improve our products.
                </p>
                <a href="#" className={styles.guidelineLink}>
                  Review guidelines
                </a>
              </div>
              <div className={styles.previewImageWrap}>
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName}
                    className={styles.previewImage}
                  />
                ) : null}
              </div>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  Rating <span className={styles.required}>*</span>
                </label>

                {/* Rating */}
                <div className={styles.ratingRow}>
                  {Array.from({ length: 5 }).map((_, index) => {
                    const value = index + 1;
                    const isFilled = value <= formState.rating;
                    const iconSrc = isFilled
                      ? "star-filled-large"
                      : "star-empty-large";
                    const mobileIconSrc = isFilled
                      ? "star-filled-small"
                      : "star-empty-small";

                    return (
                      <button
                        key={value}
                        type="button"
                        className={styles.ratingButton}
                        onClick={() => updateField("rating", value)}
                        aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                      >
                        <SvgWrapper
                          svgSrc={iconSrc}
                          className={styles.ratingIconDesktop}
                        />
                        <SvgWrapper
                          svgSrc={mobileIconSrc}
                          className={styles.ratingIconMobile}
                        />
                      </button>
                    );
                  })}
                </div>
                {errors.rating ? (
                  <div className={styles.errorText}>{errors.rating}</div>
                ) : null}
              </div>

              {/* Review Textarea */}
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  Review <span className={styles.required}>*</span>
                </label>
                <textarea
                  value={formState.reviewBody}
                  onChange={(event) =>
                    updateField("reviewBody", event.target.value)
                  }
                  className={`${styles.textarea} ${
                    errors.reviewBody ? styles.textareaError : ""
                  }`}
                  rows={5}
                />
                {errors.reviewBody ? (
                  <div className={styles.errorText}>{errors.reviewBody}</div>
                ) : (
                  <HelperText>
                    Make your review great: Describe what you liked, what you
                    didn&apos;t like, and other key things shoppers should know
                    (minimum 10 characters). The most helpful reviews are 200
                    characters.
                  </HelperText>
                )}
              </div>

              {/* Review Title */}
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  Review title <span className={styles.required}>*</span>
                </label>
                <FyInput
                  value={formState.reviewHeading}
                  onChange={(event) =>
                    updateField("reviewHeading", event.target.value)
                  }
                  containerClassName={styles.titleInputContainer}
                  inputClassName={styles.titleInput}
                  placeholder=""
                  error={Boolean(errors.reviewHeading)}
                  errorMessage={errors.reviewHeading}
                />
                {!errors.reviewHeading ? (
                  <HelperText>
                    Your overall impression ({MAX_TITLE_LENGTH} characters or
                    less)
                  </HelperText>
                ) : null}
              </div>

              {/* Recommend */}
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  Would you recommend it to a friend?
                </label>
                <div className={styles.radioRow}>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="recommend"
                      checked={formState.recommend === true}
                      onChange={() => updateField("recommend", true)}
                    />
                    <span>Yes</span>
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="recommend"
                      checked={formState.recommend === false}
                      onChange={() => updateField("recommend", false)}
                    />
                    <span>No</span>
                  </label>
                </div>
                {errors.recommend ? (
                  <div className={styles.errorText}>{errors.recommend}</div>
                ) : null}
              </div>

              {/* Add an image */}
              <div className={styles.fieldGroup}>
                <label className={styles.label}>Add an image</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className={styles.hiddenInput}
                  onChange={handleAddPhotos}
                />
                <button
                  type="button"
                  className={styles.uploadButton}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingMedia}
                >
                  <SvgWrapper
                    svgSrc="circle-checkmark-outlined"
                    className={styles.uploadIcon}
                  />
                  <span>{isUploadingMedia ? "Uploading..." : "Add photo"}</span>
                </button>
                {/* <HelperText>
                  You may add up to five photos
                </HelperText> */}
                {formState.media.length ? (
                  <div className={styles.filePreviewGrid}>
                    {formState.media.map((file) => {
                      const fileName = file?.fileName || file?.name || "";

                      return (
                        <div key={fileName} className={styles.filePreviewCard}>
                          <img
                            src={file?.url}
                            alt={fileName || "Uploaded preview"}
                            className={styles.filePreviewImage}
                          />
                          <button
                            type="button"
                            className={styles.fileChipRemove}
                            onClick={() => handleRemoveMedia(fileName)}
                            aria-label={`Remove ${fileName}`}
                          >
                            <SvgWrapper svgSrc="cross-small" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* Terms of Agreement and Privacy Policy */}
              <p className={styles.termsText}>
                By submitting, you represent that you have read and agree to our{" "}
                <FDKLink to="/sections/terms-of-use">
                  Terms of Agreement
                </FDKLink>{" "}
                and our{" "}
                <FDKLink to="/sections/privacy-policy">Privacy Policy.</FDKLink>
              </p>

              {/* Submit Review Button */}
              <FyButton
                type="submit"
                className={styles.submitButton}
                ariaLabel="Submit review"
                disabled={isUploadingMedia || isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </FyButton>
            </form>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ReviewModal;
