import React from "react";
import { useFPI, useGlobalTranslation } from "fdk-core/utils";
import useFaq from "../page-layouts/faq/useFaq";
export function Component({ props = {} }) {
  const fpi = useFPI();
  const { t } = useGlobalTranslation("translation");
  const faqProps = useFaq({ fpi });

  console.log(faqProps);

  const heading = props?.heading?.value || "FAQS";
  const subheading = props?.subheading?.value || "Welcome to Levisons";

  return (
    <>
    <div className={styles.heading}>
      <h1>{heading}</h1>
      <p>{subheading}</p>
    </div>
    </>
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


