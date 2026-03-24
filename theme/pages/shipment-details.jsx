import React, { useEffect } from "react";
import OrderDetails from "../page-layouts/profile/profile-my-order-shipment-page";

const ShipmentDetails = ({ fpi }) => {
  useEffect(() => {
    fpi.setI18nDetails({
      currency: { code: "ZAR" },
      countryCode: "ZA",
    });
  }, []);
  
  return <OrderDetails fpi={fpi} />;
};

export const settings = JSON.stringify({
  props: [],
});

export const sections = JSON.stringify([
  {
    attributes: {
      page: "shipment-details",
    },
  },
]);

export default ShipmentDetails;
