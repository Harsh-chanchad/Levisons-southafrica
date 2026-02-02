import React from "react";
import { useGlobalStore } from "fdk-core/utils";
import { SectionRenderer } from "fdk-core/components";

// Section lookup is by name, not type (see sections/index.js).
const DEFAULT_LOCATE_US_SECTIONS = [
  { name: "locate-us", props: {}, blocks: [] },
];

function LocateUsPage({ fpi }) {
  const page = useGlobalStore(fpi.getters.PAGE) || {};
  const THEME = useGlobalStore(fpi.getters.THEME);

  const mode = THEME?.config?.list.find(
    (f) => f.name === THEME?.config?.current
  );
  const globalConfig = mode?.global_config?.custom?.props;
  const { sections: rawSections = [] } = page || {};
  const sectionsToRender =
    rawSections.length > 0 ? rawSections : DEFAULT_LOCATE_US_SECTIONS;

  const isLocateUsPage = page?.value === "locate-us";
  const hasSectionsToRender = sectionsToRender.length > 0;
  // Render when PAGE says locate-us, or when we have sections (avoids blank while PAGE not yet set)
  const shouldRender = isLocateUsPage || hasSectionsToRender;

  return (
    shouldRender && (
      <SectionRenderer
        sections={sectionsToRender}
        fpi={fpi}
        globalConfig={globalConfig}
      />
    )
  );
}

export const sections = JSON.stringify([
  {
    attributes: {
      page: "locate-us",
    },
  },
]);

export default LocateUsPage;
