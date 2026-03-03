import React from "react";
import { useSnackbar } from "../helper/hooks";
import { useGlobalTranslation, useGlobalStore, useFPI } from "fdk-core/utils";
import { getConfigFromProps } from "../helper/utils";
import { useLocation } from "react-router-dom";
import ContactUsPage from "../page-layouts/contact-us/contact-us";
import { CONTACT_US_API_URL, API_KEY } from "../helper/constant";

  // Map topic values to display text
  const getTopicDisplayText = (topicValue) => {
    const topicMap = {
      "order-inquiry": "Order Inquiry",
      "product-question": "Product Inquiry",
      return: "Return",
      "return-exchange": "Return & Exchange",
      "shipping-details": "Shipping",
      other: "Other",
    };
    return topicMap[topicValue] || topicValue;
  };

function Component({ props = {}, blocks = [] }) {
  const { t } = useGlobalTranslation("translation");
  const fpi = useFPI();
  const CONFIGURATION = useGlobalStore(fpi?.getters?.CONFIGURATION);
  const companyId = CONFIGURATION?.application?.company_id || "";
  const pageConfig = getConfigFromProps(props);
  const { showSnackbar } = useSnackbar();

  const getPrefillData = (search) => {
    const params = new URLSearchParams(search);

    const sanitize = (val) =>
      decodeURIComponent(val || "")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/^"|"$/g, "")
        .trim();

    const isValidEmail = (val) =>
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,6}){1,2}$/.test(val);

    const isValidName = (val) => /^[a-zA-Z0-9\s.'-]{2,50}$/.test(val);

    const isValidComment = (val) =>
      typeof val === "string" && val.length <= 500;

    const rawName = sanitize(params.get("name"));
    const rawEmail = sanitize(params.get("email"));
    const rawComment = sanitize(params.get("message"));

    return {
      values: {
        name: rawName,
        email: rawEmail,
        comment: rawComment,
      },
      errors: {
        name: rawName && !isValidName(rawName),
        email: rawEmail && !isValidEmail(rawEmail),
        comment: rawComment && !isValidComment(rawComment),
      },
    };
  };

  const location = useLocation();
  const prefillData = getPrefillData(location.search);

  const handleSubmitForm = async (data) => {
    try {
      const payload = {
        full_name: data?.name ?? "",
        comments: data?.comment ?? "",
        phone_no: data?.phone ?? "",
        email: data?.email ?? "",
        confirm_email: data?.confirmEmail ?? "",
        topic: getTopicDisplayText(data?.topic),
        company_id: companyId,
      };
      if (data?.orderNumber && String(data.orderNumber).trim() !== "") {
        payload.order_id = String(data.orderNumber).trim();
      }

      const response = await fetch(CONTACT_US_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      showSnackbar(t("resource.common.form_success") || "Form submitted successfully", "success");
    } catch (error) {
      console.error("Error submitting form:", error);
      showSnackbar(
        t("resource.common.error_message") || "An error occurred while submitting the form. Please try again.",
        "error"
      );
      throw error;
    }
  };

  return (
    <ContactUsPage
      handleSubmitForm={handleSubmitForm}
      prefillData={prefillData}
      blocks={blocks || []}
      contactSubtitle={pageConfig?.contact_subtitle}
      contactHeading={pageConfig?.contact_heading}
    />
  );
}

export const settings = {
  label: "Contact us Template",
  props: [
    {
      type: "text",
      id: "contact_heading",
      label: "Contact Heading",
      default: "Contact Us",
    },
    {
      type: "text",
      id: "contact_subtitle",
      label: "Contact Subtitle",
      default: "",
    },
  ],
  blocks: [
    {
      name: "FAQ Item",
      type: "contact_faq_item",
      props: [
        {
          id: "title",
          type: "text",
          label: "Title",
          default: "",
        },
        {
          id: "description",
          type: "textarea",
          label: "Description",
          default: "",
        },
      ],
    },
  ],
};

export default Component;
