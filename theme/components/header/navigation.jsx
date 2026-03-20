import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FDKLink } from "fdk-core/components";
import { convertActionToUrl } from "@gofynd/fdk-client-javascript/sdk/common/Utility";
import styles from "./styles/navigation.less";
import HamburgerIcon from "../../assets/images/hamburger.svg";
import CloseIcon from "../../assets/images/close.svg";
import ArrowDownIcon from "../../assets/images/arrow-down.svg";
import UserIcon from "../../assets/images/user.svg";
import WishlistIcon from "../../assets/images/single-row-wishlist.svg";
import { getLocaleDirection, isRunningOnClient } from "../../helper/utils";
import MegaMenu from "./mega-menu";
import { useGlobalTranslation } from "fdk-core/utils";
import { useParams } from "react-router-dom";
import I18Dropdown from "./i18n-dropdown";
import MegaMenuLarge from "./mega-menu-large";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import ProfileMobileIcon from "../../assets/images/profile_mobileicon.svg";
import SearchIcon from "../../assets/images/search-mobile.svg";
import Search from "./search";
import MobileSearchModal from "./mobile-search-modal";
import Modal from "../core/modal/modal";
import FyImage from "../core/fy-image/fy-image";
import ArrowRightIcon from "../../assets/images/ArrowRight.svg";
import SingleRowWishlistIcon from "../../assets/images/single-row-wishlist.svg";

