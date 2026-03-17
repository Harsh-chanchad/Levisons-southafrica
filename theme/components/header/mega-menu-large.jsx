import React, {
  useMemo,
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFPI, useGlobalStore } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import styles from "./styles/mega-menu-large.less";
import FyImage from "../core/fy-image/fy-image";
import ArrowRightIcon from "../../assets/images/ArrowRight.svg";

function MegaMenuLarge({
  headerNavigation,
  l1MenuClassName = "",
  staticHeight,
}) {
  const [activeIndex, setActiveIndex] = useState(null);
  const leaveTimeoutRef = useRef(null);

  const clearLeaveTimeout = useCallback(() => {
    if (leaveTimeoutRef.current != null) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (index) => {
      clearLeaveTimeout();
      setActiveIndex(index);
    },
    [clearLeaveTimeout],
  );

  const scheduleClose = useCallback(() => {
    clearLeaveTimeout();
    leaveTimeoutRef.current = setTimeout(() => {
      leaveTimeoutRef.current = null;
      setActiveIndex(null);
    }, 200);
  }, [clearLeaveTimeout]);

  useEffect(() => {
    return () => clearLeaveTimeout();
  }, [clearLeaveTimeout]);

  // Lock body scroll when megamenu is open so hover + scroll doesn't close it
  useEffect(() => {
    if (activeIndex !== null) {
      document.body.classList.add("remove-scroll");
    } else {
      document.body.classList.remove("remove-scroll");
    }
    return () => document.body.classList.remove("remove-scroll");
  }, [activeIndex]);

  const isBrandsMenu = (menu) =>
    menu?.tags?.includes("Brand Model") || menu?.display === "Brands";

  return (
    <div className={`${styles.headerNavigation}`}>
      {headerNavigation.map((menu, index) => {
        const isBrands = isBrandsMenu(menu);
        const isOpen = activeIndex === index;

        return (
          <div
            key={index}
            link={menu.link}
            className={`${styles.navigationItem} ${isOpen ? styles.navigationItemActive : ""}`}
            // IMPORTANT: no hover handlers here anymore
          >
            {/* L1 TEXT AREA */}
            <div
              className={`${styles.l1Category} ${l1MenuClassName}`}
              onMouseEnter={() => openMenu(index)}
              onMouseLeave={() => scheduleClose()}
            >
              <h5 className={`${styles.l1CategoryHeading}`}>
                <FDKLink action={menu?.action}>{menu.display}</FDKLink>
              </h5>
            </div>

            {/* DROPDOWN */}
            {isBrands ? (
              <AnimatePresence mode="wait">
                {isOpen && (
                  <BrandsMegamenu
                    navigation={menu}
                    staticHeight={staticHeight}
                    menuIndex={index}
                    activeIndex={activeIndex}
                    onEnter={clearLeaveTimeout}
                    onLeave={scheduleClose}
                  />
                )}
              </AnimatePresence>
            ) : (
              // non-brand menus: wrap so hover over dropdown keeps menu open
              <div
                onMouseEnter={clearLeaveTimeout}
                onMouseLeave={scheduleClose}
              >
                <Megamenu
                  navigation={menu}
                  staticHeight={staticHeight}
                  isHovered={isOpen}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const BrandsMegamenu = ({ navigation, staticHeight, onEnter, onLeave }) => {
  const fpi = useFPI();
  const { themeHeaderHeight = 0 } = useGlobalStore(fpi.getters.CUSTOM_VALUE);

  if (!navigation?.sub_navigation?.length) {
    return null;
  }

  const dynamicStyles = {
    "--theme-header-height": `${themeHeaderHeight || staticHeight}px`,
  };

  // Similar to `theme/page-layouts/privacy-policy/privacy-policy.jsx`
  const containerVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: "easeOut",
        staggerChildren: 0.06,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: {
        duration: 0.2,
        ease: "easeIn",
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <motion.div
      className={`${styles.brandsMegamenuWrapper} ${styles.brandsMegamenuActive}`}
      style={dynamicStyles}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onMouseEnter={onEnter} // keeps it open when cursor moves into dropdown
      onMouseLeave={onLeave} // schedules close when leaving dropdown
    >
      <motion.div
        className={styles.brandsMegamenuContent}
        variants={containerVariants}
      >
        <ul className={styles.brandsList}>
          {navigation.sub_navigation.map((brand, index) => (
            <motion.li
              key={index}
              className={styles.brandItem}
              variants={itemVariants}
            >
              <FDKLink action={brand?.action} className={styles.brandLink}>
                {brand.display.toUpperCase()}
              </FDKLink>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
};

const Megamenu = ({ navigation, staticHeight, isHovered = false }) => {
  const fpi = useFPI();
  const { themeHeaderHeight = 0 } = useGlobalStore(fpi.getters.CUSTOM_VALUE);
  const groupedNav = useMemo(() => {
    const column = !!navigation?.image ? 7 : 8;
    const result = Array.from({ length: column }, () => []);

    navigation?.sub_navigation?.forEach((item, index) => {
      const groupIndex = index % column;
      result[groupIndex].push(item);
    });

    return result;
  }, [navigation?.sub_navigation, navigation?.image]);

  if (!navigation?.sub_navigation?.length) {
    return null;
  }

  const dynamicStyles = {
    "--theme-header-height": `${themeHeaderHeight || staticHeight}px`,
  };

  // Animation variants - same as Brands menu (top to bottom)
  const l2ContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.35,
        ease: "easeOut",
        staggerChildren: 0.06,
      },
    },
  };

  const l2ItemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const l3ContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.35,
        ease: "easeOut",
        staggerChildren: 0.06,
      },
    },
  };

  const l3ItemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <div className={styles.megamenuWrapper} style={dynamicStyles}>
      <div className={styles.megamenuContainer}>
        <div className={styles.megamenuContent}>
          <motion.div
            className={`${styles.l2Container}`}
            variants={l2ContainerVariants}
            initial="hidden"
            animate={isHovered ? "visible" : "hidden"}
          >
            {groupedNav.map((l2Navigation, index) => (
              <div key={`col_${index}`} className={styles.l2Column}>
                {l2Navigation.map((l2Menu, l2index) => (
                  <motion.div
                    key={`${l2Menu.display}_${l2index}`}
                    className={`${styles.l2NavigationBlock}`}
                    variants={l2ItemVariants}
                  >
                    <FDKLink
                      action={l2Menu?.action}
                      className={`${styles.l2NavigationItem}`}
                    >
                      <NavLogo nav={l2Menu} />
                      <div className={`${styles.l2NavigationText}`}>
                        {l2Menu.display}
                      </div>
                    </FDKLink>
                    {!!l2Menu?.sub_navigation?.length && (
                      <motion.div
                        className={`${styles.l3NavigationBlock}`}
                        variants={l3ContainerVariants}
                        initial="hidden"
                        animate={isHovered ? "visible" : "hidden"}
                      >
                        {l2Menu?.sub_navigation.map((l3Menu, l3index) => (
                          <motion.div
                            key={`${l3Menu.display}_${l3index}`}
                            variants={l3ItemVariants}
                          >
                            <FDKLink
                              action={l3Menu?.action}
                              className={`${styles.l3NavigationItem}`}
                            >
                              <NavLogo nav={l3Menu} />
                              <div className={`${styles.l3NavigationText}`}>
                                {l3Menu.display}
                              </div>
                            </FDKLink>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            ))}
          </motion.div>
          {!!navigation?.image && (
            <div className={`${styles.navigationImage}`}>
              <FDKLink
                action={navigation?.action}
                className="w-full h-full block"
              >
                <FyImage
                  src={navigation.image}
                  sources={[
                    { breakpoint: { min: 1728 }, width: 725 },
                    { breakpoint: { min: 1512 }, width: 634 },
                    { breakpoint: { min: 1296 }, width: 542 },
                    { breakpoint: { min: 1080 }, width: 447 },
                    { breakpoint: { min: 900 }, width: 370 },
                    { breakpoint: { min: 720 }, width: 294 },
                    { breakpoint: { min: 540 }, width: 50 },
                    { breakpoint: { min: 360 }, width: 50 },
                    { breakpoint: { min: 180 }, width: 50 },
                  ]}
                  defer={true}
                  alt={navigation?.display}
                  isFixedAspectRatio={false}
                />
                {navigation?.tags && navigation.tags.length > 0 && (
                  <div className="p-4 flex justify-center items-center gap-2">
                    {navigation.tags.map((tag, tagIndex) => (
                      <FDKLink
                        key={tagIndex}
                        action={navigation?.action}
                        className="text-[#D4AF37] text-sm font-normal tracking-normal leading-[140%] hover:text-[#E5C866] transition-colors duration-200 flex items-center justify-center gap-1 group"
                      >
                        <span className="uppercase">{tag.toUpperCase()}</span>
                        <ArrowRightIcon fill="#D4AF37" />
                      </FDKLink>
                    ))}
                  </div>
                )}
              </FDKLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const NavLogo = ({ nav }) => {
  const logo = nav?.image?.replace("original", "resize-w:50");

  if (!nav?.image) {
    return null;
  }

  return (
    <img
      className={styles.navLogo}
      src={logo}
      alt={nav.display}
      loading="lazy"
      fetchpriority="low"
    />
  );
};

export default MegaMenuLarge;
