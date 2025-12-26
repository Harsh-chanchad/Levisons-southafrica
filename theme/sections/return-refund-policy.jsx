import React from "react";
import ReturnrefundPage from "../page-layouts/return-refund-policy/return-refund-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Return / Refund Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

  return (
      <ReturnrefundPage title={heading} content={content} />
  );
}

export const settings = {
  label: "Return/Refund Policy template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "Return / Refund Policy",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the Return / Refund policy.",
    },
  ],
  blocks: [],
};

export default Component;


