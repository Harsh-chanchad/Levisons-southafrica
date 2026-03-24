import React, { useEffect } from "react";
import { SectionRenderer } from "fdk-core/components";
import { useGlobalStore } from "fdk-core/utils";
import { useThemeConfig } from "../helper/hooks";

const CollectionListing = ({ fpi }) => {
  const page = useGlobalStore(fpi.getters.PAGE) || {};
  const { globalConfig } = useThemeConfig({ fpi });
  const { sections = [] } = page || {};

  useEffect(() => {
    fpi.setI18nDetails({
      currency: { code: "ZAR" },
      countryCode: "ZA",
    });
  }, []);

  return (
    page?.value === "collection-listing" && (
      <SectionRenderer
        sections={sections}
        fpi={fpi}
        globalConfig={globalConfig}
      />
    )
  );
};

export const sections = JSON.stringify([
  {
    attributes: {
      page: "collection-listing",
    },
  },
]);

export default CollectionListing;
