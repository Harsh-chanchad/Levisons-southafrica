import React, { useState, useMemo, useEffect } from "react";
import styles from "./contact-us.less";
import { Controller, useForm } from "react-hook-form";
import FyAccordion from "../../components/core/fy-accordion/fy-accordion";
import { useGlobalTranslation } from "fdk-core/utils";

function ContactUsPage({
  handleSubmitForm = () => {},
  prefillData: { values = {}, errors: prefillErrors = {} } = {},
  blocks = [],
  contactSubtitle = "",
}) {
  const { t } = useGlobalTranslation("translation");
  const {
    handleSubmit,
    formState: { errors },
    reset,
    control,
    setError,
    trigger,
  } = useForm({
    defaultValues: {
      name: (values?.name || "").replace(/^"|"$/g, ""),
      email: (values?.email || "").replace(/^"|"$/g, ""),
      comment: (values?.comment || "").replace(/^"|"$/g, ""),
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  useEffect(() => {
    if (values?.comment) {
      setText(values.comment.replace(/^"|"$/g, ""));
    }
  }, [values?.comment]);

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

  const [focusedInput, setFocusedInput] = useState(null);
  const [text, setText] = useState("");
  const [openAccordionIndex, setOpenAccordionIndex] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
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
      showAsterik: false,
      required: false,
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
      return;
    }
    
    try {
      await handleSubmitForm(data);
      reset({
        name: "",
        email: "",
        comment: "",
      });
      setText("");
      setIsSubmitted(false);
    } catch (err) {
      console.error("Form submission failed", err);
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

  return (
    <div className={`basePageContainer`}>
      {/* Section 1: Title */}
      <div className={styles.titleSection}>
        <p className={`${styles.pageTitle}`}>
          Contact Us
        </p>
        {contactSubtitle && (
          <p className={`${styles.contactSubtitle}`}>
            {contactSubtitle}
          </p>
        )}
      </div>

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
                    {error.message || inputFields.find(f => f.name === fieldName)?.errorMessage}
                  </span>
                </div>
              ))}
            </div>
          )}
          {inputFields?.map((field, index) => (
            <div className={styles.form_row} key={index}>
              <Controller
                name={field.name}
                control={control}
                rules={{
                  required: field.required
                    ? field.name === "email"
                      ? t("resource.contact_us.please_enter_your_email_address")
                      : field.name === "name"
                      ? t("resource.contact_us.please_enter_your_name")
                      : true
                    : false,
                  pattern: field.pattern,
                  validate:
                    field.name === "comment"
                      ? (val) => {
                          if (val && val.length > 500) {
                            return t(
                              "resource.contact_us.entered_msg_greater_than_500_char"
                            );
                          }
                          return true;
                        }
                      : field.name === "email"
                      ? (val) => {
                          if (!val) return true; // required check handles empty
                          const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                          if (!emailRegex.test(val)) {
                            return t("resource.contact_us.please_enter_a_valid_email_address");
                          }
                          return true;
                        }
                      : undefined,
                }}
                render={({ field: { onChange, value, onBlur } }) => (
                  <>
                    {field.type === "textarea" ? (
                      <textarea
                        className={styles.inputPlaceholder}
                        placeholder={field.label}
                        value={value || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange(e);
                          setText(val);
                        }}
                        onBlur={onBlur}
                        onFocus={() => setFocusedInput(field.name)}
                        maxLength={500}
                        rows={10}
                      />
                    ) : (
                      <input
                        className={styles.inputPlaceholder}
                        type={field.type}
                        placeholder={field.label}
                        value={value || ""}
                        onChange={onChange}
                        onBlur={onBlur}
                        onFocus={() => setFocusedInput(field.name)}
                        required={field.required}
                      />
                    )}
                  </>
                )}
              />
            </div>
          ))}
          <button
            type="submit"
            className={styles.btn_submit}
          >
            SEND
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
