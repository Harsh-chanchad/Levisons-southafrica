import React from "react";
import { useFPI, useGlobalTranslation } from "fdk-core/utils";
import useFaq from "../page-layouts/faq/useFaq";
import FaqPage from "../page-layouts/faq/faq";

export function Component({ props = {} }) {
  const fpi = useFPI();
  const { t } = useGlobalTranslation("translation");
  const faqProps = useFaq({ fpi });

  const heading = props?.heading?.value || "FAQS";
  const subheading = props?.subheading?.value || "Welcome to Levisons";

  return (
    <FaqPage
      fpi={fpi}
      heading={heading}
      subheading={subheading}
      {...faqProps}
    />
  );
}

export const settings = {
  label: "FAQs template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "About Us",
      info: "Main page title.",
    },
    {
      id: "subheading",
      label: "subHeading",
      type: "text",
      default: "Welcome to Levisons",
      info: "Sub heading for the page.",
      }
  ],
  blocks: [],
};

export default Component;


