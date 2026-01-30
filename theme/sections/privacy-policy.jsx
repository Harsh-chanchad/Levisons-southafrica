import React from "react";
import PrivacyPolicyPage from "../page-layouts/privacy-policy/privacy-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Privacy Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";
    
  return (
      <PrivacyPolicyPage title={heading} content={content} />
  );
}

export const settings = {
  label: "Privacy Policy template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "Privacy Policy",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the privacy policy.",
    },
  ],
  blocks: [],
};

export default Component;


