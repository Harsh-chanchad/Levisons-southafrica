import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FDKLink } from "fdk-core/components";
import styles from "./footer.less";
import useHeader from "../header/useHeader";
import SocialLinks from "../socail-media/socail-media";
import { useGlobalTranslation } from "fdk-core/utils";
import fallbackFooterLogo from "../../assets/images/logo-footer.png";
import FyImage from "../core/fy-image/fy-image";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
function Footer({ fpi }) {
  const { t } = useGlobalTranslation("translation");
  const location = useLocation();
  const { globalConfig, FooterNavigation, contactInfo } = useHeader(fpi);
  const [isMobile, setIsMobile] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openNavigationItems, setOpenNavigationItems] = useState(new Set());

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
  console.log("footerImage", footerImage);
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


  return (
    <>

      <footer className={`${styles.footer} ${isFooterHidden ? styles.footerHidden : ''} ${styles.displayOnDesktop}`}>
        <div className={styles.footerTop}>
          <div className={styles.footerTopLeft}>
            <div className={styles.footerTopLeftItemListContainer}>
              {FooterNavigation?.map((item, index) => (
                <div className={styles.footerTopLeftItemList} key={index}>
                  <div className={styles.footerTopLeftItemListTitle}>{item.display || item.title}</div>
                  <div className={styles.footerTopLeftItemListItems}>
                    {item.sub_navigation?.map((subItem, subIndex) => (
                      <FDKLink
                        key={subIndex}
                        action={subItem.action}
                        className={styles.footerTopLeftItemListLink}
                      >
                        {subItem.display || subItem.title}
                      </FDKLink>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.footerTopLeftContactInfoContainer}>
              <div className={styles.footerTopLeftContactInfoTitle}>Stay in touch.</div>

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
                defer={false}
                aspectRatio={1.49}

              />
            </div>
            <div className={styles.footerTopRightSubscribe}>
              <div className={styles.footerTopRightSubscribeTitle}>{titleTextValue}</div>
              <div className={styles.footerTopRightSubscribeText}>{subscribeTextValue}</div>
              <div className={styles.footerTopRightSubscribeForm}>
                <input
                  type="email"
                  placeholder="your-email@example.com"
                  className={styles.footerTopRightSubscribeInput}
                />
                <button className={styles.footerTopRightSubscribeButton}>
                  <SvgWrapper
                    svgSrc="right-subscribe"
                    className={styles.footerTopRightSubscribeButtonIcon}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

      </footer>
      <footer className={`${styles.footer} ${styles.mobileFooter} ${isFooterHidden ? styles.footerHidden : ''} ${styles.displayOnMobile}`}>
        <div className={styles.mobileFooterTop}>
          <div className={styles.mobileFooterSubscribeDropdown}>
            <div className={styles.mobileFooterSubscribeDropdownHeader} onClick={toggleDropdown}>
              <div className={styles.mobileFooterSubscribeDropdownTitle}>{titleTextValue}</div>
              <div className={styles.mobileFooterSubscribeContent}>
                <div className={styles.mobileFooterSubscribeText}>{subscribeTextValue}</div>
                <div className={styles.mobileFooterSubscribeForm}>
                  <input
                    type="email"
                    placeholder="your-email@example.com"
                    className={styles.mobileFooterSubscribeInput}
                  />
                  <button className={styles.mobileFooterSubscribeButton}>
                    <SvgWrapper
                      svgSrc="right-subscribe"
                      className={styles.mobileFooterSubscribeButtonIcon}
                    />
                  </button>
                </div>
              </div>
            </div>
            <div className={`${styles.mobileFooterSubscribeDropdownContent} ${isDropdownOpen ? styles.open : ''}`}>
              <div className={styles.mobileFooterNavigationItems}>
                {FooterNavigation?.map((item, index) => {
                  const isItemOpen = openNavigationItems.has(index);
                  return (
                    <div className={styles.mobileFooterNavigationItem} key={index}>
                      <div
                        className={styles.mobileFooterNavigationItemHeader}
                        onClick={() => toggleNavigationItem(index)}
                      >
                        <div className={styles.mobileFooterNavigationItemTitle}>{item.display || item.title}</div>
                        <SvgWrapper
                          svgSrc="accordion-arrow"
                          className={`${styles.mobileFooterNavigationItemIcon} ${isItemOpen ? styles.open : ''}`}
                        />
                      </div>
                      {isItemOpen && (
                        <div className={styles.mobileFooterNavigationItemLinks}>
                          {item.sub_navigation?.map((subItem, subIndex) => (
                            <FDKLink
                              key={subIndex}
                              action={subItem.action}
                              className={styles.mobileFooterNavigationItemLink}
                            >
                              {subItem.display || subItem.title}
                            </FDKLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={styles.mobileFooterContactInfo}>
            <div className={styles.mobileFooterContactInfoTitle}>Stay in touch.</div>
            <div className={styles.mobileFooterContactInfoSocialLinks}>
              <SocialLinks
                fpi={fpi}
                social_links={contactInfo?.social_links}
              />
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
          {
            globalConfig?.footer_about_us_url && (
              <FDKLink
                action={globalConfig?.footer_about_us_url}
                className={styles.footerBottomLink}
              >
                {/* {contactInfo?.about_us_text} */}
                About Us
              </FDKLink>
            )
          }

          {
            globalConfig?.footer_blog_url && (
              <FDKLink
                action={globalConfig?.footer_blog_url}
                className={styles.footerBottomLink}
              >
                Blog
              </FDKLink>
            )
          }

          {
            globalConfig?.footer_privacy_policy_url && (
              <FDKLink
                action={globalConfig?.footer_privacy_policy_url}
                className={styles.footerBottomLink}
              >
                Privacy Policy
              </FDKLink>
            )}

          {
            globalConfig?.footer_return_refund_policy_url && (
              <FDKLink
                action={globalConfig?.footer_return_refund_policy_url}
                className={styles.footerBottomLink}
              >
                Return / Refund Policy
              </FDKLink>
            )}

          {
            globalConfig?.footer_shipping_policy_url && (
              <FDKLink
                action={globalConfig?.footer_shipping_policy_url}
                className={styles.footerBottomLink}
              >
                Shipping Policy
              </FDKLink>
            )}
          {
            globalConfig?.footer_terms_of_service_url && (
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

  )

}

export default Footer;
