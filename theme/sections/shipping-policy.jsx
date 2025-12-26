import React from "react";
import ShippingPage from "../page-layouts/shipping-policy/shipping-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Shipping Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

    // const testTermsHTML = `
    //         <div class="contentBody">
    //             <div>
    //                 <span class="textArea">
    //                     All items above R500 are eligible for free delivery throughout South Africa. Your parcel will be delivered using one of our courier partners including Pargo, RAM, Skynet, Internet
    //                     Express, The Courier Guy & Courier IT.
    //                 </span>
    //                 <span class="textArea">
    //                     Standard delivery takes 2-5 working days from Monday to Friday and up to 10 working days to rural areas. If this time is extended due to unforeseen circumstances we'll be sure to
    //                     inform you of the new delivery date. If your parcel has not arrived after 7 days and we have not contacted you either, please contact us <a href="mailto:support@levisons.co.za" class="email-link">support@levisons.co.za</a>.
    //                 </span>
    //             </div>
    //         </div>

    //         <style> 
    //             .contentBody {
    //                 margin-top: 18px;

    //                 @media @tablet{
    //                     margin-top: auto;
    //                 }
    //             }
                
    //             .textArea{
    //                 display: inline-block;
    //                 margin-bottom: 12px;
    //                 font-style: normal;
    //                 font-weight: 400;
    //                 font-size: 15px;
    //                 letter-spacing: normal;
    //                 vertical-align: middle;
    //                 line-height: 24.06px;
    //                 color: #424242;
    //                 font-family: 'Inter'; 

    //                 &:last-child {
    //                     margin-bottom: 0; 
    //                 }

    //                 @media @tablet{
    //                     margin-bottom: auto;
    //                 }
    //             }
    //             .email-link {
    //                 color: #424242;             
    //                 text-decoration: underline; 
    //                 text-decoration-thickness: 1.5px;
    //                 cursor: pointer;
    //             }
    //             .email-link:hover {
    //                 text-decoration: none;            
    //             }
    //             @media screen and (max-width: 767px) {
    //                 .textArea{
    //                     font-size: 13.4px;
    //                     margin-bottom: 8px;

    //                     &:last-child {ß
    //                         margin-bottom: 0; 
    //                     }
    //                 }
                    
    //                 .contentBody{
    //                     margin-top: 15px;
    //                 }
    //             }
    //         </style>`;

  return (
      <ShippingPage title={heading} content={content} />
    //   <ShippingPage title="Shipping Policy" content={testTermsHTML} />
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


