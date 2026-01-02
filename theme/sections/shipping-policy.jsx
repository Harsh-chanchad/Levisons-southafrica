import React from "react";
import ShippingPage from "../page-layouts/shipping-policy/shipping-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Shipping Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

  return (
    <>
      <style
          dangerouslySetInnerHTML={{
            __html: `
              .fdk-theme-outlet {
                  min-height: max-content !important;
              }
              `
          }}
        />
        <ShippingPage title={heading} content={content} />
    </>
  );
}

export const settings = {
  label: "Shipping-Policy template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "Shipping Policy",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the policy.",
    },
  ],
  blocks: [],
};

export default Component;


