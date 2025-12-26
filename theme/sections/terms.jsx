import React from "react";
import TermsPage from "../page-layouts/terms/terms";
export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Terms of Service";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

  return (
      <TermsPage title={heading} content={content} />
  );
}

export const settings = {
  label: "Terms of service template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "Terms of Service",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the terms.",
    },
  ],
  blocks: [],
};

export default Component;


