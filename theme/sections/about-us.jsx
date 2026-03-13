import React from "react";
import AboutUsPage from "../page-layouts/about-us/about-us";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "About Us";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";
    
  return (
      <AboutUsPage title={heading} content={content} />
  );
}

export const settings = {
  label: "About Us template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "About Us",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the About Us.",
    },
  ],
  blocks: [],
};

export default Component;


