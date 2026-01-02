import React from "react";
import PrivacyPolicyPage from "../page-layouts/privacy-policy/privacy-policy";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "Privacy Policy";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

    // const testingHtml = `
    //   <div class="contentBody">
    //     <p class="intro-text">
    //       This Privacy Policy describes how levisons.co.za (the "Site" or "we") collects, uses, and discloses your Personal Information when you visit or make a purchase from the Site.
    //     </p>
        
    //     <div class="section">
    //       <h3 class="section-heading">Collecting Personal Information</h3>
    //       <p class="textArea">
    //         When you visit the Site, we collect certain information about your device, your interaction with the Site, and information necessary to process your purchases. We may also collect additional information if you contact us for customer support. In this Privacy Policy, we refer to any information that can uniquely identify an individual (including the information below) as "Personal Information". See the list below for more information about what Personal Information we collect and why.
    //       </p>
          
    //       <h4 class="subsection-heading">Device information</h4>
    //       <ul class="info-list">
    //         <li>Examples of Personal Information collected: version of web browser, IP address, time zone, cookie information, what sites or products you view, search terms, and how you interact with the Site.</li>
    //         <li>Purpose of collection: to load the Site accurately for you, and to perform analytics on Site usage to optimize our Site.</li>
    //         <li>Source of collection:Collected automatically when you access our Site using cookies, log files, web beacons, tags, or pixels.</li>
    //         <li>Disclosure for a business purpose: shared with our processor Shopify.</li>
    //       </ul>

    //       <h4 class="subsection-heading">Order information</h4>
    //       <ul class="info-list">
    //         <li>Examples of Personal Information collected: name, billing address, shipping address, payment information (including credit card numbers), email address, and phone number.</li>
    //         <li>Purpose of collection: to provide products or services to you to fulfill our contract, to process your payment information, arrange for shipping, and provide you with invoices and/or order confirmations, communicate with you, screen our orders for potential risk or fraud, and when in line with the preferences you have shared with us, provide you with information or advertising relating to our products or services.</li>
    //         <li>Source of collection: collected from you.</li>
    //         <li>Disclosure for a business purpose: shared with our processor Shopify.</li>
    //       </ul>

    //       <h4 class="subsection-heading">Customer support information</h4>
    //       <ul class="info-list">
    //         <li>Examples of Personal Information collected: Name, delivery address, payment details, contact details, email.</li>
    //         <li>Purpose of collection: to provide customer support.</li>
    //         <li>Source of collection: collected from you.</li>
    //       </ul>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Sharing Personal Information</h3>
    //       <p class="textArea">
    //         We share your Personal Information with service providers to help us provide our services and fulfill our contracts with you, as described above. For example:
    //       </p>
    //       <ul class="info-list">
    //         <li>We use Shopify to power our online store. You can read more about how Shopify uses your Personal Information here: <a href="https://www.shopify.com/legal/privacy" class="link">https://www.shopify.com/legal/privacy</a>.</li>
    //         <li>We may share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.</li>
    //         <li>User Images. We utilize image(s) you upload for various purposes, including uploading user-generated content like product reviews, facilitating support chat interactions, and enabling image-based product search for a seamless shopping experience.</li>
    //       </ul>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Behavioural Advertising</h3>
    //       <p class="textArea">
    //         As described above, we use your Personal Information to provide you with targeted advertisements or marketing communications we believe may be of interest to you. For example:
    //       </p>
    //       <ul class="info-list">
    //         <li>We use Google Analytics to help us understand how our customers use the Site. You can read more about how Google uses your Personal Information here: <a href="https://policies.google.com/privacy?hl=en" class="link">https://policies.google.com/privacy?hl=en</a>. You can also opt-out of Google Analytics here: <a href="https://tools.google.com/dlpage/gaoptout" class="link">https://tools.google.com/dlpage/gaoptout</a>.</li>
    //         <li>We share information about your use of the Site, your purchases, and your interaction with our ads on other websites with our advertising partners. We collect and share some of this information directly with our advertising partners, and in some cases through the use of cookies or other similar technologies (which you may consent to, depending on your location).</li>
    //       </ul>
    //     </div>

    //     <div class="section">
    //       <p class="textArea">
    //         For more information about how targeted advertising works, you can visit the Network Advertising Initiative's ("NAI") educational page at <a href="http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work" class="link">http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work</a>.
    //       </p>
    //       <p class="textArea">
    //         You can opt out of targeted advertising by:
    //       </p>
    //       <ul class="info-list">
    //         <li><em>FACEBOOK -</em> <a href="https://www.facebook.com/settings/?tab=ads" class="link">https://www.facebook.com/settings/?tab=ads</a></li>
    //         <li><em>GOOGLE -</em> <a href="https://www.google.com/settings/ads/anonymous" class="link">https://www.google.com/settings/ads/anonymous</a></li>
    //         <li><em>BING -</em> <a href="https://advertise.bingads.microsoft.com/en-us/resources/policies/personalized-ads" class="link">https://advertise.bingads.microsoft.com/en-us/resources/policies/personalized-ads</a></li>
    //       </ul>
    //     </div>

    //     <div class="section">
    //       <p class="textArea">
    //         Additionally, you can opt out of some of these services by visiting the Digital Advertising Alliance's opt-out portal at: <a href="http://optout.aboutads.info/" class="link">http://optout.aboutads.info/</a>.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Using Personal Information</h3>
    //       <p class="textArea">
    //         We use your personal Information to provide our services to you, which includes: offering products for sale, processing payments, shipping and fulfillment of your order, and keeping you up to date on new products, services, and offers.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Retention</h3>
    //       <p class="textArea">
    //         When you place an order through the Site, we will retain your Personal Information for our records unless and until you ask us to erase this information. For more information on your right of erasure, please see the 'Your rights' section below.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Automatic decision-making</h3>
    //       <p class="textArea">
    //         If you are a resident of the EEA, you have the right to object to processing based solely on automated decision-making (which includes profiling), when that decision-making has a legal effect on you or otherwise significantly affects you.
    //       </p>
    //       <p class="textArea">
    //         We engage in fully automated decision-making that has a legal or otherwise significant effect using customer data.
    //       </p>
    //       <p class="textArea">
    //         Our processor Shopify uses limited automated decision-making to prevent fraud that does not have a legal or otherwise significant effect on you.
    //       </p>
    //       <p class="textArea">
    //         Services that include elements of automated decision-making include:
    //       </p>
    //       <ul class="info-list">
    //         <li>Temporary denylist of IP addresses associated with repeated failed transactions. This denylist persists for a small number of hours.</li>
    //         <li>Temporary denylist of credit cards associated with denylisted IP addresses. This denylist persists for a small number of days.</li>
    //       </ul>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Your rights</h3>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">GDPR</h3>
    //       <p class="textArea">
    //         If you are a resident of the EEA, you have the right to access the Personal Information we hold about you, to port it to a new service, and to ask that your Personal Information be corrected, updated, or erased. If you would like to exercise these rights, please contact us through the contact information below.
    //       </p>
    //       <p class="textArea">
    //         Your Personal Information will be initially processed in Ireland and then will be transferred outside of Europe for storage and further processing, including to Canada and the United States. For more information on how data transfers comply with the GDPR, see Shopify's GDPR Whitepaper: <a href="https://help.shopify.com/en/manual/your-account/privacy/GDPR" class="link">https://help.shopify.com/en/manual/your-account/privacy/GDPR</a>.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Cookies</h3>
    //       <p class="textArea">
    //         A cookie is a small amount of information that's downloaded to your computer or device when you visit our Site. We use a number of different cookies, including functional, performance, advertising, and social media or content cookies. Cookies make your browsing experience better by allowing the website to remember your actions and preferences (such as login and region selection). This means you don't have to re-enter this information each time you return to the site or browse from one page to another. Cookies also provide information on how people use the website, for instance whether it's their first time visiting or if they are a frequent visitor.
    //       </p>
    //       <p class="textArea">
    //         We use the following cookies to optimize your experience on our Site and to provide our services.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Cookies Necessary for the Functioning of the Store</h3>
    //       <div class="table-container">
    //         <table class="cookie-table">
    //           <thead>
    //             <tr>
    //               <th>Name</th>
    //               <th>Function</th>
    //             </tr>
    //           </thead>
    //           <tbody>
    //             <tr><td>_ab</td><td>Used in connection with access to admin.</td></tr>
    //             <tr><td>_secure_session_id</td><td>Used in connection with navigation through a storefront.</td></tr>
    //             <tr><td>cart</td><td>Used in connection with shopping cart.</td></tr>
    //             <tr><td>cart_sig</td><td>Used in connection with checkout.</td></tr>
    //             <tr><td>cart_ts</td><td>Used in connection with checkout.</td></tr>
    //             <tr><td>checkout_token</td><td>Used in connection with checkout.</td></tr>
    //             <tr><td>secret</td><td>Used in connection with checkout.</td></tr>
    //             <tr><td>secure_customer_sig</td><td>Used in connection with customer login.</td></tr>
    //             <tr><td>storefront_digest</td><td>Used in connection with customer login.</td></tr>
    //             <tr><td>_shopify_u</td><td>Used to facilitate updating customer account information.</td></tr>
    //           </tbody>
    //         </table>
    //       </div>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Reporting and Analytics</h3>
    //       <div class="table-container">
    //         <table class="cookie-table">
    //           <thead>
    //             <tr>
    //               <th>Name</th>
    //               <th>Function</th>
    //             </tr>
    //           </thead>
    //           <tbody>
    //             <tr><td>_tracking_consent</td><td>Tracking preferences.</td></tr>
    //             <tr><td>_landing_page</td><td>Track landing pages</td></tr>
    //             <tr><td>_orig_referrer</td><td>Track landing pages</td></tr>
    //             <tr><td>_s</td><td>Shopify analytics.</td></tr>
    //             <tr><td>_shopify_fs</td><td>Shopify analytics.</td></tr>
    //             <tr><td>_shopify_s</td><td>Shopify analytics.</td></tr>
    //             <tr><td>_shopify_sa_p</td><td>Shopify analytics relating to marketing & referrals.</td></tr>
    //             <tr><td>_shopify_sa_t</td><td>Shopify analytics relating to marketing & referrals.</td></tr>
    //             <tr><td>_shopify_y</td><td>Shopify analytics.</td></tr>
    //             <tr><td>_y</td><td>Shopify analytics.</td></tr>
    //           </tbody>
    //         </table>
    //       </div>

    //       <p class="textArea">
    //         The length of time that a cookie remains on your computer or mobile device depends on whether it is a "persistent" or "session" cookie. Session cookies last until you stop browsing and persistent cookies last until they expire or are deleted. Most of the cookies we use are persistent and will expire between 30 minutes and two years from the date they are downloaded to your device.
    //       </p>
    //       <p class="textArea">
    //         You can control and manage cookies in various ways. Please keep in mind that removing or blocking cookies can negatively impact your user experience and parts of our website may no longer be fully accessible.
    //       </p>
    //       <p class="textArea">
    //         Most browsers automatically accept cookies, but you can choose whether or not to accept cookies through your browser controls, often found in your browser's "Tools" or "Preferences" menu. For more information on how to modify your browser settings or how to block, manage or filter cookies can be found in your browser's help file or through such sites as <a href="https://www.allaboutcookies.org" class="link">www.allaboutcookies.org</a>.
    //       </p>
    //       <p class="textArea">
    //         Additionally, please note that blocking cookies may not completely prevent how we share information with third parties such as our advertising partners. To exercise your rights or opt-out of certain uses of your information by these parties, please follow the instructions in the "Behavioural Advertising" section above.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Do Not Track</h3>
    //       <p class="textArea">
    //         Please note that because there is no consistent industry understanding of how to respond to "Do Not Track" signals, we do not alter our data collection and usage practices when we detect such a signal from your browser.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Changes</h3>
    //       <p class="textArea">
    //         We may update this Privacy Policy from time to time in order to reflect, for example, changes to our practices or for other operational, legal, or regulatory reasons.
    //       </p>
    //     </div>

    //     <div class="section">
    //       <h3 class="section-heading">Contact</h3>
    //       <p class="textArea">
    //         For more information about our privacy practices, if you have questions, or if you would like to make a complaint, please contact us by e-mail at: support@levisons.co.za or in contact via the details provided below:
    //       </p>
    //       <p class="textArea">
    //         Corner Rivonia Road And 5th Street, 8th Floor Sandton City Office Tower, Johannesburg, Gauteng, 2196, South Africa
    //       </p>
    //       <p class="textArea">
    //         Last updated: 10/10/2023
    //       </p>
    //       <p class="textArea">
    //         If you are not satisfied with our response to your complaint, you have the right to lodge your complaint with the relevant data protection authority.
    //       </p>
    //     </div>
    //   </div>

    //   <style> 
    //     .contentBody {
    //       margin-top: 16px;
    //     }

    //     .intro-text {
    //       margin-bottom: 24px;
    //       display: block;
    //       font-style: normal;
    //       font-weight: 400;
    //       font-size: 17.5px;
    //       color: #424242;
    //       letter-spacing: normal;
    //       line-height: 24.0625px;
    //       font-family: 'averta'; 
    //       opacity: 0.8;
    //     }

    //     .section {
    //       margin-bottom: 24px;
    //     }

    //     .section:last-child {
    //       margin-bottom: 0;
    //     }

    //     .section-heading {
    //       font-family: "Tenor Sans", sans-serif;
    //       font-size: 32px;
    //       font-weight: 400;
    //       color: #424242;
    //       margin-bottom: 2px;
    //       margin-top: 0;
    //       line-height: 40px;
    //       letter-spacing: normal;
    //     }

    //     .subsection-heading {
    //       font-family: 'averta';
    //       font-size: 17.5px;
    //       font-weight: 400;
    //       color: #424242;
    //       margin-bottom: 8px;
    //       margin-top: 24px;
    //       line-height: 24.0625px;
    //       text-decoration: underline;
    //       opacity: 0.8;
    //       &:first-of-type {
    //         margin-top: 0px;
    //       }
    //     }

    //     .textArea {
    //       display: block;
    //       margin-bottom: 8px;
    //       font-style: normal;
    //       font-weight: 400;
    //       font-size: 17.5px;
    //       color: #424242;
    //       letter-spacing: normal;
    //       line-height: 24.0625px;
    //       font-family: 'averta'; 
    //       opacity: 0.8;
    //     }

    //     .textArea:last-child {
    //       margin-bottom: 0; 
    //     }

    //     .info-list {
    //       padding-left: 20px;
    //       list-style-type: disc;
    //     }

    //     .info-list li {
    //       margin-bottom: 7px;
    //       font-family: 'averta';
    //       font-size: 17.5px;
    //       line-height: 24.0625px;
    //       color: #424242;
    //       opacity: 0.8;
    //       font-weight: 400;
    //     }

    //     .info-list li:last-child {
    //       margin-bottom: 0;
    //     }

    //     .link {
    //       color: #424242;             
    //       text-decoration: underline; 
    //       text-decoration-thickness: 1.5px;
    //       cursor: pointer;
    //     }

    //     .link:hover {
    //       text-decoration: none;            
    //     }

    //     .email-link {
    //       color: #424242;             
    //       text-decoration: underline; 
    //       text-decoration-thickness: 1.5px;
    //       cursor: pointer;
    //     }

    //     .email-link:hover {
    //       text-decoration: none;            
    //     }

    //     .table-container {
    //       margin: 0 0 24px 0;
    //       overflow-x: auto;
    //     }

    //     .cookie-table {
    //       border-collapse: collapse;
    //       font-weight: 400;
    //       line-height: 24.0625px;
    //       font-family: 'averta';
    //       font-size: 17.5px;
    //       color: #424242;
    //       opacity: 0.8;
    //       margin-bottom: 16px;
    //       width: 100%;
    //     }

    //     .cookie-table th {
    //       padding: 20px 0px 20px 20px;
    //       text-align: left;
    //       font-weight: 500;
    //       font-size: 17.5px;
    //       color: #424242;
    //       border-bottom: 1px solid rgba(66, 66, 66, 0.2);
    //     }

    //     .cookie-table td {
    //       padding: 20px 20px 20px 0;
    //       border-bottom: 1px solid rgba(66, 66, 66, 0.2);
    //     }

    //     .cookie-table tbody tr:last-child td {
    //       border-bottom: none;
    //     }

    //     .cookie-table th:first-child {
    //       padding-right: 20px;
    //       padding-left: 0px;
    //     }

    //     .cookie-table td:nth-child(even) {
    //       padding-left: 20px;
    //       padding-right: 0px;
    //     }

    //     @media screen and (max-width: 768px) {
    //       .intro-text {
    //         font-size: 15.5px;
    //         line-height: 21.3125px;
    //         margin-bottom: 17.625px;
    //       }

    //       .contentBody {
    //         margin-top: 14px;
    //       }

    //       .section {
    //         margin-bottom: 24px;
    //       }

    //       .section-heading {
    //         font-size: 23.5px;
    //         line-height: 29.375px;
    //         margin-bottom: 1.5px;
    //       }

    //       .subsection-heading {
    //         font-size: 15.5px;
    //         line-height: 21.3125px;
    //         margin-top: 16px;
    //         margin-bottom: 8px;
    //       }

    //       .textArea {
    //         font-size: 15.5px;
    //         margin-bottom: 8px;
    //         line-height: 21.3125px; 
    //       }

    //       .info-list li {
    //         font-size: 15.5px;
    //         line-height: 21.3125px;
    //         margin-bottom: 6.2px;
    //       }

    //       .table-container {
    //         margin: 0 0 17.625px 0;
    //       }

    //       .cookie-table {
    //         font-size: 15.5px;
    //         line-height: 21.3125px;
    //       }

    //       .cookie-table th {
    //         padding: 16px 0px 16px 16px;
    //       }

    //       .cookie-table td {
    //         padding: 16px 16px 16px 0;
    //       } 

    //       .cookie-table th:first-child {
    //         padding-right: 16px;
    //         padding-left: 0px;
    //       }

    //       .cookie-table td:nth-child(even) {
    //         padding-left: 16px;
    //         padding-right: 0px;
    //       }
    //     }
    //   </style>
    // `;
    
  return (
      // <PrivacyPolicyPage title="Privacy Policy" content={testingHtml}/>
      <PrivacyPolicyPage title={heading} content={content} />
  );
}

export const settings = {
  label: "Privacy Policy template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "Privacy Policy",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the privacy policy.",
    },
  ],
  blocks: [],
};

export default Component;


