import React, { useState, useEffect, Suspense } from "react";
import PropTypes from "prop-types";
import Viewer3D from "../viewer-3d/viewer-3d";
// import FyImage from "@gofynd/theme-template/components/core/fy-image/fy-image";
// import "@gofynd/theme-template/components/core/fy-image/fy-image.css";
import styles from "./pic-zoom.less";
import { getProductImgAspectRatio } from "../../../../helper/utils";
import { useGlobalTranslation } from "fdk-core/utils";
import ReplayIcon from "../../../../assets/images/replay.svg";
import MuteIcon from "../../../../assets/images/mute.svg";
import UnmuteIcon from "../../../../assets/images/unmute.svg";
import AutoRotateIcon from "../../../../assets/images/auto-rotate.svg";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
import SearchIcon from "../../../../assets/images/search.svg";
import ScaleIcon from "../../../../assets/images/scale.svg";
import FyImage from "../../../../components/core/fy-image/fy-image";
// const Viewer3D = React.lazy(() => import("../viewer-3d/viewer-3d"));

function PicZoom({
  source,
  type,
  alt,
  currentIndex,
  resumeVideo,
  globalConfig,
  customClass,
  onClickImage,
  followed,
  removeFromWishlist,
  addToWishList,
  hideImagePreview = false,
  sources = [],
  showWishlist = true,
  handleSearchIconClick,

}) {
  const { t } = useGlobalTranslation("translation");
  const [isMounted, setIsMounted] = useState(false);
  const [isFrameLoading, setIsFrameLoading] = useState(true);
  const [isMute, setIsMute] = useState(true);
  const [showReplayButton, setShowReplayButton] = useState(false);
  const [isHoveringGallery, setIsHoveringGallery] = useState(false);

  useEffect(() => {
    if (resumeVideo && !showReplayButton) {
      const videoPlayer = document.getElementById("html-video-player");
      if (videoPlayer) {
        videoPlayer.play();
      }
    }
  }, [resumeVideo, showReplayButton]);

  // const onPlayerExpand = () => {
  //   if (!showReplayButton) {
  //     const videoPlayer = document.getElementById("html-video-player");
  //     if (videoPlayer) videoPlayer.pause();
  //   }
  //   onClickImage(currentIndex);
  // };

  const toggleMute = () => {
    setIsMute(!isMute);
  };

  const restartVideo = () => {
    setShowReplayButton(false);
    const videoPlayer = document.getElementById("html-video-player");
    if (videoPlayer) {
      videoPlayer.currentTime = 0;
      videoPlayer.play();
    }
  };

  const pauseVideo = () => {
    if (!showReplayButton) {
      const videoPlayer = document.getElementById("html-video-player");
      if (videoPlayer) {
        if (videoPlayer.paused) {
          videoPlayer.play();
        } else {
          videoPlayer.pause();
        }
      }
    }
  };

  const onVideoEnd = () => {
    setShowReplayButton(true);
  };

  const iframeload = () => {
    setIsFrameLoading(false);
  };

  useEffect(() => {
    setIsMounted(true);
    setIsFrameLoading(true);
  }, []);

  const WishlistIconComponent = ({ isFollowed }) => {
    return isFollowed ? (
      <SvgWrapper svgSrc="Favorite-added-red" />
    ) : (
      <SvgWrapper svgSrc="favorite" />
    );
  };

  return (
    <div className={customClass}>
      {type === "image" && (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
          className={`${!hideImagePreview ? styles.loadImage : ""} relative`}
          onMouseEnter={() => setIsHoveringGallery(true)}
          onMouseLeave={() => setIsHoveringGallery(false)}
          onClick={() => {
            if (!hideImagePreview) {
              onClickImage(currentIndex);
            }
          }}
        >
          <FyImage
            customClass={styles.pdpImage}
            src={source}
            alt={alt}
            aspectRatio={getProductImgAspectRatio(globalConfig)}
            globalConfig={globalConfig}
            sources={sources}
            isImageFill={globalConfig?.img_fill}
            defer={false}
          />
          <div className={`absolute left-[20px] right-[20px] bottom-[20px] flex gap-4 transition-opacity duration-300 ${isHoveringGallery ? 'opacity-100' : 'opacity-0'}`}>
            <button
              type="button"
              onClick={handleSearchIconClick}
              className="p-2 bg-white rounded-[4px] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              aria-label="Search/View in lightbox"
            >
              <SearchIcon className="w-5 h-5" />
            </button>
            {/* <button
              type="button"
              className="p-2 bg-white rounded-[4px] flex items-center justify-center shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              aria-label="Measure"
            >
              <ScaleIcon className="w-5 h-5" />
            </button> */}
          </div>
        </div>
      )}
      {type === "video" && (
        <div className={styles.videoContainer}>
          {!source?.includes("youtube") ? (
            <div className={styles.videoPlayerWrapper}>
              <video
                id="html-video-player"
                className={`${styles.originalVideo} ${styles.videoPlayer}`}
                src={source}
                data-loaded="false"
                controls={false}
                autoPlay
                muted={isMute}
                onLoadedData={iframeload}
                onClick={pauseVideo}
                onEnded={onVideoEnd}
              />

              <ReplayIcon
                className={`${styles.playerIcon} ${styles.playerReplay}`}
                style={{ display: showReplayButton ? "block" : "none" }}
                onClick={restartVideo}
              />
              <span onClick={toggleMute}>
                {isMute ? (
                  <MuteIcon
                    className={`${styles.playerIcon} ${styles.playerMute}`}
                  />
                ) : (
                  <UnmuteIcon
                    className={`${styles.playerIcon} ${styles.playerMute}`}
                  />
                )}
              </span>

              {/* <SvgWrapper
                svgSrc="expand-media"
                className={`${styles.playerIcon} ${styles.playerExpand}`}
                onClick={onPlayerExpand}
              /> */}
            </div>
          ) : (
            <iframe
              className={styles.originalVideo}
              src={source}
              allowFullScreen
              onLoad={iframeload}
              title={t("resource.common.social_accounts.youtube")}
            />
          )}
          {isFrameLoading && <div id="loader" />}
        </div>
      )}
      {/* <Suspense> */}
      {type === "3d_model" && isMounted && (
        <div className={styles.type3dModel}>
          <Viewer3D src={source} />
          <button
            type="button"
            className={styles.expandBtn}
            onClick={() => onClickImage(currentIndex)}
            aria-label="Open"
          >
            <AutoRotateIcon />
          </button>
        </div>
      )}
      {/* </Suspense> */}
      {showWishlist && (
        <button
          type="button"
          aria-label={t("resource.common.breadcrumb.wishlist")}
          className={`${styles.wishlistIcon} ${followed ? styles.activeWishlist : ""}`}
          onClick={(e) => (followed ? removeFromWishlist(e) : addToWishList(e))}
        >
          <WishlistIconComponent isFollowed={followed} />
        </button>
      )}
    </div>
  );
}

PicZoom.propTypes = {
  source: PropTypes.string.isRequired,
  type: PropTypes.string,
  alt: PropTypes.string,
  currentIndex: PropTypes.number.isRequired,
  resumeVideo: PropTypes.bool,
  onClickImage: PropTypes.func.isRequired,
  showWishlist: PropTypes.bool,
};

export default PicZoom;
