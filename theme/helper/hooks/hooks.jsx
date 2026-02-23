import { useGlobalStore } from "fdk-core/utils";
import { useRef, useState, useEffect } from "react";
import React from "react";
import Snackbar from "awesome-snackbar";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { isRunningOnClient, spaNavigate } from "../utils";
import SuccessIcon from "../../assets/images/icons/success.svg";
import WarningIcon from "../../assets/images/icons/warning.svg";
import CrossIcon from "../../assets/images/icons/snackbar-cross-icon.svg";
import { createRoot } from "react-dom/client";

export function useLoggedInUser(fpi) {
  return {
    userData: useGlobalStore(fpi.getters.USER_DATA),
    loggedIn: useGlobalStore(fpi.getters.LOGGED_IN),
    userFetch: useGlobalStore(fpi.getters.USER_FETCHED),
  };
}

const getBgColor = (type) => {
  if (type === "success") {
    return "var(--successBackground)";
  }
  if (type === "error") {
    return "var(--errorBackground)";
  }
  return "var(--informationBackground)";
};

const getColor = (type) => {
  if (type === "success") {
    return "var(--successText)";
  }
  if (type === "error") {
    return "var(--errorText)";
  }
  return "var(--informationText)";
};

const getSnackbarDuration = (message = "") => {
  const baseTime = 1500;
  const threshold = 30; // Characters after which extra time is added
  const extraTimePerChar = baseTime / threshold;

  const extraTime = Math.max(
    0,
    ((message?.length || 0) - threshold) * extraTimePerChar
  );

  return baseTime + extraTime;
};

function getSnackbarPosition(currentPosition) {
  const directionMap = {
    "top-left": "top-right",
    "top-center": "top-center",
    "top-right": "top-left",
    "bottom-left": "bottom-right",
    "bottom-center": "bottom-center",
    "bottom-right": "bottom-left",
  };
  let newPosition = currentPosition;
  if (isRunningOnClient()) {
    const direction = document.dir;
    if (direction === "rtl") {
      newPosition = directionMap[currentPosition];
    }
  }
  return newPosition;
}

export const useSnackbar = () => {
  const snackbarRef = useRef(null);
  const timeoutRef = useRef(null);
  const undoCallbackRef = useRef(null);
  const undoProductRef = useRef(null);
  const onCloseCallbackRef = useRef(null);
  const undoWasClickedRef = useRef(false);

  const showSnackbar = (
    message,
    type,
    position = "top-center",
    options = {},
  ) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const showNewSnackbar = () => {
      const directivePosition = getSnackbarPosition(position);

      undoCallbackRef.current = options.onUndo || null;
      undoProductRef.current = options.undoProduct || null;
      onCloseCallbackRef.current = options.onClose || null;
      undoWasClickedRef.current = false;

      const isRemovalMessage = !!options.onUndo;

      const closeOrUndoElement = isRemovalMessage
        ? `<span class="snackbar-undo-button" style="cursor: pointer; margin-left: 8px; display: inline-flex; align-items: center; justify-content: center; text-decoration: underline; color: #000000; font-weight: 400; font-size: 16px; line-height: 24px;">UNDO</span>`
        : `<span class="snackbar-close-icon" style="cursor: pointer; margin-left: 8px; display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; flex-shrink: 0;"></span>`;

      const messageWithAction = `${message} ${closeOrUndoElement}`;

      snackbarRef.current = new Snackbar(messageWithAction, {
        position: directivePosition,
        style: {
          container: [
            ["opacity", "1"],
            ["padding", "10px"],
            ["gap", "10px"],
            ["background-color", "#F7F7F7"],
            ["box-shadow", "0px 4px 4px 0px #E6E6E6"],
          ],
          message: [
            ["font-weight", "400"],
            ["font-size", "16px"],
            ["line-height", "24px"],
            ["color", "#000000"],
            ["white-space", "normal"],
            ["word-break", "break-word"],
            ["display", "flex"],
            ["align-items", "center"],
          ],
          bold: [["font-weight", "bold"]],
          actionButton: [["color", "white"]],
        },
      });

      // Handle icon, close button, and wishlist link after snackbar is created
      setTimeout(() => {
        if (snackbarRef?.current?.view) {
          const iconElement = snackbarRef.current.view.querySelector(".icon");

          if (iconElement && (type === "success" || type === "error")) {
            iconElement.style.removeProperty("background-image");
            iconElement.style.removeProperty("display");
            iconElement.style.setProperty("display", "flex");
            iconElement.style.setProperty("align-items", "center");
            iconElement.style.setProperty("justify-content", "center");

            const IconComponent =
              type === "success" ? SuccessIcon : WarningIcon;
            const iconRoot = createRoot(iconElement);
            iconRoot.render(<IconComponent />);
          }

          const undoButtonElement = snackbarRef.current.view.querySelector(
            ".snackbar-undo-button",
          );
          if (undoButtonElement && undoCallbackRef.current) {
            undoButtonElement.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              undoWasClickedRef.current = true;
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
              }
              if (snackbarRef?.current) {
                snackbarRef.current.hide();
              }
              if (undoCallbackRef.current && undoProductRef.current) {
                undoCallbackRef.current(undoProductRef.current);
              }
            });
          }

          const closeIconElement = snackbarRef.current.view.querySelector(
            ".snackbar-close-icon",
          );
          if (closeIconElement) {
            const closeIconRoot = createRoot(closeIconElement);
            closeIconRoot.render(
              <CrossIcon
                style={{ width: "16px", height: "16px", display: "block" }}
              />,
            );
            const handleClose = (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
              }
              if (snackbarRef?.current) {
                snackbarRef.current.hide();
              }
            };
            closeIconElement.addEventListener("click", handleClose, true);
          }

          const wishlistLink = snackbarRef.current.view.querySelector(
            ".snackbar-wishlist-link",
          );
          if (wishlistLink) {
            wishlistLink.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isRunningOnClient()) {
                spaNavigate("/wishlist");
              }
            });
          }
        }
      }, 50);

      timeoutRef.current = setTimeout(() => {
        if (snackbarRef?.current) {
          snackbarRef.current.hide();
        }
        timeoutRef.current = null;
        if (onCloseCallbackRef.current && !undoWasClickedRef.current) {
          onCloseCallbackRef.current();
        }
      }, getSnackbarDuration(message));
    };

    if (snackbarRef?.current) {
      snackbarRef.current.hide();
      setTimeout(() => {
        showNewSnackbar();
      }, 300);
    } else {
      showNewSnackbar();
    }
  };

  return { showSnackbar };
};

