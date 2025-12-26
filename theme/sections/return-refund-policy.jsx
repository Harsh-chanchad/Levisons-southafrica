import React from "react";
import ReturnrefundPage from "../page-layouts/return-refund-policy/return-refund-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Return / Refund Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

    const testTermsHTML = `
            <div class="contentBody">
                <div class="headerContainer">
                    <span class="headerText">Submit a return here -->&nbsp;</span><a href="mailto:support@levisons.co.za" class="redirect-link">Return Order</a>
                </div>
                <div class="container">
                    <span>We have a 14-day return policy, which means you have 14 days after receiving your item to request a return.</span>

                    <div class="containerText">
                        <p class="text">To be eligible for a return, your item must be in the same condition that you received it, unworn or unused, with tags, and in its original packaging. You’ll also need the receipt or
                        proof of purchase.</p>
                        <p class="text">To start a return&nbsp;<a href="mailto:support@levisons.co.za" class="redirect-link" style="font-size:15px; line-height:24.06px;">click here</a>. If your return is accepted, we’ll send you a return shipping label, as well as instructions on how and where to send your package. Items sent back to us without first requesting a return will not be accepted.</p>
                        <p class="text">You can always contact us for any return question at&nbsp;<a href="mailto:support@levisons.co.za" class="redirect-link" style="font-size:15px; line-height:24.06px;">support@levisons.co.za</a>.</p>
                    </div>

                    <div>
                        <section>
                            <p class="section-header">Sale Items</p>
                            <p style="margin-top: 7px;">
                                Refunds: Yes, sale items can be returned for a full refund within our standard return window, provided they meet our return conditions (unworn, with tags, etc.)
                            </p>
                            <p class="section-text">
                                Exchanges: No, sale items cannot be exchanged online or in-store. If you need a different size or colour, you would need to return the item for a refund and place a new order
                                (subject to availability).                            
                            </p>
                        </section>
                        <section>
                            <p class="section-header">Why can't I exchange sale items?</p>
                            <p class="section-text">
                                Sale items are offered at discounted prices with limited inventory. Our exchange restriction helps us maintain these competitive prices while ensuring fair access to sale
                                merchandise for all customers.                        
                            </p>
                        </section>
                        <section>
                            <p class="section-header">What if my sale item doesn't fit?</p>
                            <p class="section-text">
                               Simply return the item following our standard return process for a full refund. You can then purchase the correct size separately if it's still available.                          
                            </p>
                        </section>
                    </div>
                <div>
            </div>

            <style> 
                .contentBody {
                    margin-top: 18px;
                    color: #424242;

                    @media @tablet{
                        margin-top: auto;
                    }
                }

                .headerContainer{
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 400;
                }

                .headerText {
                    font-size: 26px;
                    line-height: 35.75px;
                    font-family: 'Tenor Sans';
                    letter-spacing: normal;
                }

                .redirect-link {
                    color: #424242;             
                    text-decoration: underline; 
                    text-decoration-thickness: 1.5px;
                    cursor: pointer;
                    font-style: 'Inter';
                    font-size: 22.6px;
                    line-height: 35.75px;
                }
                .redirect-link:hover {
                    text-decoration: none;            
                }

                .container{
                    margin-top: 26px;
                    text-size: 15px;
                    text-weight: 400;
                    font-style: 'Inter'
                }
                .containerText{
                    margin-top: 36px;
                    margin-bottom: 44px;
                }
                .text{
                    margin-bottom: 28px;
                    &:last-child {
                        margin-bottom: 0; 
                    }
                }

                .section-header{
                    margin-top: 12px;
                    font-weight: 500;
                }
                section:first-of-type {
                    .section-header {
                        margin-top: 0px;
                    }
                }
                .section-text{
                    margin-top: 12px;
                }


                .textArea{
                    display: inline-block;
                    margin-bottom: 12px;
                    font-style: normal;
                    font-weight: 400;
                    font-size: 15px;
                    letter-spacing: normal;
                    vertical-align: middle;
                    line-height: 24.06px;
                    color: #424242;
                    font-family: 'Inter'; 

                    &:last-child {
                        margin-bottom: 0; 
                    }

                    @media @tablet{
                        margin-bottom: auto;
                    }
                }
                
                @media screen and (max-width: 767px) {
                    .textArea{
                        font-size: 13.4px;
                        margin-bottom: 8px;

                        &:last-child {ß
                            margin-bottom: 0; 
                        }
                    }
                    
                    .contentBody{
                        margin-top: 15px;
                    }
                }
            </style>`;

  return (
    //   <ReturnrefundPage title={heading} content={content} />
      <ReturnrefundPage title="Return / Refund Policy" content={testTermsHTML} />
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


