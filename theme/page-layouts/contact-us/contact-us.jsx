import React, { useState, useMemo, useEffect, useId } from "react";
import styles from "./contact-us.less";
import sharedStyles from "../auth/shared-form-styles.less";
import { Controller, useForm } from "react-hook-form";
import FyAccordion from "../../components/core/fy-accordion/fy-accordion";
import { useGlobalTranslation } from "fdk-core/utils";
import { motion } from "framer-motion";

function ContactUsPage({
  handleSubmitForm = () => {},
  prefillData: { values = {}, errors: prefillErrors = {} } = {},
  blocks = [],
  contactSubtitle = "",
  contactHeading = "Contact Us",
}) {
  const { t } = useGlobalTranslation("translation");
  const {
    handleSubmit,
    formState: { errors },
    reset,
    control,
    setError,
    trigger,
    watch,
  } = useForm({
    defaultValues: {
      name: (values?.name || "").replace(/^"|"$/g, ""),
      email: (values?.email || "").replace(/^"|"$/g, ""),
      comment: (values?.comment || "").replace(/^"|"$/g, ""),
      topic: "",
      orderNumber: "",
      confirmEmail: "",
      phone: "",
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const nameInputId = useId();
  const emailInputId = useId();
  const commentInputId = useId();
  const orderNumberInputId = useId();
  const confirmEmailInputId = useId();
  const phoneInputId = useId();
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isCommentFocused, setIsCommentFocused] = useState(false);


  useEffect(() => {
    if (prefillErrors?.name) {
      setError("name", {
        type: "manual",
        message: t("resource.contact_us.please_enter_a_valid_name"),
      });
    }
    if (prefillErrors?.email) {
      setError("email", {
        type: "manual",
        message: t("resource.contact_us.please_enter_a_valid_email_address"),
      });
    }
    if (prefillErrors?.comment) {
      const isTooLong = values?.comment?.length > 500;
      setError("comment", {
        type: "manual",
        message: isTooLong
          ? t("resource.contact_us.entered_msg_greater_than_500_char")
          : t("resource.contact_us.please_enter_your_comment"),
      });
    }
  }, [prefillErrors, setError, t]);

  const [openAccordionIndex, setOpenAccordionIndex] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleNameChange = () => {
    if (watch("name").length > 0) {
      setIsNameFocused(true);
    } else {
      setIsNameFocused(false);
    }
  };

  const handleEmailChange = () => {
    if (watch("email").length > 0) {
      setIsEmailFocused(true);
    } else {
      setIsEmailFocused(false);
    }
  };

  const handleCommentChange = () => {
    if (watch("comment").length > 0) {
      setIsCommentFocused(true);
    } else {
      setIsCommentFocused(false);
    }
  };
  const inputFields = [
    {
      type: "text",
      label: t("resource.common.full_name"),
      name: "name",
      multiline: false,
      showAsterik: true,
      required: true,
      error: errors?.name,
      pattern: {
        value: /^[a-zA-Z0-9 ]+$/,
        message: t("resource.contact_us.please_enter_a_valid_name"),
      },
      errorMessage: t("resource.contact_us.please_enter_your_name"),
    },
    {
      type: "email",
      label: t("resource.common.email"),
      name: "email",
      multiline: false,
      showAsterik: true,
      required: true,
      error: errors?.email,
      pattern: {
        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        message: t("resource.contact_us.please_enter_a_valid_email_address"),
      },
      errorMessage: t("resource.contact_us.please_enter_your_email_address"),
    },
    {
      type: "textarea",
      label: t("resource.contact_us.message"),
      name: "comment",
      showAsterik: true,
      required: true,
      error: errors?.comment,
      pattern: null,
      errorMessage: t("resource.contact_us.please_enter_your_comment"),
      multiline: true,
    },
  ];

  const submitForm = async (data) => {
    setIsSubmitted(true);
    // Trigger validation on all fields before submission
    const isValid = await trigger();
    if (!isValid) {
      setIsSubmitted(false);
      return;
    }

    try {
      await handleSubmitForm(data);
      reset({
        name: "",
        email: "",
        comment: "",
        topic: "",
        orderNumber: "",
        confirmEmail: "",
        phone: "",
      });
      setIsNameFocused(false);
      setIsEmailFocused(false);
      setIsCommentFocused(false);
      setIsSubmitted(false);
    } catch (err) {
      console.error("Form submission failed", err);
      setIsSubmitted(false);
    }
  };

  // Extract FAQ items from blocks
  const faqItems = useMemo(() => {
    if (!blocks || blocks.length === 0) return [];

    return blocks
      .map((block) => {
        if (block?.type === "contact_faq_item") {
          const title = block?.props?.title?.value ?? "";
          const description = block?.props?.description?.value ?? "";

          return {
            title: title,
            description: description,
          };
        }
        return null;
      })
      .filter((item) => item && (item.title || item.description));
  }, [blocks]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut",
        staggerChildren: 0.15,
      },
    },
  };

  const headingVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.3,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const subtitleVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.3,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <div className={`basePageContainer`}>
      {/* Section 1: Title */}
      <motion.div
        className={styles.titleSection}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.p
          className={`${styles.pageTitle}`}
          variants={headingVariants}
        >
          {contactHeading}
        </motion.p>
        {contactSubtitle && (
          <motion.p
            className={`${styles.contactSubtitle}`}
            variants={subtitleVariants}
          >
            {contactSubtitle}
          </motion.p>
        )}
      </motion.div>

      {/* Section 2: Form */}
      <div className={styles.formSection}>
        <form onSubmit={handleSubmit(submitForm)}>
          {/* Error Banner at Top - Only show after form submission */}
          {isSubmitted && Object.keys(errors).length > 0 && (
            <div className={styles.errorBanner}>
              {Object.entries(errors).map(([fieldName, error]) => (
                <div key={fieldName} className={styles.errorBannerItem}>
                  <span className={styles.errorBullet}>•</span>
                  <span className={styles.errorBannerText}>
                    {error.message}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className={styles.formSubheading}>What can we help you with?</p>

          {/* Topic Select */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.topic ? sharedStyles.error : ""}`}>
            <Controller
              name="topic"
              control={control}
              rules={{
                required: "Please select a topic",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  <select
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${styles.selectField} ${errors?.topic ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                  >
                    <option value="">Choose Your Topic</option>
                    <option value="order-inquiry">Order Inquiry</option>
                    <option value="product-question">Product Question</option>
                    <option value="return-exchange">Return & Exchange</option>
                    <option value="shipping">Shipping</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              )}
            />
            {errors?.topic && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.topic?.message}
              </p>
            )}
          </div>

          {/* Comment/Message Textarea */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.comment ? sharedStyles.error : ""}`}>
            <Controller
              name="comment"
              control={control}
              rules={{
                required: t("resource.contact_us.please_enter_your_comment"),
                validate: (val) => {
                  if (val && val.length > 500) {
                    return t("resource.contact_us.entered_msg_greater_than_500_char");
                  }
                  return true;
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("comment") && watch("comment") !== "") && (
                    <label
                      htmlFor={commentInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      {t("resource.contact_us.message")}
                    </label>
                  )}
                  <textarea
                    id={commentInputId}
                    placeholder={!(watch("comment") && watch("comment") !== "") ? t("resource.contact_us.message") : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${errors?.comment ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={(e) => {
                      onChange(e);
                      handleCommentChange();
                    }}
                    onBlur={(e) => {
                      onBlur();
                      if (!value || value.length === 0) {
                        setIsCommentFocused(false);
                      }
                    }}
                    onFocus={() => setIsCommentFocused(true)}
                    maxLength={500}
                    rows={10}
                    style={{ resize: "none" }}
                  />
                </div>
              )}
            />
            {errors?.comment && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.comment?.message}
              </p>
            )}
          </div>

          {/* Order Number (Optional) */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper}`}>
            <Controller
              name="orderNumber"
              control={control}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("orderNumber") && watch("orderNumber") !== "") && (
                    <label
                      htmlFor={orderNumberInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      Order Number (Optional)
                    </label>
                  )}
                  <input
                    id={orderNumberInputId}
                    type="text"
                    placeholder={!(watch("orderNumber") && watch("orderNumber") !== "") ? "Order Number (Optional)" : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder}`}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </div>
              )}
            />
          </div>

          <p className={`${styles.formSubheading} ${styles.formSubheadingMargin}`}>
            How can we contact you?
          </p>

          {/* Name Input */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.name ? sharedStyles.error : ""}`}>
            <Controller
              name="name"
              control={control}
              rules={{
                required: t("resource.contact_us.please_enter_your_name"),
                pattern: {
                  value: /^[a-zA-Z0-9 ]+$/,
                  message: t("resource.contact_us.please_enter_a_valid_name"),
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("name") && watch("name") !== "") && (
                    <label
                      htmlFor={nameInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      {t("resource.common.full_name")}
                    </label>
                  )}
                  <input
                    id={nameInputId}
                    type="text"
                    placeholder={!(watch("name") && watch("name") !== "") ? t("resource.common.full_name") : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${errors?.name ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={(e) => {
                      onChange(e);
                      handleNameChange();
                    }}
                    onBlur={(e) => {
                      onBlur();
                      if (!value || value.length === 0) {
                        setIsNameFocused(false);
                      }
                    }}
                    onFocus={() => setIsNameFocused(true)}
                  />
                </div>
              )}
            />
            {errors?.name && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.name?.message}
              </p>
            )}
          </div>

          {/* Email Input */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.email ? sharedStyles.error : ""}`}>
            <Controller
              name="email"
              control={control}
              rules={{
                required: t("resource.contact_us.please_enter_your_email_address"),
                validate: (val) => {
                  if (!val) return true; // required check handles empty
                  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                  if (!emailRegex.test(val)) {
                    return t("resource.contact_us.please_enter_a_valid_email_address");
                  }
                  return true;
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("email") && watch("email") !== "") && (
                    <label
                      htmlFor={emailInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      {t("resource.common.email")}
                    </label>
                  )}
                  <input
                    id={emailInputId}
                    type="email"
                    placeholder={!(watch("email") && watch("email") !== "") ? t("resource.common.email") : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${errors?.email ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={(e) => {
                      onChange(e);
                      handleEmailChange();
                    }}
                    onBlur={(e) => {
                      onBlur();
                      if (!value || value.length === 0) {
                        setIsEmailFocused(false);
                      }
                    }}
                    onFocus={() => setIsEmailFocused(true)}
                  />
                </div>
              )}
            />
            {errors?.email && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.email?.message}
              </p>
            )}
          </div>

          {/* Confirm Email */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.confirmEmail ? sharedStyles.error : ""}`}>
            <Controller
              name="confirmEmail"
              control={control}
              rules={{
                required: "Please confirm your email",
                validate: (value) =>
                  value === watch("email") || "Emails do not match",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("confirmEmail") && watch("confirmEmail") !== "") && (
                    <label
                      htmlFor={confirmEmailInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      Confirm Email Address
                    </label>
                  )}
                  <input
                    id={confirmEmailInputId}
                    type="email"
                    placeholder={!(watch("confirmEmail") && watch("confirmEmail") !== "") ? "Confirm Email Address" : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${errors?.confirmEmail ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </div>
              )}
            />
            {errors?.confirmEmail && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.confirmEmail?.message}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div className={`${sharedStyles.inputWrapper} ${styles.contactInputWrapper} ${errors?.phone ? sharedStyles.error : ""}`}>
            <Controller
              name="phone"
              control={control}
              rules={{
                required: "Phone number is required",
                validate: (value) => {
                  if (!value || value.trim() === "") {
                    return "Phone number is required";
                  }
                  const cleaned = value.replace(/[\s\-\(\)\+\.]/g, "");
                  if (!/^\d+$/.test(cleaned)) {
                    return "Phone number can only contain digits, spaces, dashes, parentheses, and plus sign";
                  }
                  if (cleaned.length !== 10) {
                    return "Phone number must be exactly 10 digits";
                  }
                  return true;
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <div className={sharedStyles.inputContainer}>
                  {(watch("phone") && watch("phone") !== "") && (
                    <label
                      htmlFor={phoneInputId}
                      className={`${sharedStyles.floatingLabel} ${sharedStyles.floatingLabelActive} ${styles.contactFloatingLabel}`}
                    >
                      Phone Number
                    </label>
                  )}
                  <input
                    id={phoneInputId}
                    type="tel"
                    placeholder={!(watch("phone") && watch("phone") !== "") ? "Phone Number" : ""}
                    className={`${sharedStyles.inputField} ${styles.inputPlaceholder} ${errors?.phone ? sharedStyles.inputError : ""}`}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                </div>
              )}
            />
            {errors?.phone && (
              <p className="text-xs font-normal leading-[140%] mt-2 text-red-500">
                {errors?.phone?.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className={styles.btn_submit}
            disabled={isSubmitted}
          >
            {isSubmitted ? "Sending..." : "SEND"}
          </button>
          </form>
          <p className={styles.hcaptchaText}>
            This site is protected by hCaptcha and the hCaptcha &nbsp;
            <a href="https://www.hcaptcha.com/privacy"className={styles.linkText}>Privacy Policy</a>&nbsp; and &nbsp;
            <a href="https://www.hcaptcha.com/terms" className={styles.linkText}>Terms of Service</a>&nbsp; apply.
          </p>
      </div>

      {/* Section 3: FAQ */}
      {faqItems.length > 0 && (
        <div className={styles.faqContainer}>
          <div className={styles.faqList}>
            {faqItems.map((item, index) => {
              const sentences = item.description 
                ? item.description.split('.').filter(sentence => sentence.trim().length > 0)
                : [];
              
              const handleToggle = () => {
                setOpenAccordionIndex(openAccordionIndex === index ? null : index);
              };
              
              return (
                <FyAccordion 
                  key={index} 
                  isOpen={openAccordionIndex === index} 
                  onToggle={handleToggle}
                  customClassName={styles.faqAccordion}
                  enableTransitions={true}
                  useArrowIcon={true}
                >
                  <span className={`${styles.faqTitle}`}>
                    {item.title}
                  </span>
                  {sentences.length > 0 && (
                    <div className={`${styles.faqDescription}`}>
                      {sentences.map((sentence, sentenceIndex) => (
                        <span key={sentenceIndex} className={styles.faqDescriptionLine}>
                          {sentence.trim()}
                          {sentenceIndex < sentences.length - 1 ? '.' : ''}
                        </span>
                      ))}
                    </div>
                  )}
                </FyAccordion>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default ContactUsPage;
