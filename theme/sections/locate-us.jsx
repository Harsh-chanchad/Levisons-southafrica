import React from "react";
import { useFPI } from "fdk-core/utils";
import LocateUsCustom from "../page-layouts/locate-us/locate-us-custom";
import { getConfigFromProps } from "../helper/utils";

function Component({ props = {} }) {
  const fpi = useFPI();
  const pageConfig = getConfigFromProps(props);

  const title = pageConfig?.title?.value || "FIND A STORE";
  const description = pageConfig?.description?.value || "Here's how to locate your nearest coach.";
  const bgColor = pageConfig?.bgColor?.value || "var(--PageBackground)";

  return (
    <LocateUsCustom
      fpi={fpi}
      title={title}
      description={description}
      bgColor={bgColor}
    />
  );
}

export const settings = {
  label: "Store Locator",
  props: [
    {
      type: "text",
      id: "title",
      default: "FIND A STORE",
      label: "Title",
      info: "Main title for the store locator section",
    },
    {
      type: "textarea",
      id: "description",
      label: "Description",
      info: "Description text below the title",
    },
    {
      type: "color",
      id: "bgColor",
      label: "Background Color",
      info: "Background color for the header section",
    },
  ],
};

export default Component;
