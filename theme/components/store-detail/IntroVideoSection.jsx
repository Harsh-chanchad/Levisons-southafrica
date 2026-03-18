import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { FDKLink } from "fdk-core/components";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";
import styles from "./styles/introVideo.less";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const SAST = "Africa/Johannesburg";

function formatTime12(hour, minute) {
  return dayjs()
    .hour(hour == null ? 0 : Number(hour))
    .minute(minute == null ? 0 : Number(minute))
    .second(0)
    .format("h:mm A");
}

function getOpenCloseSubtitle(timingData) {
  if (!timingData || timingData.length === 0) return "";

  const now = dayjs().tz(SAST);
  const todayName = now.format("dddd"); // e.g. "Monday"
  const currentMinutes = now.hour() * 60 + now.minute();

  const todayEntry = timingData.find(
    (item) =>
      item.weekday && item.weekday.toLowerCase() === todayName.toLowerCase(),
  );

  if (
    todayEntry &&
    todayEntry.open &&
    todayEntry.slots &&
    todayEntry.slots.length > 0
  ) {
    const slots = todayEntry.slots;
    for (const slot of slots) {
      const open = slot.opening;
      const close = slot.closing;
      const openMin = Number(open?.hour ?? 0) * 60 + Number(open?.minute ?? 0);
      const closeMin =
        Number(close?.hour ?? 0) * 60 + Number(close?.minute ?? 0);
      if (currentMinutes >= openMin && currentMinutes < closeMin) {
        return `Open - Closes at ${formatTime12(close?.hour, close?.minute)}`;
      }
    }
    const firstSlot = slots[0];
    const openMinFirst =
      Number(firstSlot?.opening?.hour ?? 0) * 60 +
      Number(firstSlot?.opening?.minute ?? 0);
    if (currentMinutes < openMinFirst) {
      return `Closed - Opens at ${formatTime12(firstSlot?.opening?.hour, firstSlot?.opening?.minute)} ${todayName}`;
    }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = now.add(offset, "day");
    const nextDayName = nextDay.format("dddd");
    const nextEntry = timingData.find(
      (item) =>
        item.weekday &&
        item.weekday.toLowerCase() === nextDayName.toLowerCase(),
    );
    if (
      nextEntry &&
      nextEntry.open &&
      nextEntry.slots &&
      nextEntry.slots.length > 0
    ) {
      const firstSlot = nextEntry.slots[0];
      const open = firstSlot?.opening;
      return `Closed - Opens at ${formatTime12(open?.hour, open?.minute)} ${nextDayName}`;
    }
  }

  return "Closed";
}

function IntroVideoSection({ globalConfig = {}, currentStore = null }) {
  const [videoError, setVideoError] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const videoRef = useRef(null);

  const timingData = useMemo(() => {
    if (
      currentStore?.store_timings &&
      typeof currentStore.store_timings === "string"
    ) {
      try {
        return JSON.parse(currentStore.store_timings);
      } catch (e) {
        return [];
      }
    }
    return currentStore?.store_timings || [];
  }, [currentStore]);

  const subtitle = useMemo(
    () => getOpenCloseSubtitle(timingData),
    [timingData],
  );

  const { locationBreadcrumb, breadcrumbTail } = useMemo(() => {
    if (!currentStore) return { locationBreadcrumb: "", breadcrumbTail: "" };
    const parts = ["All locations", currentStore?.store_state ?? ""].filter(
      Boolean,
    );
    return {
      locationBreadcrumb: parts.join(" / "),
      breadcrumbTail: parts.slice(1).join(" / "),
    };
  }, [currentStore]);

  const videoSrc = globalConfig?.store_detail_intro_video || "";
  const mobilePosterSrc = globalConfig?.store_detail_intro_poster_mobile || "";
  const desktopPosterSrc =
    globalConfig?.store_detail_intro_poster_desktop || "";
  const logoSrc = globalConfig?.store_detail_intro_logo || "";
  const title = currentStore
    ? currentStore?.name || currentStore?.store_name || ""
    : globalConfig?.store_detail_intro_title || "";

  const handleVideoError = () => {
    setVideoError(true);
  };

  const shouldShowPoster = videoError || !videoSrc || videoSrc === "";
  const hasPosterImage =
    (mobilePosterSrc && mobilePosterSrc !== "") ||
    (desktopPosterSrc && desktopPosterSrc !== "");
  const showVideoControls = !shouldShowPoster && videoSrc && videoSrc !== "";

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = isVideoMuted;
  }, [isVideoMuted]);

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsVideoMuted(nextMuted);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      const playPromise = videoRef.current.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
      return;
    }
    videoRef.current.pause?.();
  }, []);

  if (
    !videoSrc &&
    !mobilePosterSrc &&
    !desktopPosterSrc &&
    !logoSrc &&
    !title &&
    !subtitle &&
    !locationBreadcrumb
  ) {
    return null;
  }

  return (
    <section className={styles.storeIntroSection}>
      {locationBreadcrumb && (
        <p className={styles.storeIntroBreadcrumb}>
          <FDKLink to="/locate-us" className={styles.storeIntroBreadcrumbLink}>
            All locations
          </FDKLink>
          {breadcrumbTail ? ` / ${breadcrumbTail}` : ""}
        </p>
      )}
      <div className={styles.storeIntroVideoWrapper}>
        {!shouldShowPoster && videoSrc && videoSrc !== "" ? (
          <video
            ref={videoRef}
            className={styles.storeIntroVideo}
            src={videoSrc}
            poster={desktopPosterSrc || undefined}
            autoPlay
            muted={isVideoMuted}
            loop
            playsInline
            onError={handleVideoError}
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          />
        ) : hasPosterImage ? (
          <picture>
            <source media="(min-width: 769px)" srcSet={desktopPosterSrc} />
            <source media="(max-width: 768px)" srcSet={mobilePosterSrc} />
            <img
              className={styles.storeIntroPoster}
              src={mobilePosterSrc || desktopPosterSrc}
              alt={title || "Store intro"}
            />
          </picture>
        ) : null}

        {((logoSrc && logoSrc !== "") ||
          (title && title !== "") ||
          (subtitle && subtitle !== "")) && (
          <div className={styles.storeIntroCard}>
            {logoSrc && (
              <div className={styles.storeIntroLogoWrapper}>
                <img
                  src={logoSrc}
                  alt="Brand logo"
                  className={styles.storeIntroLogo}
                />
              </div>
            )}
            {title && <h2 className={styles.storeIntroTitle}>{title}</h2>}
            {subtitle && (
              <p className={styles.storeIntroSubtitle}>{subtitle} SAST</p>
            )}
          </div>
        )}
        {showVideoControls && (
          <div className={styles.storeIntroVideoControls}>
            <button
              type="button"
              onClick={toggleMute}
              className={styles.storeIntroVideoControlBtn}
              aria-label={isVideoMuted ? "Unmute video" : "Mute video"}
            >
              {isVideoMuted ? (
                <SvgWrapper
                  svgSrc="video-mute"
                  className={styles.storeIntroControlIcon}
                />
              ) : (
                <SvgWrapper
                  svgSrc="video-unmute"
                  className={styles.storeIntroControlIcon}
                />
              )}
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              className={styles.storeIntroVideoControlBtn}
              aria-label={isVideoPlaying ? "Pause video" : "Play video"}
            >
              {isVideoPlaying ? (
                <SvgWrapper
                  svgSrc="video-pause"
                  className={styles.storeIntroControlIcon}
                />
              ) : (
                <SvgWrapper
                  svgSrc="video-play"
                  className={styles.storeIntroControlIcon}
                />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default IntroVideoSection;
