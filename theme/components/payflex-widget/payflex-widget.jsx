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
  const widgetRef = useRef(null);
  const scriptRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const debounceTimeoutRef = useRef(null);
  const initInProgressRef = useRef(false);
  const isWidgetReadyRef = useRef(false);

  const [payIn3Text, setPayIn3Text] = useState("");
  const [payIn4Text, setPayIn4Text] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedAmount, setDebouncedAmount] = useState(amount);

  const showBothOptions = useMemo(
    () => Array.isArray(payType) || payType === "both",
    [payType],
  );

  const effectivePayType = useMemo(() => {
    if (showBothOptions) return 4;
    return Number(payType) === 3 ? 3 : 4;
  }, [payType, showBothOptions]);

  const initKey = useMemo(
    () => `${merchantName}|${logoType}|${theme}|${effectivePayType}`,
    [merchantName, logoType, theme, effectivePayType],
  );

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const cleanupPayflexArtifacts = useCallback(() => {
    document
      .querySelectorAll('script[src*="widgets.payflex.co.za"]')
      .forEach((script) => script.remove());

    document
      .querySelectorAll("#payflexCalculatorWidget, #payflex-modal")
      .forEach((node) => node.remove());

    if (window.widgetInitialized !== undefined) {
      window.widgetInitialized = false;
    }
  }, []);

  const reportPayflexFailure = useCallback(
    (reason, error) => {
      setPayIn3Text("");
      setPayIn4Text("");
      setIsLoading(false);
      isWidgetReadyRef.current = false;
      cleanupPayflexArtifacts();
    },
    [amount, payType, merchantName, cleanupPayflexArtifacts],
  );

  const waitForWidgetInjection = useCallback(() => {
    const existingWidget = document.getElementById("payflexCalculatorWidget");
    if (existingWidget) return Promise.resolve(existingWidget);

    return new Promise((resolve) => {
      let elapsed = 0;
      const pollMs = 100;
      const timeoutMs = 6000;

      pollIntervalRef.current = setInterval(() => {
        const widget = document.getElementById("payflexCalculatorWidget");
        if (widget) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
          resolve(widget);
          return;
        }

        elapsed += pollMs;
        if (elapsed >= timeoutMs) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
          resolve(null);
        }
      }, pollMs);
    });
  }, []);

  const applyCustomStyles = useCallback(
    (widget) => {
      if (!widget) return;

      if (showBothOptions) {
        widget.style.setProperty("display", "none", "important");
        widget.style.setProperty("visibility", "hidden", "important");
        widget.style.setProperty("position", "absolute", "important");
        widget.style.setProperty("pointer-events", "none", "important");
        return;
      }

      const logo = widget.querySelector("#payflex-logo");
      if (logo) logo.style.display = "none";

      const logoContainer = widget.querySelector(
        ".payflex-flex.payflex-self-center",
      );
      if (logoContainer) logoContainer.style.display = "none";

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
    },
    [showBothOptions],
  );

  const extractPaymentAmount = (widget) => {
    const payInElement =
      widget?.querySelector("#pay-in-amount") ||
      document.getElementById("pay-in-amount");
    return payInElement ? payInElement.textContent.trim() : "";
  };

  const formatPayflexAmount = (raw) => {
    if (!raw) return "";
    const trimmed = raw.trim();
    const match = trimmed.match(/^([A-Za-z]+)\s*(.+)$/);
    if (match) {
      return `${match[1]} ${match[2].trim()}`;
    }
    return priceFormatCurrencySymbol(currencySymbol, trimmed);
  };

  const initializeWidget = useCallback(
    async (amountForInit) => {
      if (initInProgressRef.current) return false;
      if (!enabled || amountForInit <= 0) return false;
      if (!containerRef.current) return false;

      initInProgressRef.current = true;
      setIsLoading(true);
      setPayIn3Text("");
      setPayIn4Text("");
      isWidgetReadyRef.current = false;
      widgetRef.current = null;

      try {
        cleanupPayflexArtifacts();

        const scriptUrl = `https://widgets.payflex.co.za/${merchantName}/payflex-widget-2.0.0.js?type=calculator&amount=${amountForInit}${logoType ? `&logo_type=${logoType}` : ""}&pay_type=${effectivePayType}${theme === "dark" ? "&theme=dark" : ""}`;

        const script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        scriptRef.current = script;

        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });

        const widget = await waitForWidgetInjection();
        if (!widget) {
          reportPayflexFailure(
            "Timed out waiting for #payflexCalculatorWidget",
          );
          return false;
        }

        if (!containerRef.current) {
          widget.remove();
          setIsLoading(false);
          return false;
        }

        containerRef.current.appendChild(widget);
        widgetRef.current = widget;
        applyCustomStyles(widget);

        isWidgetReadyRef.current = true;
        return true;
      } catch (error) {
        reportPayflexFailure("Failed during script initialization", error);
        return false;
      } finally {
        initInProgressRef.current = false;
      }
    },
    [
      enabled,
      merchantName,
      logoType,
      effectivePayType,
      theme,
      cleanupPayflexArtifacts,
      waitForWidgetInjection,
      reportPayflexFailure,
      applyCustomStyles,
    ],
  );

  const captureBothPaymentOptions = useCallback(
    async (amountValue) => {
      if (
        !window.PayflexWidget ||
        typeof window.PayflexWidget.update !== "function"
      ) {
        reportPayflexFailure("window.PayflexWidget.update is not available");
        return false;
      }

      try {
        setIsLoading(true);

        window.PayflexWidget.update(amountValue, 4);
        await wait(250);
        const pay4Value = extractPaymentAmount(widgetRef.current);
        if (pay4Value) setPayIn4Text(formatPayflexAmount(pay4Value));

        window.PayflexWidget.update(amountValue, 3);
        await wait(250);
        const pay3Value = extractPaymentAmount(widgetRef.current);
        if (pay3Value) setPayIn3Text(formatPayflexAmount(pay3Value));

        if (!pay4Value && !pay3Value) {
          reportPayflexFailure("Payflex returned empty installment amounts");
          return false;
        }

        setIsLoading(false);
        return true;
      } catch (error) {
        reportPayflexFailure(
          "Failed while capturing installment options",
          error,
        );
        return false;
      }
    },
    [reportPayflexFailure, currencySymbol],
  );

  const updateSingleOption = useCallback(
    async (amountValue) => {
      if (
        !window.PayflexWidget ||
        typeof window.PayflexWidget.update !== "function"
      ) {
        reportPayflexFailure("window.PayflexWidget.update is not available");
        return false;
      }
      try {
        setIsLoading(true);
        window.PayflexWidget.update(amountValue, effectivePayType);
        await wait(250);
        setIsLoading(false);
        return true;
      } catch (error) {
        reportPayflexFailure(
          "Failed while updating single installment option",
          error,
        );
        return false;
      }
    },
    [effectivePayType, reportPayflexFailure],
  );

  // Debounce fast amount churn so we don't trigger repeated updates.
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedAmount(Number(amount) || 0);
    }, 250);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
    };
  }, [amount]);

  // Reinitialize only when script configuration changes.
  useEffect(() => {
    if (!enabled) {
      isWidgetReadyRef.current = false;
      widgetRef.current = null;
      cleanupPayflexArtifacts();
      return;
    }

    isWidgetReadyRef.current = false;
    widgetRef.current = null;
    setPayIn3Text("");
    setPayIn4Text("");
    cleanupPayflexArtifacts();
  }, [enabled, initKey, cleanupPayflexArtifacts]);

  // Initialize (once per config) and then update widget when amount changes.
  useEffect(() => {
    if (!enabled || debouncedAmount <= 0) return;

    let isCancelled = false;

    const syncWidget = async () => {
      const ready =
        isWidgetReadyRef.current || (await initializeWidget(debouncedAmount));

      if (!ready || isCancelled) return;

      if (showBothOptions) {
        await captureBothPaymentOptions(debouncedAmount);
      } else {
        await updateSingleOption(debouncedAmount);
      }
    };

    void syncWidget();

    return () => {
      isCancelled = true;
    };
  }, [
    enabled,
    debouncedAmount,
    showBothOptions,
    initializeWidget,
    captureBothPaymentOptions,
    updateSingleOption,
  ]);

  useEffect(
    () => () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
      if (scriptRef.current) {
        scriptRef.current.onload = null;
        scriptRef.current.onerror = null;
      }
      cleanupPayflexArtifacts();
    },
    [cleanupPayflexArtifacts],
  );

  if (!enabled || debouncedAmount <= 0) {
    return null;
  }

  const shouldShowBothBlock =
    showBothOptions && (isLoading || payIn4Text || payIn3Text);

  return (
    <div className={styles.mainContainer}>
      {shouldShowBothBlock && (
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