export const useRichText = (htmlContent) => {
  const [clientMarkedContent, setClientMarkedContent] = useState("");

  const preprocessMarkdown = (markdown) => {
    return markdown
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/__(.*?)__/g, "<strong>$1</strong>")
      .replace(/\+\+(.*?)\+\+/g, "<u>$1</u>")
      .replace(/==(.*?)==/g, "<mark>$1</mark>")
      .replace(/~~(.*?)~~/g, "<del>$1</del>")
      .replace(/\^\^([^^]+)\^\^/g, "<sup>$1</sup>")
      .replace(/,,(.*?),,/g, "<sub>$1</sub>")
      .replace(/{{youtube:(.*?)}}/g, (match, p1) => {
        return `<iframe width="560" height="315" src="https://www.youtube.com/embed/${p1}" frameborder="0" allowfullscreen></iframe>`;
      });
  };

  useEffect(() => {
    if (htmlContent) {
      const processedContent = preprocessMarkdown(htmlContent);
      const markedContent = marked(processedContent);
      const sanitizedHtml = DOMPurify.sanitize(markedContent);
      setClientMarkedContent(sanitizedHtml);
    } else {
      setClientMarkedContent("");
    }
  }, [htmlContent]);

  return clientMarkedContent;
};

export const useSliderDotsWidth = (sliderRef, departmentCategories) => {
  const [dotsWidth, setDotsWidth] = useState(0);

  useEffect(() => {
    const updateDotsWidth = () => {
      if (sliderRef.current) {
        const slickDots = sliderRef.current.querySelector(".slick-dots");
        if (slickDots) {
          const { width } = slickDots.getBoundingClientRect();
          setDotsWidth(width);
        }
      }
    };
    setTimeout(() => {
      updateDotsWidth();
    }, 100);
    window.addEventListener("resize", updateDotsWidth);

    return () => {
      window.removeEventListener("resize", updateDotsWidth);
    };
  }, [sliderRef.current, departmentCategories]);

  return dotsWidth;
};

export const useViewport = (minBreakpoint = 0, maxBreakpoint = Infinity) => {
  const [isInRange, setIsInRange] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        const width = window?.innerWidth;
        setIsInRange(width >= minBreakpoint && width <= maxBreakpoint);
      }
    };

    handleResize();

    window?.addEventListener("resize", handleResize);
    return () => {
      window?.removeEventListener("resize", handleResize);
    };
  }, [minBreakpoint, maxBreakpoint]);

  return isInRange;
};
