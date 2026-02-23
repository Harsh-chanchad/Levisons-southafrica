import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isRunningOnClient } from "../../../helper/utils";
import styles from "./announcement-bar.less";

function AnnouncementBar({ announcements = [], autoplaySeconds = 5 }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSliderMode, setIsSliderMode] = useState(true);
  const autoplayIntervalRef = useRef(null);
  const isPausedRef = useRef(false);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  const hasMultiple = useMemo(
    () => announcements.length > 1,
    [announcements.length]
  );

  // Decide between slider (≥768px) and marquee (<768px)
  useEffect(() => {
    if (!isRunningOnClient()) return;

    const updateMode = () => {
      const width = window.innerWidth || 0;
      // Slider mode for widths >= 768px, marquee below 768px
      setIsSliderMode(width >= 768);
    };

    updateMode();
    window.addEventListener("resize", updateMode);

    return () => {
      window.removeEventListener("resize", updateMode);
    };
  }, []);

  // Navigate to next/previous announcement (slider mode only)
  const goToNext = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % announcements.length);
  }, [announcements.length, hasMultiple]);

  const goToPrevious = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) =>
      prev === 0 ? announcements.length - 1 : prev - 1
    );
  }, [announcements.length, hasMultiple]);

  // Autoplay for slider mode
  useEffect(() => {
    if (!isSliderMode || !hasMultiple) return;
    if (isPausedRef.current) return;

    const durationMs = (autoplaySeconds || 5) * 1000;

    autoplayIntervalRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        goToNext();
      }
    }, durationMs);

    return () => {
      if (autoplayIntervalRef.current) {
        clearInterval(autoplayIntervalRef.current);
      }
    };
  }, [isSliderMode, hasMultiple, autoplaySeconds, goToNext]);

  // Touch handlers for swipe (slider mode only)
  const handleTouchStart = useCallback((e) => {
    if (!isSliderMode) return;
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
    touchEndX.current = null;
    isPausedRef.current = true;
  }, [isSliderMode]);

  const handleTouchMove = useCallback((e) => {
    if (!isSliderMode) return;
    touchEndX.current = e.touches?.[0]?.clientX ?? null;
  }, [isSliderMode]);

  const handleTouchEnd = useCallback(() => {
    if (!isSliderMode) {
      isPausedRef.current = false;
      return;
    }

    if (!touchStartX.current || touchEndX.current === null) {
      isPausedRef.current = false;
      return;
    }

    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;

    setTimeout(() => {
      isPausedRef.current = false;
    }, 1000);
  }, [isSliderMode, goToNext, goToPrevious]);

  if (!announcements || announcements.length === 0) {
    return null;
  }

  return (
    <div
      className="bg-[#f7f5f4] text-center overflow-hidden relative w-full"
      style={{
        paddingBlock: 'clamp(2.4px, 0.5vw, 3.2px)',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >

      <div
        className="w-full overflow-hidden hidden md:block"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        }}
      >
        <div
          className="flex w-full will-change-transform"
          style={{
            transform: `translateX(-${activeIndex * 100}%)`,
            transition: "transform 0.5s ease-in-out",
          }}
        >
          {announcements.map((announcement, index) => (
            <span
              key={index}
              className="font-[Poppins] font-normal not-italic text-[12.5px] leading-[18px] tracking-[1.08px] flex-[0_0_100%] w-full block overflow-hidden text-ellipsis whitespace-nowrap text-center align-middle uppercase text-[#424242]"
              style={{
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
                textRendering: 'geometricPrecision',
                transform: 'translateZ(0)',
              }}
            >
              {announcement}
            </span>
          ))}
        </div>
      </div>

      <div
        className="w-full overflow-hidden block md:hidden p-0 m-0 leading-[0]"
        style={{
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        }}
      >
        <div className={styles.marqueeRow}>
          {[...announcements, ...announcements].map((announcement, index) => (
            <span
              key={index}
              className="font-poppins font-normal not-italic text-[12px] leading-[18px] tracking-[1.08px] inline-block mr-8 text-center uppercase text-[#424242] whitespace-nowrap"
              style={{
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
                textRendering: 'geometricPrecision',
                WebkitTextSizeAdjust: '100%',
                fontSize: '12px',
                lineHeight: '18px',
                display: 'inline-block',
                verticalAlign: 'middle',
              }}
            >
              {announcement}
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}

export default AnnouncementBar;

