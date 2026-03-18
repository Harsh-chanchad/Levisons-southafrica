import React from "react";
import ReviewsRatings from "../components/reviews-ratings/reviews-ratings.jsx";

export function Component({ props = {} }) {
  const title = props?.title?.value || "";

  return <ReviewsRatings title={title} />;
}

export const settings = {
  label: "Reviews & Ratings",
  props: [
    {
      id: "title",
      label: "Title",
      type: "text",
      default: "Reviews & Ratings",
      info: "Section title displayed at the top.",
    },
  ],
  blocks: [],
};

export default Component;
