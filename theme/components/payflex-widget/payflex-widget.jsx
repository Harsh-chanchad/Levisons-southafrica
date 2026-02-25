import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./payflex-widget.less";
import { FDKLink } from "fdk-core/components";
import { priceFormatCurrencySymbol } from "../../helper/utils";

function PayflexWidget({
  amount = 0,
  payType = 4,
  logoType = "purple",
  theme = "light",
  merchantName = "for-shoppers",
  enabled = true,
  currencySymbol = "₹",
}) {
  const containerRef = useRef(null);
  const [payIn3Text, setPayIn3Text] = useState("");
  const [payIn4Text, setPayIn4Text] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const injectionTimeoutRef = useRef(null);

  const showBothOptions = useMemo(
    () => Array.isArray(payType) || payType === "both",
    [payType],
  );

  const effectivePayType = useMemo(() => {
    if (showBothOptions) return 4;
    const n = Number(payType);
    return n === 3 ? 3 : 4;
  }, [payType, showBothOptions]);

  const applyCustomStyles = (widget) => {
    if (!widget) return;

    if (showBothOptions) {
      widget.style.setProperty("display", "none", "important");
      widget.style.setProperty("visibility", "hidden", "important");
      widget.style.setProperty("position", "absolute", "important");
      widget.style.setProperty("pointer-events", "none", "important");
      return;
    }

    // For single payType display, apply your visual customizations
    const logo = widget.querySelector("#payflex-logo");
    if (logo) {
      logo.style.display = "none";
    }

    const logoContainer = widget.querySelector(
      ".payflex-flex.payflex-self-center",
    );
    if (logoContainer) {
      logoContainer.style.display = "none";
    }

    const title = widget.querySelector(".payflex-text-title");
    if (title) {
      title.style.setProperty("font-size", "14px", "important");
      title.style.setProperty("font-weight", "400", "important");
      title.style.setProperty("color", "#000000", "important");
    }

    const subtitle = widget.querySelector(".payflex-text-subtitle");
    if (subtitle) {
      subtitle.style.setProperty("font-size", "14px", "important");
      subtitle.style.setProperty("color", "#333333", "important");
      subtitle.style.setProperty("font-weight", "400", "important");
    }

    const learnMoreLink = widget.querySelector(".payflex-learn-more-both");
    if (learnMoreLink) {
      learnMoreLink.style.setProperty("color", "#000000", "important");
      learnMoreLink.style.setProperty("font-size", "14px", "important");
      learnMoreLink.style.setProperty(
        "text-decoration",
        "underline",
        "important",
      );
    }

    const textContainer = widget.querySelector(".payflex-ml-4");
    if (textContainer) {
      textContainer.style.setProperty("margin-left", "0", "important");
    }
  };

  // Helper function to extract payment amount from widget
  const extractPaymentAmount = () => {
    const payInElement = document.getElementById("pay-in-amount");
    return payInElement ? payInElement.textContent.trim() : "";
  };

  const formatPayflexAmount = (raw) => {
    if (!raw) return "";
    const trimmed = raw.trim();

    // Payflex typically returns values like: "R4,665.33". We only need to add a space.
    const match = trimmed.match(/^([A-Za-z]+)\s*(.+)$/);
    if (match) {
      return `${match[1]} ${match[2].trim()}`;
    }

    // Fallback (if Payflex ever returns just a number)
    return priceFormatCurrencySymbol(currencySymbol, trimmed);
  };

  // Helper function to wait
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const cleanupPayflexArtifacts = useCallback(() => {
    // Remove every script loaded from the Payflex widgets domain.
    document
      .querySelectorAll('script[src*="widgets.payflex.co.za"]')
      .forEach((script) => script.remove());

    // Payflex injects global nodes directly into <body>.
    document
      .querySelectorAll("#payflexCalculatorWidget, #payflex-modal")
      .forEach((node) => node.remove());

    if (window.widgetInitialized !== undefined) {
      window.widgetInitialized = false;
    }
  }, []);

  // Function to capture both payment options
  const captureBothPaymentOptions = async () => {
    if (
      !window.PayflexWidget ||
      typeof window.PayflexWidget.update !== "function"
    ) {
      return;
    }

    try {
      setIsLoading(true);

      // Capture Pay in 4
      window.PayflexWidget.update(amount, 4);
      await wait(150); // Increased delay for more reliability
      const pay4Value = extractPaymentAmount();
      if (pay4Value) {
        setPayIn4Text(formatPayflexAmount(pay4Value));
      }

      // Capture Pay in 3
      window.PayflexWidget.update(amount, 3);
      await wait(150);
      const pay3Value = extractPaymentAmount();
      if (pay3Value) {
        setPayIn3Text(formatPayflexAmount(pay3Value));
      }

      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!enabled || amount <= 0) {
      return;
    }

    let isActive = true;

    // Reset state
    setPayIn3Text("");
    setPayIn4Text("");
    setIsLoading(showBothOptions);

    // Start from a clean slate so route navigation cannot accumulate widgets/modals.
    cleanupPayflexArtifacts();

    // Build script URL
    const scriptUrl = `https://widgets.payflex.co.za/${merchantName}/payflex-widget-2.0.0.js?type=calculator&amount=${amount}${logoType ? `&logo_type=${logoType}` : ""}&pay_type=${effectivePayType}${theme === "dark" ? "&theme=dark" : ""}`;

    // Create and load script
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;

    script.onload = () => {
      // Wait for widget to be injected into DOM
      injectionTimeoutRef.current = setTimeout(() => {
        if (!isActive) return;
        const widget = document.getElementById("payflexCalculatorWidget");

        if (!widget) {
          setIsLoading(false);
          return;
        }

        if (!containerRef.current) {
          // If unmounted while script resolved, remove dangling widget.
          widget.remove();
          setIsLoading(false);
          return;
        }

        // Move widget to our container
        containerRef.current.appendChild(widget);

        // Apply custom styles
        applyCustomStyles(widget);

        // If showing both options, capture the values
        if (showBothOptions) {
          captureBothPaymentOptions();
        } else {
          setIsLoading(false);
        }
      }, 300);
    };

    script.onerror = (error) => {
      if (!isActive) return;
      setIsLoading(false);
    };

    document.body.appendChild(script);

    // Cleanup function
    return () => {
      isActive = false;
      if (injectionTimeoutRef.current) {
        clearTimeout(injectionTimeoutRef.current);
        injectionTimeoutRef.current = null;
      }
      script.onload = null;
      script.onerror = null;
      script.remove();
      cleanupPayflexArtifacts();
    };
  }, [
    amount,
    effectivePayType,
    showBothOptions,
    logoType,
    theme,
    merchantName,
    enabled,
    cleanupPayflexArtifacts,
  ]);

  if (!enabled || amount <= 0) {
    return null;
  }

  return (
    <div className={styles.mainContainer}>
      {showBothOptions && (
        <div className={styles.bothWrapper}>
          <div className={styles.bothHeading}>
            Get your goods now and pay later!
          </div>
          {isLoading ? (
            <div className={styles.bothLoading}>
              Loading Payflex installment options...
            </div>
          ) : payIn4Text || payIn3Text ? (
            <div className={styles.bothLine}>
              <FDKLink
                to="https://payflex.co.za/for-shoppers/"
                target="_blank"
                className={styles.payflexLink}
              >
                Payflex:
              </FDKLink>{" "}
              4 x{" "}
              <strong className={styles.amountStrong}>
                {payIn4Text || "-"}
              </strong>
              <span className={styles.orSpacer}>OR</span>3 x{" "}
              <strong className={styles.amountStrong}>
                {payIn3Text || "-"}
              </strong>{" "}
              <span className={styles.interestText}>(0% interest)</span>
            </div>
          ) : null}
        </div>
      )}

      <div
        className={`${styles.payflexWidgetContainer}${showBothOptions ? ` ${styles.widgetHidden}` : ""}`}
        ref={containerRef}
      />
    </div>
  );
}

export default PayflexWidget;