function Navigation({
  fallbackLogo,
  reset,
  isSidebarNav,
  maxMenuLength = 0,
  customClass = {},
  navigationList,
  globalConfig,
  appInfo,
  checkLogin,
  languageIscCode,
  fpi,
  staticHeight,
}) {
  const { locale } = useParams();
  const { t } = useGlobalTranslation("translation");
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSidebarNav, setShowSidebarNav] = useState(true);
  const [sidebarl2Nav, setSidebarl2Nav] = useState({});
  const [sidebarl3Nav, setSidebarl3Nav] = useState({});
  const [activeItem, setActiveItem] = useState(null);
  const [hoveredL2Index, setHoveredL2Index] = useState(null);
  const [isClient, setIsClient] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState("");
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [selectedL1Nav, setSelectedL1Nav] = useState(null);

  const handleMouseEnter = (index) => {
    setActiveItem(index);
  };

  const handleMouseLeave = () => {
    setActiveItem(null);
    setHoveredL2Index(null);
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
  };

  const navWeightClassName = useMemo(() => {
    if (globalConfig?.nav_weight === "regular") {
      return styles.fwRegular;
    }
    if (globalConfig?.nav_weight === "bold") {
      return styles.fwBold;
    }
    return styles.fwSemibold;
  }, [globalConfig?.nav_weight]);

  const closeSidebarNav = () => {
    setShowSidebar(false);
    setShowSidebarNav(true);
    setSidebarl2Nav({ state: false });
    setSidebarl3Nav({ state: false });
    setSelectedL1Nav(null);
  };

  useEffect(() => {
    if (reset) {
      closeSidebarNav();
    }
  }, [reset]);


  // Ensure mobile search modal is only active below 768px
  useEffect(() => {
    if (!isRunningOnClient()) return;
    const mql = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mql.matches);
    update();
    if (mql.addEventListener) mql.addEventListener("change", update);
    else mql.addListener(update);
    return () => {
      if (mql.removeEventListener) mql.removeEventListener("change", update);
      else mql.removeListener(update);
    };
  }, []);



  const isHorizontalNav = navigationList?.length > 0 && !isSidebarNav;
  const isMegaMenu =
    isHorizontalNav &&
    globalConfig?.header_mega_menu === "header_mega_menu" &&
    globalConfig?.header_layout === "double";
  const isFullWidthMegamenu =
    globalConfig?.header_mega_menu === "header_mega_menu_fullwidth" && isHorizontalNav;
  const getNavigation = navigationList?.slice(0, maxMenuLength);

  const getShopLogoMobile = () =>
    appInfo?.mobile_logo?.secure_url ||
    appInfo?.logo?.secure_url ||
    fallbackLogo;

  const openSidebarNav = () => {
    setShowSidebar(true);
  };

  const getAnimate = (index) => {
    let animate = null;
    if (isClient) {
      if (activeItem === index) {
        animate = { opacity: 1, y: 0 };
      } else {
        animate = { opacity: 0, y: -20 };
      }
    }
    return animate;
  };

  const redirectToMenu = (menu, level) => {
    if (!menu.sub_navigation.length) {
      closeSidebarNav();
    } else {
      if (level === "l2") {
        setShowSidebarNav(false);
        setSidebarl3Nav((prev) => ({ ...prev, title: false, state: false }));
        setSidebarl2Nav({
          state: true,
          title: menu.display,
          navigation: menu.sub_navigation,
        });
        // Store the selected L1 navigation item to access its image
        setSelectedL1Nav(menu);
      }
      if (level === "l3") {
        setSidebarl2Nav((prev) => ({ ...prev, state: false }));
        setSidebarl3Nav({
          state: true,
          title: menu.display,
          navigation: menu.sub_navigation,
        });
      }
    }
  };

  const goBack = (level) => {
    if (level === "l2") {
      setSidebarl2Nav((prev) => ({ ...prev, state: true }));
      setSidebarl3Nav((prev) => ({ ...prev, title: false, state: false }));
    }
    if (level === "l1") {
      setSidebarl2Nav((prev) => ({ ...prev, title: false, state: false }));
      setShowSidebarNav(true);
      setSelectedL1Nav(null);
    }
  };


  const handleSearchClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isMobileViewport) {
      return;
    }
    setShowSidebar(false);
    setShowSearchModal(true);
  };


  return (
    <div className={customClass}>
      {true ? (
        <MegaMenuLarge
          headerNavigation={getNavigation}
          l1MenuClassName={navWeightClassName}
          staticHeight={staticHeight}
        ></MegaMenuLarge>
      ) : isMegaMenu ? (
        <MegaMenu
          headerNavigation={getNavigation}
          l1MenuClassName={navWeightClassName}
        ></MegaMenu>
      ) : isHorizontalNav ? (
        <nav className={`${styles.nav} ${customClass}`}>
          <AnimatePresence>
            <motion.ul
              className={styles.l1NavigationList}
              initial={isClient ? "hidden" : undefined}
              animate={isClient ? "visible" : undefined}
              exit={isClient ? "hidden" : undefined}
              variants={dropdownVariants}
              transition={{ duration: 0.3 }}
            >
              {getNavigation?.map((l1nav, index) => (
                <li
                  key={index}
                  className={`${styles.l1NavigationList__item} h5 ${styles.flexAlignCenter} ${styles.fontBody} ${navWeightClassName}`}
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={handleMouseLeave}
                >
                  {l1nav?.action?.page?.type === "external" ? (
                    <a
                      href={l1nav?.action?.page?.query?.url[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span
                        className={`${styles.menuTitle} ${styles.flexAlignCenter}`}
                      >
                        <span>{l1nav.display}</span>
                        {l1nav.sub_navigation?.length > 0 && (
                          <ArrowDownIcon
                            className={`${styles.menuIcon} ${styles.dropdownIcon}`}
                          />
                        )}
                      </span>
                    </a>
                  ) : (
                    <FDKLink action={l1nav?.action}>
                      <span
                        className={`${styles.menuTitle} ${styles.flexAlignCenter}`}
                      >
                        <span>{l1nav.display}</span>
                        {l1nav.sub_navigation?.length > 0 && (
                          <ArrowDownIcon
                            className={`${styles.menuIcon} ${styles.dropdownIcon}`}
                          />
                        )}
                      </span>
                    </FDKLink>
                  )}

                  <AnimatePresence>
                    {l1nav?.sub_navigation?.length > 0 && (
                      <motion.div
                        className={styles.l2NavigationListWrapper}
                        initial={isClient ? { opacity: 0, y: -20 } : null}
                        animate={() => getAnimate(index)}
                        exit={isClient ? { opacity: 0, y: -20 } : null}
                        transition={{ duration: 0.3 }}
                      >
                        <ul className={styles.l2NavigationList}>
                          {l1nav.sub_navigation.map((l2nav, l2Index) => (
                            <li
                              key={l2nav.display}
                              className={`${styles.l2NavigationList__item} b1 ${styles.fontBody}`}
                              onMouseEnter={() => setHoveredL2Index(l2Index)}
                              onMouseLeave={() => setHoveredL2Index(null)}
                            >
                              <div
                                className={
                                  styles["l2NavigationList__item--container"]
                                }
                              >
                                <FDKLink
                                  action={l2nav?.action}
                                  className={
                                    styles["l2NavigationList__item--wrapper"]
                                  }
                                >
                                  <span
                                    className={`${styles.menuItem} ${styles.flexAlignCenter} ${styles.justifyBetween}`}
                                  >
                                    <span>{l2nav.display}</span>
                                    {l2nav?.sub_navigation?.length > 0 && (
                                      <ArrowDownIcon
                                        className={`${styles.menuIcon} ${styles.arrowRightIcon}`}
                                      />
                                    )}
                                  </span>
                                </FDKLink>
                                <AnimatePresence>
                                  {l2nav.sub_navigation.length > 0 &&
                                    hoveredL2Index === l2Index && (
                                      <motion.ul
                                        className={styles.l3NavigationList}
                                        initial={
                                          isClient
                                            ? { opacity: 0, x: -20 }
                                            : null
                                        }
                                        animate={
                                          isClient ? { opacity: 1, x: 0 } : null
                                        }
                                        exit={
                                          isClient
                                            ? { opacity: 0, x: -20 }
                                            : null
                                        }
                                        transition={{ duration: 0.3 }}
                                      >
                                        {l2nav.sub_navigation.map((l3nav) => (
                                          <li
                                            key={`${l3nav.display}`}
                                            className={`${styles.l3NavigationList__item} b1 ${styles.fontBody}`}
                                          >
                                            <FDKLink
                                              action={l3nav?.action}
                                              className={`${styles["l3NavigationList__item--wrapper"]}`}
                                            >
                                              <span
                                                className={`${styles.menuItem} ${styles.flexAlignCenter}`}
                                              >
                                                <span>{l3nav.display}</span>
                                              </span>
                                            </FDKLink>
                                          </li>
                                        ))}
                                      </motion.ul>
                                    )}
                                </AnimatePresence>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </nav>
      ) : null}
      <button
        className={`${styles.icon} ${styles.flexCenter}`}
        style={{ display: isSidebarNav ? "flex" : "none" }}
        onClick={openSidebarNav}
        aria-label="open navigation"
      >
        <HamburgerIcon
          className={`${styles.hamburgerIcon}`}
        />
      </button>
      {/* Sidebar If */}
      <div>
        <motion.div
          className={`${styles.sidebar}`}
          initial={{ x: getLocaleDirection(fpi) === "rtl" ? "100%" : "-100%" }} // Start off-screen to the left
          animate={{
            x: showSidebar
              ? 0
              : getLocaleDirection(fpi) === "rtl"
                ? "100%"
                : "-100%",
          }} // Animate to 0 when open, back to -100% when closed
          transition={{ duration: 0.3, ease: "easeInOut" }}
          style={{
            position: "fixed",
            top: 0,
            insetInlineStart: 0,
            height: "100%",
            width: "100%",
          }}
        >
          <div
            className={`${styles.sidebar__header} ${styles.flexAlignCenter} ${styles.justifyBetween}`}
            style={{
              display: "flex",
            }}
          >
            <div className="flex items-center gap-3">

              <FDKLink to="/profile" onClick={() => {
                setShowSidebar(false);
                closeSidebarNav();
              }}>
                <ProfileMobileIcon
                  className={`${styles.profileMobileIcon}`}
                />
              </FDKLink>
              <FDKLink
                to="/wishlist"
                onClick={() => {
                  setShowSidebar(false);
                  closeSidebarNav();
                }}

              >
                <SingleRowWishlistIcon
                  className={"w-[13px] h-[13px]"}
                />
              </FDKLink>
            </div>


            <button
              type="button"
              className={styles.closeIcon}
              onClick={closeSidebarNav}
              aria-label={t("resource.facets.close_alt")}
            >
              <CloseIcon
                className={`${styles.menuIcon} ${styles.crossIcon} ${styles.sidebarIcon}`}
              />
            </button>
          </div>

          <nav className={styles.sidebar__navigation}>

            {/* search bar here on all l1, l2, l3
            <div
              className={styles.searchBar}
              onClick={handleSearchClick}
            >
              <input
                type="text"
                placeholder="Search"
                className={styles.searchInput}
                readOnly
                value={lastSearchQuery}
              />
              <button
                type="button"
                className={styles.searchButton}

                aria-label="Open search"
              >
                <SearchIcon
                />
              </button>
            </div> */}


            <ul
              key="l1_Nav"
              style={{ display: showSidebarNav ? "block" : "none" }}
            >
              {navigationList.map((nav, index) => (
                <li
                  key={`${nav.display}-${index}`}
                  className={`${styles["sidebar__navigation--item"]} ${styles.flexAlignCenter} ${styles.justifyBetween} ${styles.fontBody} h5`}
                  onClick={() => {
                    if (nav.sub_navigation?.length > 0) {
                      redirectToMenu(nav, "l2");
                    }
                  }}
                >
                  {nav?.action?.page?.type === "external" ? (
                    <a
                      href={nav?.action?.page?.query?.url[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.navLink}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowSidebar(false);
                        closeSidebarNav();
                      }}
                    >
                      {nav.display}
                    </a>
                  ) : convertActionToUrl(nav?.action) ? (
                    <FDKLink
                      className={styles.navLink}
                      action={nav?.action}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowSidebar(false);
                        closeSidebarNav();
                      }}
                    >
                      {nav.display}
                    </FDKLink>
                  ) : (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        if (nav.sub_navigation?.length > 0) {
                          redirectToMenu(nav, "l2");
                        } else {
                          setShowSidebar(false);
                          closeSidebarNav();
                        }
                      }}
                      className={styles.textEllipsis}
                    >
                      {nav.display}
                    </span>
                  )}
                  {nav?.sub_navigation?.length > 0 && (
                    <div onClick={() => redirectToMenu(nav, "l2")}
                      className={styles.arrowIconContainer}
                    >
                      <ArrowDownIcon
                        className={`${styles.arrowRightIcon} ${styles.sidebarIcon} ${styles.menuIcon}`}
                        style={{
                          display: "block",
                        }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {sidebarl2Nav.state && !sidebarl3Nav.state && (
              <motion.ul
                key="l2_Nav"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      duration: 0.35,
                      ease: "easeOut",
                      staggerChildren: 0.06,
                    },
                  },
                }}
              >
                  <motion.li
                    onClick={() => goBack("l1")}
                    className={`${styles["sidebar__navigation--item"]} ${styles.title
                      } ${styles.flexAlignCenter} ${styles.fontBody
                      } b1 ${styles.flexCenter}`}
                    style={{ display: sidebarl2Nav.title ? "flex" : "none" }}
                    variants={{
                      hidden: { opacity: 0, y: -10 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: 0.35,
                          ease: [0.25, 0.1, 0.25, 1],
                        },
                      },
                    }}
                  >
                    <ArrowDownIcon
                      className={`${styles.arrowLeftIcon} ${styles.sidebarIcon} ${styles.menuIcon}`}
                    />
                    <span className={`${styles.textEllipsis} ${styles.flexCenter}`}>
                      {sidebarl2Nav.title}
                    </span>
                  </motion.li>
                  {sidebarl2Nav.navigation.map((nav, index) => (
                    <motion.li
                      key={index}
                      className={`${styles["sidebar__navigation--item"]} ${styles.flexAlignCenter
                        } ${styles.flexAlignCenter} ${styles.fontBody} h5 ${styles.flexCenter}`}
                      variants={{
                        hidden: { opacity: 0, y: -10 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: 0.35,
                            ease: [0.25, 0.1, 0.25, 1],
                          },
                        },
                      }}
                      onClick={() => {
                        if (nav?.sub_navigation?.length) {
                          redirectToMenu(nav, "l3");
                        }
                      }}
                    >
                    {convertActionToUrl(nav?.action) ? (
                      <FDKLink
                        className={`${styles.navLink} ${styles.textEllipsis}${styles.flexCenter}`}
                        action={nav?.action}
                        onClick={(e) => {
                          e.stopPropagation();
                          goBack("l1");
                          closeSidebarNav();
                        }}
                      >
                        {nav.display}
                      </FDKLink>
                    ) : (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          if (nav?.sub_navigation?.length) {
                            redirectToMenu(nav, "l3");
                          } else {
                            goBack("l1");
                            closeSidebarNav();
                          }
                        }}
                        className={`${styles.textEllipsis} ${styles.flexCenter}`}
                      >
                        {nav.display}
                      </span>
                    )}
                    {nav?.sub_navigation?.length > 0 && (
                      <div onClick={() => redirectToMenu(nav, "l3")} className={styles.arrowIconContainer}>
                        <ArrowDownIcon
                          className={`${styles.arrowRightIcon} ${styles.sidebarIcon} ${styles.menuIcon}`}
                          style={{
                            display: "block",
                          }}
                        />
                      </div>
                    )}
                  </motion.li>
                ))}
              </motion.ul>
            )}
            {/* need to render image here - only show when L2 navigation is active and L1 category has an image */}
            {sidebarl2Nav.state && !sidebarl3Nav.state && selectedL1Nav?.image && (
              <div className={styles.imageContainer}>
                <FyImage
                  src={selectedL1Nav.image}
                  alt={selectedL1Nav.display}
                  sources={[
                    { breakpoint: { min: 1728 }, width: 725 },
                  ]}
                  defer={true}
                  isLazyLoaded={false}
                  showSkeleton={false}
                  showOverlay={false}
                  overlayColor="#ffffff"
                  overlayCustomClass={""}
                  globalConfig={globalConfig}
                  customClass={styles.imageContainer}
                  aspectRatio={1}
                  mobileAspectRatio={1}
                />
                {selectedL1Nav?.tags && selectedL1Nav.tags.length > 0 && (
                  <FDKLink action={selectedL1Nav?.action} className="py-[14px] flex justify-left items-center gap-2">
                    {selectedL1Nav.tags.map((tag, tagIndex) => (
                      <FDKLink key={tagIndex} action={selectedL1Nav?.action} className="text-[#D4AF37] text-sm font-normal tracking-normal leading-[140%] hover:text-[#E5C866] transition-colors duration-200 flex items-center justify-center gap-1 group">
                        <span className="uppercase">{tag.toUpperCase()}</span>
                        <ArrowRightIcon fill="#D4AF37" />
                      </FDKLink>
                    ))}
                  </FDKLink>
                )}
              </div>
            )}
            <AnimatePresence mode="wait">
              {sidebarl3Nav.state && (
                <motion.ul
                  key="l3_Nav"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        duration: 0.35,
                        ease: "easeOut",
                        staggerChildren: 0.06,
                      },
                    },
                    exit: {
                      opacity: 0,
                      transition: {
                        duration: 0.2,
                        ease: "easeIn",
                      },
                    },
                  }}
                >
                  <motion.li
                    onClick={() => goBack("l2")}
                    className={`${styles["sidebar__navigation--item"]} ${styles.title
                      } ${styles.flexAlignCenter} ${styles.justifyStart} ${styles.fontBody
                      } b1 ${styles.flexCenter}`}
                    style={{ display: sidebarl3Nav.title ? "flex" : "none" }}
                    variants={{
                      hidden: { opacity: 0, y: -10 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: 0.35,
                          ease: [0.25, 0.1, 0.25, 1],
                        },
                      },
                    }}
                  >
                    <ArrowDownIcon
                      className={`${styles.arrowLeftIcon} ${styles.sidebarIcon} ${styles.menuIcon}`}
                      style={{
                        display: "block",
                      }}
                    />

                    <span className={`${styles.textEllipsis} ${styles.flexCenter}`}>
                      {sidebarl3Nav.title}
                    </span>
                  </motion.li>
                  {sidebarl3Nav.navigation.map((nav, index) => (
                    <motion.li
                      key={index}
                      className={`${styles["sidebar__navigation--item"]} ${styles.flexAlignCenter
                        } ${styles.flexCenter} ${styles.fontBody} h5`}
                      variants={{
                        hidden: { opacity: 0, y: -10 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: 0.35,
                            ease: [0.25, 0.1, 0.25, 1],
                          },
                        },
                      }}
                    >
                    {convertActionToUrl(nav?.action) ? (
                      <FDKLink
                        action={nav?.action}
                        className={`${styles.navLink} ${styles.flexCenter}`}
                        onClick={() => {
                          goBack("l2");
                          closeSidebarNav();
                        }}
                      >
                        {nav.display}
                      </FDKLink>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          goBack("l2");
                          closeSidebarNav();
                        }}
                        className={`${styles.textEllipsis} ${styles.flexCenter}`}
                      >
                        {nav.display}
                      </button>
                     )}
                  </motion.li>
                ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </nav>


        </motion.div>
      </div>

      {/* Mobile search modal - only visible below 768px
      <div className="md:hidden">

        <Modal
          isOpen={showSearchModal}
          closeDialog={() => setShowSearchModal(false)}
          bodyClassName={styles.searchModalBody}
          containerClassName={styles.searchModalContainer}
          modalType="right-modal"
          hideHeader
        >
          <MobileSearchModal
            isOpen={showSearchModal}
            onClose={() => setShowSearchModal(false)}
            onBackToSidebar={() => {
              setShowSearchModal(false);
              setShowSidebar(true);
            }}
            lastSearchQuery={lastSearchQuery}
            onSearchNavigate={(query) => setLastSearchQuery(query || "")}
            fpi={fpi}
            globalConfig={globalConfig}
            screen="mobile"
          />
        </Modal>
      </div> */}
    </div>
  );
}

export default Navigation;
