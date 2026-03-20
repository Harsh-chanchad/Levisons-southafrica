import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FDKLink } from "fdk-core/components";
import styles from "./footer.less";
import useHeader from "../header/useHeader";
import SocialLinks from "../socail-media/socail-media";
import { useGlobalTranslation } from "fdk-core/utils";
import FyImage from "../core/fy-image/fy-image";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import RightArrowWhiteIcon from "../../assets/images/right-arrow-white.svg";
import { newsletter_email } from "../../helper/constant";
import { useSnackbar } from "../../helper/hooks/hooks";

function Footer({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const location = useLocation();
  const { globalConfig, FooterNavigation, contactInfo } = useHeader(fpi);
  const [isMobile, setIsMobile] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openNavigationItems, setOpenNavigationItems] = useState(new Set());
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSnackbar } = useSnackbar();
  const isPDP = /^\/product\/[^/]+\/?$/.test(location.pathname);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(max-width: 767px)");
      setIsMobile(mq.matches);

      const handler = (e) => setIsMobile(e.matches);

      if (mq.addEventListener) {
        mq.addEventListener("change", handler);
      } else if (mq.addListener) {
        mq.addListener(handler);
      }

      return () => {
        if (mq.removeEventListener) {
          mq.removeEventListener("change", handler);
        } else if (mq.removeListener) {
          mq.removeListener(handler);
        }
      };
    }
  }, []);

  const footerPaymentImage = globalConfig?.footer_payment_image_desktop || "";
  const footerImage = globalConfig?.footer_image || "";
  const isFooterHidden = useMemo(() => {
    const regex =
      /^\/refund\/order\/([^/]+)\/shipment\/([^/]+)$|^\/cart\/bag\/?$|^\/cart\/checkout\/?$/;
    return regex.test(location?.pathname);
  }, [location?.pathname]);

  const titleTextValue = globalConfig?.footer_subscribe_title;
  const subscribeTextValue = globalConfig?.footer_subscribe_text;

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleNavigationItem = (index) => {
    setOpenNavigationItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const validateEmail = (email) => {
    return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email);
  };

  const handleEmailChange = (event) => {
    setNewsletterEmail(event.target.value);
  };

  const submitNewsletter = async () => {
    if (isSubmitting) {
      return;
    }

    if (newsletterEmail.length === 0) {
      showSnackbar("Please enter your email address", "error");
      return;
    }

    const isEmailValid = validateEmail(newsletterEmail);
    if (!isEmailValid) {
      showSnackbar("Please enter a valid email address", "error");
      return;
    }

    setIsSubmitting(true);

    const email_body = {
      email: newsletterEmail,
      form_id: window?.newsletter_form_id || "levisons_newsletter",
    };

    try {
      const response = await fetch(
        `${newsletter_email()}/ext/newsletter/application/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(email_body),
        },
      );
      if (response.status === 200) {
        showSnackbar(
          "Subscription successful! Watch your inbox for updates.",
          "success",
        );
        setNewsletterEmail("");
      } else {
        throw new Error("Subscription failed");
      }
    } catch (err) {
      console.error("Newsletter subscription error:", err);
      showSnackbar("Failed to subscribe. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <footer
        className={`${styles.footer} ${isFooterHidden ? styles.footerHidden : ""} ${styles.displayOnDesktop}`}
      >
        <div className={styles.footerTop}>
          <div className={styles.footerTopLeft}>
            <div className={styles.footerTopLeftItemListContainer}>
              {FooterNavigation?.map((item, index) => (
                <div className={styles.footerTopLeftItemList} key={index}>
                  <div className={styles.footerTopLeftItemListTitle}>
                    {item.display || item.title}
                  </div>
                  <div className={styles.footerTopLeftItemListItems}>
                    {item.sub_navigation?.map((subItem, subIndex) => {
                      const label = subItem.display || subItem.title || "";
                      const isStoreLocator = /store\s*locator/i.test(label);
                      return (
                        <FDKLink
                          key={subIndex}
                          {...(isStoreLocator
                            ? { to: "/locate-us" }
                            : { action: subItem.action })}
                          className={styles.footerTopLeftItemListLink}
                        >
                          {label}
                        </FDKLink>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.footerTopLeftContactInfoContainer}>
              <div className={styles.footerTopLeftContactInfoTitle}>
                Stay in touch.
              </div>

              <div className={styles.footerTopLeftContactInfoSocialLinks}>
                <SocialLinks
                  fpi={fpi}
                  social_links={contactInfo?.social_links}
                />
              </div>
            </div>
          </div>

          <div className={styles.footerTopRight}>
            <div className={styles.footerTopRightLogo}>
              <FyImage
                src={footerImage}
                alt={t("resource.footer.logo_alt_text") || "Footer Logo"}
                customClass={styles.footerRightImage}
                isLazyLoaded={false}
                isImageCoverCenter={true}
                defer={false}
                aspectRatio={1.4}
                sources={[
                  { breakpoint: { min: 1440 }, width: 1080 },
                  { breakpoint: { min: 1024 }, width: 820 },
                  { breakpoint: { min: 768 }, width: 700 },
                  { breakpoint: { max: 767 }, width: 760 },
                ]}
              />
            </div>
            <div className={styles.footerTopRightSubscribe}>
              <div className={styles.footerTopRightSubscribeTitle}>
                {titleTextValue}
              </div>
              <div className={styles.footerTopRightSubscribeText}>
                {subscribeTextValue}
              </div>
              <div className={styles.footerTopRightSubscribeForm}>
                <input
                  type="email"
                  placeholder="your-email@example.com"
                  className={styles.footerTopRightSubscribeInput}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button className={styles.footerTopRightSubscribeButton}>
                  <SvgWrapper
                    svgSrc="right-subscribe"
                    className={styles.footerTopRightSubscribeButtonIcon}
                    onClick={submitNewsletter}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
      <footer
        className={`${styles.footer} ${styles.mobileFooter} ${isFooterHidden ? styles.footerHidden : ""} ${styles.displayOnMobile}`}
      >
        <div
          className={`${styles.mobileFooterTop} ${styles.mobileFooterLogoContainer}`}
        >
          <FyImage
            src={footerImage}
            alt={t("resource.footer.logo_alt_text") || "Footer Logo"}
            customClass={styles.mobileFooterLogo}
            isLazyLoaded={false}
            isImageCoverCenter={true}
            defer={false}
            aspectRatio={1.4}
            mobileAspectRatio={1.4}
            sources={[
              { breakpoint: { min: 481 }, width: 474 },
              { breakpoint: { max: 480 }, width: 474 },
            ]}
          />
        </div>
        <div className={styles.mobileFooterTop}>
          <div className={styles.mobileFooterSubscribeDropdown}>
            <div
              className={styles.mobileFooterSubscribeDropdownHeader}
              onClick={toggleDropdown}
            >
              <div className={styles.mobileFooterSubscribeDropdownTitle}>
                {titleTextValue}
              </div>
              <div className={styles.mobileFooterSubscribeContent}>
                <div className={styles.mobileFooterSubscribeText}>
                  {subscribeTextValue}
                </div>
                <div className={styles.mobileFooterSubscribeForm}>
                  <input
                    type="email"
                    placeholder="your-email@example.com"
                    className={styles.mobileFooterSubscribeInput}
                    value={newsletterEmail}
                    onChange={handleEmailChange}
                  />
                  <button
                    className={styles.mobileFooterSubscribeButton}
                    disabled={isSubmitting}
                    onClick={submitNewsletter}
                  >
                    <SvgWrapper
                      svgSrc="right-subscribe"
                      className={styles.mobileFooterSubscribeButtonIcon}
                      onClick={submitNewsletter}
                    />
                  </button>
                </div>
              </div>
            </div>
            <div
              className={`${styles.mobileFooterSubscribeDropdownContent} ${isDropdownOpen ? styles.open : ""}`}
            >
              <div className={styles.mobileFooterNavigationItems}>
                {FooterNavigation?.map((item, index) => {
                  const isItemOpen = openNavigationItems.has(index);
                  return (
                    <div
                      className={styles.mobileFooterNavigationItem}
                      key={index}
                    >
                      <div
                        className={styles.mobileFooterNavigationItemHeader}
                        onClick={() => toggleNavigationItem(index)}
                      >
                        <div className={styles.mobileFooterNavigationItemTitle}>
                          {item.display || item.title}
                        </div>
                        <SvgWrapper
                          svgSrc="right-arrow-white"
                          className={`${styles.mobileFooterNavigationItemIcon} ${isItemOpen ? styles.open : ""}`}
                        />
                      </div>
                      {isItemOpen && (
                        <div className={styles.mobileFooterNavigationItemLinks}>
                          {item.sub_navigation?.map((subItem, subIndex) => {
                            const label =
                              subItem.display || subItem.title || "";
                            const isStoreLocator = /store\s*locator/i.test(
                              label,
                            );
                            return (
                              <FDKLink
                                key={subIndex}
                                {...(isStoreLocator
                                  ? { to: "/locate-us" }
                                  : { action: subItem.action })}
                                className={
                                  styles.mobileFooterNavigationItemLink
                                }
                              >
                                {label}
                              </FDKLink>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={styles.mobileFooterContactInfo}>
            <div className={styles.mobileFooterContactInfoTitle}>
              Stay in touch.
            </div>
            <div className={styles.mobileFooterContactInfoSocialLinks}>
              <SocialLinks fpi={fpi} social_links={contactInfo?.social_links} />
            </div>
          </div>
        </div>
      </footer>

      <div className={styles.footerBottom}>
        {footerPaymentImage && (
          <div className={styles.footerBottomLogo}>
            <FyImage
              src={footerPaymentImage}
              alt={t("resource.footer.logo_alt_text") || "Footer Logo"}
              customClass={styles.footerBottomPaymentImage}
              isLazyLoaded={false}
              defer={false}
              aspectRatio={7.5}
              mobileAspectRatio={7.81}
              sources={[
                { breakpoint: { min: 1440 }, width: 600 },
                { breakpoint: { min: 1024 }, width: 500 },
                { breakpoint: { min: 768 }, width: 400 },
                { breakpoint: { max: 767 }, width: 300 },
              ]}
            />
          </div>
        )}
        <div className={styles.footerBottomContent}>
          {contactInfo?.copyright_text && (
            <div className={styles.footerBottomCopyright}>
              {contactInfo?.copyright_text}
            </div>
          )}
          {/* about us */}
          <FDKLink to="/locate-us" className={styles.storesLink}>
            <SvgWrapper svgSrc="location" className={styles.locationIcon} />
            <span className={styles.storesText}>Stores</span>
          </FDKLink>

          {globalConfig?.footer_about_us_url && (
            <FDKLink
              action={globalConfig?.footer_about_us_url}
              className={styles.footerBottomLink}
            >
              {/* {contactInfo?.about_us_text} */}
              About Us
            </FDKLink>
          )}

          {globalConfig?.footer_blog_url && (
            <FDKLink
              action={globalConfig?.footer_blog_url}
              className={styles.footerBottomLink}
            >
              Blog
            </FDKLink>
          )}

          {globalConfig?.footer_privacy_policy_url && (
            <FDKLink
              action={globalConfig?.footer_privacy_policy_url}
              className={styles.footerBottomLink}
            >
              Privacy Policy
            </FDKLink>
          )}

          {globalConfig?.footer_return_refund_policy_url && (
            <FDKLink
              action={globalConfig?.footer_return_refund_policy_url}
              className={styles.footerBottomLink}
            >
              Return / Refund Policy
            </FDKLink>
          )}

          {globalConfig?.footer_shipping_policy_url && (
            <FDKLink
              action={globalConfig?.footer_shipping_policy_url}
              className={styles.footerBottomLink}
            >
              Shipping Policy
            </FDKLink>
          )}
          {globalConfig?.footer_terms_of_service_url && (
            <FDKLink
              action={globalConfig?.footer_terms_of_service_url}
              className={styles.footerBottomLink}
            >
              Terms of Service
            </FDKLink>
          )}
        </div>
      </div>
    </>
  );
}

export default Footer;
