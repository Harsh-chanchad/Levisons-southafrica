import React, { useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FDKLink } from "fdk-core/components";
import "./styles.global.less";
import Loader from "../loader/loader";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import { useMobile } from "../../helper/hooks/useMobile";

const SliderVideoWithControls = ({
  containerClassName = "",
  videoClassName = "",
  src,
  poster,
}) => {
  const localVideoRef = React.useRef(null);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const isMobile = useMobile(767);
  const playIcon = isMobile ? "video-play-extra-small" : "video-play-small";
  const pauseIcon = isMobile
    ? "video-pause-extra-small"
    : "video-pause-small";
  const muteIcon = isMobile ? "video-mute-extra-small" : "video-mute-small";
  const unmuteIcon = isMobile
    ? "video-unmute-extra-small"
    : "video-unmute-small";

  React.useEffect(() => {
    const videoElement = localVideoRef.current;
    if (!videoElement) {
      return;
    }
    videoElement.muted = isMuted;
  }, [isMuted]);

  const toggleMute = React.useCallback(() => {
    const videoElement = localVideoRef.current;
    if (!videoElement) {
      return;
    }
    const nextMuted = !videoElement.muted;
    videoElement.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const togglePlayPause = React.useCallback(() => {
    const videoElement = localVideoRef.current;
    if (!videoElement) {
      return;
    }

    if (videoElement.paused) {
      const playPromise = videoElement.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      videoElement.pause?.();
    }
  }, []);

  return (
    <div className={`relative w-full overflow-hidden ${containerClassName}`}>
      <video
        ref={localVideoRef}
        className={`block ${videoClassName}`}
        src={src}
        autoPlay
        muted={isMuted}
        playsInline
        loop
        preload="auto"
        poster={poster}
        webkitPlaysInline="true"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <div className="slider-video-controls">
        <button
          type="button"
          onClick={togglePlayPause}
          className="slider-video-control-btn"
          aria-label={isPlaying ? "Pause video" : "Play video"}
        >
          {isPlaying ? (
            <SvgWrapper
              svgSrc={pauseIcon}
              className="slider-video-control-icon"
            />
          ) : (
            <SvgWrapper
              svgSrc={playIcon}
              className="slider-video-control-icon"
            />
          )}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className="slider-video-control-btn"
          aria-label={isMuted ? "Unmute video" : "Mute video"}
        >
          {isMuted ? (
            <SvgWrapper
              svgSrc={muteIcon}
              className="slider-video-control-icon"
            />
          ) : (
            <SvgWrapper
              svgSrc={unmuteIcon}
              className="slider-video-control-icon"
            />
          )}
        </button>
      </div>
    </div>
  );
};

const HomeHubSlider = ({ props = {}, blocks = [] }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [videoModal, setVideoModal] = React.useState({
    isOpen: false,
    videoSrc: "",
  });
  const [isModalVideoLoading, setIsModalVideoLoading] = React.useState(true);
  const videoRef = React.useRef(null);

  const {
    background_color,
    headline,
    subline,
    header_position,
    header_position_tablet,
    header_position_mobile,
    subline_color,
    subline_color_tablet,
    subline_color_mobile,
    heading_text_size,
    heading_text_size_tablet,
    heading_text_size_mobile,
    subline_text_size,
    subline_text_size_tablet,
    subline_text_size_mobile,
    headline_color,
    headline_color_tablet,
    headline_color_mobile,
    primary_cta_bg_color,
    primary_cta_text_color,
    primary_cta_bg_color_tablet,
    primary_cta_text_color_tablet,
    primary_cta_bg_color_mobile,
    primary_cta_text_color_mobile,
    primary_CTA_Border_color,
    primary_cta_border_color_tablet,
    primary_cta_border_color_mobile,
    secondary_cta_border_color,
    secondary_cta_bg_color,
    secondary_cta_text_color,
    secondary_cta_border_color_tablet,
    secondary_cta_bg_color_tablet,
    secondary_cta_text_color_tablet,
    secondary_cta_border_color_mobile,
    secondary_cta_bg_color_mobile,
    secondary_cta_text_color_mobile,
    text_placement,
    cta_mobile_button_position,
    autoplay,
    slide_interval,
    content_padding_left_to_right_desktop,
    content_padding_top_to_bottom_desktop,
    content_padding_top_to_bottom_mobile,
    show_pagination_numbers,
    show_pagination_dots,
    show_arrows,
    show_arrows_mobile,
    arrow_position,
  } = props;

  const showPaginationNumbers =
    (show_pagination_numbers?.value ?? show_pagination_numbers) !== false;
  const showPaginationDots =
    (show_pagination_dots?.value ?? show_pagination_dots) !== false;
  const showArrows = (show_arrows?.value ?? show_arrows) !== false;
  const showArrowsMobile =
    (show_arrows_mobile?.value ?? show_arrows_mobile) !== false;
  const arrowPosition = arrow_position?.value || arrow_position || "pagination";

  const settings = useMemo(() => {
    const hasMultipleSlides = blocks?.length > 1;

    return {
      slidesPerView: 1,
      spaceBetween: 0,
      loop: hasMultipleSlides,
      autoplay: autoplay?.value
        ? {
            delay: slide_interval?.value * 1000,
            disableOnInteraction: false,
          }
        : false,
      modules: [Navigation, Pagination, Autoplay],
      navigation:
        hasMultipleSlides && showArrows
          ? {
              nextEl: ".swiper-next",
              prevEl: ".swiper-prev",
            }
          : false,
      onSwiper: (swiper) => {
        setCurrentIndex(swiper.realIndex);
      },
      onSlideChange: (swiper) => {
        setCurrentIndex(swiper.realIndex);
      },
      pagination:
        hasMultipleSlides && showPaginationDots
          ? {
              el: ".swiper-pagination",
              clickable: "true",
              type: "bullets",
              renderBullet: function (index, className) {
                return (
                  '<span class="' +
                  className +
                  '">' +
                  "<i></i>" +
                  "<b></b>" +
                  "</span>"
                );
              },
            }
          : false,
    };
  }, [autoplay, slide_interval, blocks, showPaginationDots, showArrows]);

  const openVideoModal = React.useCallback(
    (videoUrl) => {
      if (!videoUrl) {
        return;
      }
      setIsModalVideoLoading(true);
      setVideoModal({ isOpen: true, videoSrc: videoUrl });
    },
    [setIsModalVideoLoading],
  );

  const closeVideoModal = React.useCallback(() => {
    setVideoModal({ isOpen: false, videoSrc: "" });
    setIsModalVideoLoading(true);
  }, [setIsModalVideoLoading]);

  React.useEffect(() => {
    const element = videoRef.current;
    if (!element) {
      return;
    }
    if (videoModal.isOpen) {
      element.currentTime = 0;
      const playPromise = element.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      element.pause?.();
      element.currentTime = 0;
    }
  }, [videoModal.isOpen, videoModal.videoSrc]);

  // Disable/enable body scroll when modal opens/closes
  React.useEffect(() => {
    if (videoModal.isOpen) {
      // Disable scroll
      document.body.style.overflow = "hidden";
    } else {
      // Enable scroll
      document.body.style.overflow = "unset";
    }

    // Cleanup function to ensure scroll is re-enabled on component unmount
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [videoModal.isOpen]);

  const contentStyleMapper = {
    left: "items-start",
    center: "items-center",
    right: "items-end",
  };

  const ctaStyleMapper = {
    left: "justify-start tablet:justify-start",
    center: "justify-center tablet:justify-center",
    right: "justify-end tablet:justify-end",
  };

  const verticalPositionClasses = {
    top: "hub-slider-position-top",
    center: "hub-slider-position-center",
    bottom: "hub-slider-position-bottom",
  };

  const mobileVerticalPositionClasses = {
    top: "hub-slider-mobile-position-top",
    center: "hub-slider-mobile-position-center",
    bottom: "hub-slider-mobile-position-bottom",
  };

  const tabletVerticalPositionClasses = {
    top: "hub-slider-tablet-position-top",
    center: "hub-slider-tablet-position-center",
    bottom: "hub-slider-tablet-position-bottom",
  };

  const mobileHorizontalPositionClasses = {
    left: "hub-slider-mobile-align-left",
    center: "hub-slider-mobile-align-center",
    right: "hub-slider-mobile-align-right",
  };

  const tabletHorizontalPositionClasses = {
    left: "hub-slider-tablet-align-left",
    center: "hub-slider-tablet-align-center",
    right: "hub-slider-tablet-align-right",
  };

  const parsePosition = React.useCallback(
    (value, defaultVertical = "bottom") => {
      if (!value) {
        return { vertical: defaultVertical, horizontal: "center" };
      }
      const normalized = String(value).toLowerCase();
      const parts = normalized.split("-");
      if (parts.length === 2) {
        const [vertical, horizontal] = parts;
        return {
          vertical: vertical || defaultVertical,
          horizontal: horizontal || "center",
        };
      }
      if (normalized === "left" || normalized === "right") {
        return { vertical: "center", horizontal: normalized };
      }
      if (normalized === "top" || normalized === "bottom") {
        return { vertical: normalized, horizontal: "center" };
      }
      if (normalized === "center") {
        return { vertical: "center", horizontal: "center" };
      }
      return { vertical: defaultVertical, horizontal: "center" };
    },
    [],
  );

  React.useEffect(() => {
    const placement = parsePosition(text_placement?.value || text_placement);
  }, [text_placement, parsePosition]);

  // CSS variables for style customization
  const cssVariables = {
    "--subline-color": subline_color?.value || "#fff",
    "--subline-color-tablet":
      subline_color_tablet?.value || subline_color?.value || "#fff",
    "--subline-color-mobile":
      subline_color_mobile?.value || subline_color?.value || "#fff",
    "--headline-color": headline_color?.value || "#fff",
    "--headline-color-tablet":
      headline_color_tablet?.value || headline_color?.value || "#fff",
    "--headline-color-mobile":
      headline_color_mobile?.value || headline_color?.value || "#fff",
    "--primary-cta-bg-color": primary_cta_bg_color?.value || "#fff",
    "--primary-cta-text-color": primary_cta_text_color?.value || "#000",
    "--primary-cta-bg-color-tablet":
      primary_cta_bg_color_tablet?.value ||
      primary_cta_bg_color?.value ||
      "#fff",
    "--primary-cta-text-color-tablet":
      primary_cta_text_color_tablet?.value ||
      primary_cta_text_color?.value ||
      "#000",
    "--primary-cta-bg-color-mobile":
      primary_cta_bg_color_mobile?.value ||
      primary_cta_bg_color?.value ||
      "#fff",
    "--primary-cta-text-color-mobile":
      primary_cta_text_color_mobile?.value ||
      primary_cta_text_color?.value ||
      "#000",
    "--secondary-cta-border-color": secondary_cta_border_color?.value || "#fff",
    "--secondary-cta-bg-color": secondary_cta_bg_color?.value || "transparent",
    "--secondary-cta-text-color": secondary_cta_text_color?.value || "#fff",
    "--secondary-cta-border-color-tablet":
      secondary_cta_border_color_tablet?.value ||
      secondary_cta_border_color?.value ||
      "#fff",
    "--secondary-cta-bg-color-tablet":
      secondary_cta_bg_color_tablet?.value ||
      secondary_cta_bg_color?.value ||
      "transparent",
    "--secondary-cta-text-color-tablet":
      secondary_cta_text_color_tablet?.value ||
      secondary_cta_text_color?.value ||
      "#fff",
    "--secondary-cta-border-color-mobile":
      secondary_cta_border_color_mobile?.value ||
      secondary_cta_border_color?.value ||
      "#fff",
    "--secondary-cta-bg-color-mobile":
      secondary_cta_bg_color_mobile?.value ||
      secondary_cta_bg_color?.value ||
      "transparent",
    "--secondary-cta-text-color-mobile":
      secondary_cta_text_color_mobile?.value ||
      secondary_cta_text_color?.value ||
      "#fff",
    "--animation-duration": `${slide_interval?.value ?? 3}s`,
    "--primary-cta-border-color":
      primary_CTA_Border_color?.value || "transparent",
    "--primary-cta-border-color-tablet":
      primary_cta_border_color_tablet?.value ||
      primary_CTA_Border_color?.value ||
      "transparent",
    "--primary-cta-border-color-mobile":
      primary_cta_border_color_mobile?.value ||
      primary_CTA_Border_color?.value ||
      "transparent",
    "--headline-font-size--mobile": `${heading_text_size_mobile?.value ?? "12"}px`,
    "--headline-font-size--tablet": `${heading_text_size_tablet?.value ?? "18"}px`,
    "--headline-font-size": `${heading_text_size?.value ?? "22"}px`,
    "--subline-font-size--mobile": `${subline_text_size_mobile?.value ?? "24"}px`,
    "--subline-font-size--tablet": `${subline_text_size_tablet?.value ?? "28"}px`,
    "--subline-font-size": `${subline_text_size?.value ?? "32"}px`,
  };

  if (!blocks?.length) {
    return (
      <div
        id="home-hub-slider-section"
        className="w-full aspect-[5/8] tablet:aspect-[24/11] flex items-center justify-center"
        style={{ backgroundColor: background_color?.value }}
      >
        <Loader />
      </div>
    );
  }

  return (
    <div
      id="home-hub-slider-section"
      className={`relative ${showArrowsMobile ? "" : "home-hub-slider-hide-arrows-mobile"}`}
      style={cssVariables}
    >
      {(headline?.value || subline?.value) && (
        <div
          className={`flex flex-col px-6 pt-8 ${contentStyleMapper[header_position_mobile?.value || "center"]} tablet:${contentStyleMapper[header_position_tablet?.value || "center"]} desktopSmall:${contentStyleMapper[header_position?.value || "center"]}`}
          style={{ backgroundColor: background_color?.value }}
        >
          {headline?.value && (
            <p className={`headline headline-font-size font-bold`}>
              {headline?.value}
            </p>
          )}
          {subline?.value && (
            <p className="subline subline-font-size fond-bold">
              {subline?.value}
            </p>
          )}
        </div>
      )}
      <Swiper
        {...settings}
        className="home-hub-slider [--swiper-pagination-bottom:0px] tablet:[--swiper-pagination-bottom:32px]"
      >
        {blocks?.map((block, index) => {
          const {
            desktop_image,
            mobile_image,
            desktop_video,
            mobile_video,
            is_video,
            subline,
            headline,
            slider_headline_text_size,
            slider_headline_text_size_tablet,
            slider_headline_text_size_mobile,
            slider_subline_text_size,
            slider_subline_text_size_tablet,
            slider_subline_text_size_mobile,
            slider_subline_color,
            slider_subline_color_tablet,
            slider_subline_color_mobile,
            slider_headline_color,
            slider_headline_color_tablet,
            slider_headline_color_mobile,
            cta_text_size,
            cta_text_size_tablet,
            cta_text_size_mobile,
            primary_cta,
            primary_cta_link,
            primary_cta_action,
            primary_cta_video_url,
            secondary_cta,
            secondary_cta_link,
            secondary_cta_action,
            secondary_cta_video_url,
            cta_mobile_button_position: blockCtaMobileButtonPosition,
          } = block?.props || {};
          const sliderCssVariables = {
            "--slider-headline-font-size--mobile": `${slider_headline_text_size_mobile?.value ?? "24"}px`,
            "--slider-headline-font-size--tablet": `${slider_headline_text_size_tablet?.value ?? "30"}px`,
            "--slider-headline-font-size--desktop": `${slider_headline_text_size?.value ?? "34"}px`,
            "--slider-subline-font-size--mobile": `${slider_subline_text_size_mobile?.value ?? "24"}px`,
            "--slider-subline-font-size--tablet": `${slider_subline_text_size_tablet?.value ?? "30"}px`,
            "--slider-subline-font-size--desktop": `${slider_subline_text_size?.value ?? "34"}px`,
            "--slider-subline-color--desktop":
              slider_subline_color?.value || "#fff",
            "--slider-subline-color--tablet":
              slider_subline_color_tablet?.value ||
              slider_subline_color?.value ||
              "#fff",
            "--slider-subline-color--mobile":
              slider_subline_color_mobile?.value ||
              slider_subline_color?.value ||
              "#fff",
            "--slider-headline-color--desktop":
              slider_headline_color?.value || "#fff",
            "--slider-headline-color--tablet":
              slider_headline_color_tablet?.value ||
              slider_headline_color?.value ||
              "#fff",
            "--slider-headline-color--mobile":
              slider_headline_color_mobile?.value ||
              slider_headline_color?.value ||
              "#fff",
            "--slider-cta-text-size--mobile": `${cta_text_size_mobile?.value || "16"}px`,
            "--slider-cta-text-size--tablet": `${cta_text_size_tablet?.value || "20"}px`,
            "--slider-cta-text-size--desktop": `${cta_text_size?.value || "24"}px`,
          };
          return (
            <SwiperSlide className="slider-item-wrapper relative" key={index}>
              <div className="image-and-video-container flex">
                {is_video?.value ? (
                  !mobile_video?.value || !desktop_video?.value ? (
                    <div
                      className="w-full aspect-[5/8] tablet:aspect-[24/11]"
                      style={{
                        backgroundColor: background_color?.value,
                      }}
                    >
                      <Loader />
                    </div>
                  ) : (
                    <>
                      <SliderVideoWithControls
                        containerClassName="desktop-video hidden tablet:block"
                        videoClassName="w-full object-cover aspect-[5/8] tablet:aspect-[24/11]"
                        src={desktop_video?.value}
                        poster={desktop_image?.value}
                      />
                      <SliderVideoWithControls
                        containerClassName="mobile-video block tablet:hidden"
                        videoClassName="w-full object-cover aspect-[5/8] tablet:aspect-[24/11]"
                        src={mobile_video?.value}
                        poster={mobile_image?.value}
                      />
                    </>
                  )
                ) : !desktop_image?.value || !mobile_image?.value ? (
                  <div
                    className="w-full aspect-[5/8] tablet:aspect-[24/11]"
                    style={{
                      backgroundColor: background_color?.value,
                    }}
                  >
                    <Loader />
                  </div>
                ) : (
                  <>
                    <img
                      className="w-full object-cover aspect-[5/8] tablet:aspect-[24/11] desktop-image hidden tablet:block"
                      src={desktop_image?.value}
                      alt="banner"
                      loading="lazy"
                    />
                    <img
                      className="w-full object-cover aspect-[5/8] tablet:aspect-[24/11] mobile-image block tablet:hidden"
                      src={mobile_image?.value}
                      alt="banner"
                      loading="lazy"
                    />
                  </>
                )}
              </div>
              {(() => {
                const placement = parsePosition(
                  text_placement?.value || text_placement,
                  "bottom",
                );
                const textAlignment = placement.horizontal || "center";
                return (
                  <div
                    style={sliderCssVariables}
                    className={`content-container absolute left-0 right-0 mb-4 ${mobileVerticalPositionClasses[placement.vertical]} ${tabletVerticalPositionClasses[placement.vertical]} ${mobileHorizontalPositionClasses[placement.horizontal]} ${tabletHorizontalPositionClasses[placement.horizontal]}`}
                  >
                    <div
                      className={`wrapper !max-w-full flex flex-col !px-[20px] tablet:!px-[40px] desktop:!px-[60px] !gap-[10px] text-alignment-${textAlignment}`}
                    >
                      <div className="text-container">
                        <div className="text-[40px] slider-hedline-font-size slider-hedline-color tablet:text-[52px] desktop:text-[78px] desktopLarge:text-[88px] leading-none font-extrabold mb-3">
                          {headline?.value?.split("\\n").map((line, index) => (
                            <React.Fragment key={index}>
                              {line}
                              {index <
                                headline?.value?.split("\\n").length - 1 && (
                                <br />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                        <div className="text-[16px] slider-subline-color slider-subline-font-size tablet:text-[24px] leading-none font-extrabold ">
                          {subline?.value?.split("\\n").map((line, index) => (
                            <React.Fragment key={index}>
                              {line}
                              {index <
                                subline?.value?.split("\\n").length - 1 && (
                                <br />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                      <div
                        className={`cta-container flex ${blockCtaMobileButtonPosition?.value === "row" ? "mobile-buttons-row" : "mobile-buttons-column"} gap-4 items-center !mt-2 tablet:w-[680px] tablet:flex-row tablet:gap-x-4 ${ctaStyleMapper[textAlignment] || "justify-center tablet:justify-center"}`}
                      >
                        {primary_cta?.value &&
                          (primary_cta_action?.value === "video" ? (
                            <button
                              type="button"
                              onClick={() =>
                                openVideoModal(primary_cta_video_url?.value)
                              }
                              className="cta-button-cp primary-cta h-fit text-nowrap leading-[1.25] group"
                            >
                              <span className="flex text-[13px] tablet:text-[14px] desktop:text-[14px] items-center transition-all duration-300">
                                {primary_cta.value}
                              </span>
                            </button>
                          ) : (
                            <FDKLink
                              to={primary_cta_link?.value || "#"}
                              target="_self"
                            >
                              <button
                                className="cta-button-cp primary-cta h-fit text-nowrap leading-[1.25] group"
                                type="button"
                              >
                                <span className="flex text-[13px] tablet:text-[14px] desktop:text-[14px] items-center transition-all duration-300">
                                  {primary_cta.value}
                                </span>
                              </button>
                            </FDKLink>
                          ))}
                        {secondary_cta?.value &&
                          (secondary_cta_action?.value === "video" ? (
                            <button
                              type="button"
                              onClick={() =>
                                openVideoModal(secondary_cta_video_url?.value)
                              }
                              className="cta-button-cp secondary-cta h-fit text-nowrap leading-[1.25] tablet:mt-0 group break-words"
                            >
                              <span className="flex text-[13px] tablet:text-[14px] desktop:text-[14px] items-center transition-all duration-300">
                                {secondary_cta.value}
                              </span>
                            </button>
                          ) : (
                            <FDKLink
                              to={secondary_cta_link?.value || "#"}
                              target="_self"
                            >
                              <button
                                className="cta-button-cp secondary-cta h-fit text-nowrap leading-[1.25] tablet:mt-0 group break-words"
                                type="button"
                              >
                                <span className="flex text-[13px] tablet:text-[14px] desktop:text-[14px] items-center transition-all duration-300">
                                  {secondary_cta.value}
                                </span>
                              </button>
                            </FDKLink>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </SwiperSlide>
          );
        })}

        <>
          {blocks?.length > 1 &&
            showArrows &&
            arrowPosition === "pagination" && (
              <div
                id="navigations"
                className="home-hub-slider-pagination-arrows absolute bottom-[18px] tablet:bottom-14 z-10 w-[150px] left-1/2 -translate-x-1/2 flex justify-between items-center"
              >
                <div className="swiper-prev">
                  <SvgWrapper
                    svgSrc="arrow-left-thick"
                    style={{ width: "22px", height: "22px" }}
                    className="cursor-pointer"
                  />
                </div>
                {showPaginationNumbers && (
                  <div className="fraction-pagination leading-none">
                    <span className="text-white">{currentIndex + 1}</span>
                    <span className="text-[#b7b7b7]"> / {blocks?.length}</span>
                  </div>
                )}
                <div className="swiper-next">
                  <SvgWrapper
                    svgSrc="arrow-right-thick"
                    className="stroke-white stroke-2 cursor-pointer"
                  />
                </div>
              </div>
            )}
          {blocks?.length > 1 && showArrows && arrowPosition === "sides" && (
            <div className="home-hub-slider-side-arrows">
              <div className="swiper-prev">
                <SvgWrapper
                  svgSrc="arrow-left-thick"
                  style={{ width: "22px", height: "22px" }}
                  className="cursor-pointer"
                />
              </div>
              <div className="swiper-next">
                <SvgWrapper
                  svgSrc="arrow-right-thick"
                  style={{ width: "22px", height: "22px" }}
                  className="stroke-white stroke-2 cursor-pointer"
                />
              </div>
            </div>
          )}
          {showPaginationDots && blocks?.length > 1 && (
            <div className="swiper-pagination"></div>
          )}
        </>
      </Swiper>
      {videoModal.isOpen && (
        <div
          className="fixed inset-0 z-[801] flex bg-black/80"
          role="dialog"
          aria-modal="true"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeVideoModal();
            }
          }}
        >
          <div
            className="relative flex h-full w-full items-center justify-center"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <button
              type="button"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-black/70"
              onClick={closeVideoModal}
              aria-label="Close video"
            >
              <SvgWrapper
                svgSrc="close"
                className="h-[14px] w-[14px] fill-white"
              />
            </button>
            <div className="relative flex h-full w-full items-center justify-center bg-black">
              {isModalVideoLoading && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/100">
                  <Loader />
                </div>
              )}
              <video
                ref={videoRef}
                src={videoModal.videoSrc}
                className="h-auto w-auto max-h-full max-w-full object-contain"
                controls
                autoPlay
                onLoadedData={() => setIsModalVideoLoading(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeHubSlider;
