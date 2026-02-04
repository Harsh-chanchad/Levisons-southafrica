import React from "react";
import { Route } from "react-router-dom";
import StoreDetail from "./store-detail";

export default [
  <Route key="store-detail" path="locate-us/:storeSlug" element={<StoreDetail />} />,
];
