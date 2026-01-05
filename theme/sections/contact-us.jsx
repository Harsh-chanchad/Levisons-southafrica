import React from "react";
import { CREATE_TICKET } from "../queries/supportQuery";
import { useSnackbar } from "../helper/hooks";
import Base64 from "crypto-js/enc-base64";
import Utf8 from "crypto-js/enc-utf8";
import { useFPI, useGlobalTranslation } from "fdk-core/utils";
import { getConfigFromProps } from "../helper/utils";
import { useLocation } from "react-router-dom";
import ContactUsPage from "../page-layouts/contact-us/contact-us";

function Component({ props = {}, blocks = [] }) {
  const fpi = useFPI();
  const { t } = useGlobalTranslation("translation");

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

  const handleSubmitForm = (data) => {
    try {
      let finalText = "";
      if (data?.name) {
        finalText += `<b>${t("resource.header.shop_logo_alt_text")}: </b>${data?.name}<br>`;
      }
      if (data?.email) {
        finalText += `<b>${t("resource.common.email")}: </b>${data?.email}<br>`;
      }
      if (data?.comment) {
        finalText += `<b>${t("resource.header.comment")}: </b>${data?.comment}<br>`;
      }
      finalText = `<div>${finalText}</div>`;
      const wordArray = Utf8.parse(finalText);
      finalText = Base64.stringify(wordArray);
      const values = {
        addTicketPayloadInput: {
          _custom_json: {
            comms_details: {
              name: data?.name,
              email: data?.email,
            },
          },
          category: "contact-us",
          content: {
            attachments: [],
            description: finalText,
            title: t("resource.header.contact_request"),
          },
          priority: "low",
        },
      };

      fpi
        .executeGQL(CREATE_TICKET, values)
        .then(() => {
          showSnackbar(t("resource.common.form_success"), "success");
        })
        .catch(() => showSnackbar(t("resource.common.error_message"), "error"));
    } catch (error) {
      console.error("Error submitting form:", error);
      showSnackbar(
        t("resource.common.error_occurred_submitting_form"),
        "error"
      );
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
