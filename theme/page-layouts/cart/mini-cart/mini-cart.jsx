import React, { useEffect, useMemo, useState } from "react";
import { useFPI, useGlobalStore } from "fdk-core/utils";
import { FDKLink } from "fdk-core/components";
import {
  currencyFormat,
  formatLocale,
  numberWithCommas,
} from "../../helper/utils";
import ChipImage from "../chip-image/chip-image";
import SvgWrapper from "../core/svgWrapper/SvgWrapper";

const MiniCart = ({
  isOpen,
  onClose,
  cartData,
  globalConfig,
  onMouseEnter,
  onMouseLeave,
}) => {
  const fpi = useFPI();
  const { language, countryCode } = useGlobalStore(fpi.getters.i18N_DETAILS);
  const locale = language?.locale;
  const [show, setShow] = useState(false);

  const cartItems = useMemo(() => {
    return cartData?.items || [];
  }, [cartData]);

  const totalPrice = useMemo(() => {
    return cartData?.breakup_values?.display?.find(
      (item) => item?.key === "total" || item?.name === "total"
    );
  }, [cartData]);

  const currencySymbol = useMemo(() => {
    return (
      cartData?.breakup_values?.display?.[0]?.currency_symbol ||
      cartData?.currency?.symbol ||
      "$"
    );
  }, [cartData]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        setShow(true);
      }, 50);
    } else {
      setShow(false);
    }
  }, [isOpen]);

  if (!isOpen && !show) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-[999] ${show
          ? "opacity-50 pointer-events-auto block"
          : "opacity-0 pointer-events-none hidden"
          }`}
        onClick={handleClose}
        style={{ display: show ? "block" : "none" }}
      />

      {/* ==================== DESKTOP MINI CART (≥1024px) ==================== */}
      <div
        className={`fixed top-[72px] right-[7px] w-[465px] max-h-[calc(100vh-90px)] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.16)] z-[1000] flex-col px-6 pb-[20px] pt-6 ${show ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
          transition: "opacity 0.15s ease-in-out, visibility 0.15s ease-in-out",
          display:
            typeof window !== "undefined" && window.innerWidth >= 1024
              ? "flex"
              : "none",
        }}
      >
        {/* Triangle Arrow Pointer */}
        <div
          className="absolute -top-[10px] right-[60px] w-0 h-0"
          style={{
            borderLeft: "10px solid transparent",
            borderRight: "10px solid transparent",
            borderBottom: "10px solid white",
            filter: "drop-shadow(0 -2px 2px rgba(0,0,0,0.1))",
          }}
        />

        {/* Desktop Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[20px] relative">
            <h2 className="product-heading-2 leading-[1.2] text-black m-0">
              My bag ({cartItems?.length})
            </h2>
            <span className="product-heading-2 leading-[1.2] text-black">
              {currencyFormat(
                numberWithCommas(totalPrice?.value || 0),
                currencySymbol,
                formatLocale(locale, countryCode, true)
              )}
            </span>
          </div>
          <button
            className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer p-0 hover:opacity-70"
            onClick={handleClose}
            aria-label="Close mini cart"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 1L13 13M1 13L13 1"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Desktop Cart Items */}
        <div className="overflow-y-auto max-h-[400px] pb-4 pt-[76px]">
          {cartItems?.length === 0 ? (
            <p className="text-center text-[#666] text-[14px] py-10">
              Your cart is empty.
            </p>
          ) : (
            cartItems?.map((item, index) => {
              const effectivePrice =
                item?.price?.converted?.effective ??
                item?.price?.base?.effective;
              const currencySymbol =
                item?.price?.converted?.currency_symbol ??
                item?.price?.base?.currency_symbol;

              return (
                <div
                  className="flex gap-4 mb-6 last:mb-0"
                  key={item?.key || index}
                >
                  <FDKLink
                    to={`/product/${item?.product?.slug}`}
                    className="w-[120px] flex-shrink-0 block"
                    onClick={handleClose}
                  >
                    <ChipImage
                      product={item?.product}
                      type={item?.item_type}
                      imageWidth={120}
                      globalConfig={globalConfig}
                    />
                  </FDKLink>

                  <div className="flex flex-col gap-2">
                    <FDKLink
                      to={`/product/${item?.product?.slug}`}
                      className="text-[14px] font-normal leading-[1.4] text-black no-underline block hover:underline"
                      onClick={handleClose}
                    >
                      {item?.product?.name}
                    </FDKLink>

                    <div className="flex flex-col gap-1">
                      <p className="small-3 leading-[1.4] text-[#949494] uppercase">
                        COLOR: {item?.product?.brand?.name || "N/A"}
                      </p>
                      <p className="small-3 leading-[1.4] text-[#949494] uppercase">
                        QTY: {item?.quantity}
                      </p>
                    </div>

                    <div className="text-[14px] font-normal text-black pt-[13px]">
                      {currencyFormat(
                        numberWithCommas(effectivePrice),
                        currencySymbol,
                        formatLocale(locale, countryCode, true)
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Footer */}
        <div className="bg-white">
          {/* Info Icons */}
          <div
            className="flex gap-4 mb-5 py-[10px] px-4 bg-[#F3F3F3] rounded-[6px] justify-center items-center"
            style={{
              boxShadow: "0px -2px 5% rgba(0, 0, 0, 0.05)",
            }}
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 flex-shrink-0">
                <SvgWrapper svgSrc="shipping-icon" />
              </div>
              <span className="small-2 text-[#575757] leading-[normal]">
                Free shipping on orders $75+
              </span>
            </div>
            {/* Separator */}
            <div className="w-[1px] h-[16px] bg-[#D8D8D8]" />
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 flex-shrink-0">
                <SvgWrapper svgSrc="warranty-icon" />
              </div>
              <span className="small-2 text-[#575757] leading-[normal]">
                One Year Warranty & Repairs
              </span>
            </div>
          </div>

          {/* PayPal Button */}
          {/* <div className="flex justify-center items-center p-3 bg-[#ffc439] rounded mb-4">
            <img
              src="https://www.paypalobjects.com/webstatic/en_US/i/buttons/PP_logo_h_100x26.png"
              alt="PayPal"
              className="h-[26px] w-auto"
            />
          </div> */}

          {/* Checkout Button */}
          <FDKLink
            to="/cart/checkout"
            className="flex items-center justify-center w-full bg-black body-1 text-white tracking-[1.25px] uppercase no-underline border-none cursor-pointer mb-4 transition-colors hover:bg-[#333] !h-[48px] rounded-[2px]"
            onClick={handleClose}
          >
            CHECKOUT
          </FDKLink>

          {/* View Shopping Bag Link */}
          <FDKLink
            to="/cart/bag"
            className="flex items-center justify-center w-full bg-white body-1 tracking-[1.25px] uppercase border border-black cursor-pointer transition-opacity hover:opacity-70 !h-[48px] rounded-[2px]"
            onClick={handleClose}
          >
            VIEW SHOPPING BAG
          </FDKLink>
        </div>
      </div>

      {/* ==================== MOBILE/TABLET MINI CART (<1024px) ==================== */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white z-[1000] flex flex-col transition-transform duration-300 px-[10px] pt-[22px] pb-4 ${show ? "translate-y-0" : "translate-y-full"
          }`}
        style={{
          maxHeight: "90vh",
          boxShadow: "0 -4px 16px rgba(0,0,0,0.16)",
          display:
            typeof window !== "undefined" && window.innerWidth < 1024
              ? "flex"
              : "none",
        }}
      >
        {/* Mobile Header - Fixed */}
        <div className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="product-heading-text leading-[1.2] text-black m-0">
              {cartItems?.length} item(s) added to bag
            </h2>
            <button
              className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer p-0 hover:opacity-70"
              onClick={handleClose}
              aria-label="Close mini cart"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1 1L13 13M1 13L13 1"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Cart Items would go here - currently not rendered in mobile */}
          {/* Add your cart items rendering logic here */}
        </div>

        {/* Mobile Footer - Fixed */}
        <div className="flex-shrink-0 bg-white">
          {/* Mobile Info Icons */}
          <div className="flex flex-wrap gap-3 bg-[#F3F3F3] items-center mt-8 h-8">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 flex-shrink-0">
                  <SvgWrapper svgSrc="shipping-icon" />
                </div>
                <span className="small-2 text-[#575757] leading-[normal]">
                  Free shipping on orders $75+
                </span>
              </div>
              {/* Separator */}
              <div className="w-[1px] h-[16px] bg-[#D8D8D8]" />
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 flex-shrink-0">
                  <SvgWrapper svgSrc="warranty-icon" />
                </div>
                <span className="small-2 text-[#575757] leading-[normal]">
                  One Year Warranty & Repairs
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Warning Message */}
          <div className="flex items-center gap-2 px-3 py-3 bg-[#F3F3F3] mt-2 h-[48px]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0 mt-0.5"
            >
              <circle
                cx="8"
                cy="8"
                r="7.5"
                stroke="black"
                strokeWidth="1"
                fill="none"
              />
              <text
                x="8"
                y="12"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
                fill="black"
              >
                i
              </text>
            </svg>
            <span className="small-2 text-black leading-[1.4]">
              Items in the bag are not held and may sell out
            </span>
          </div>

          {/* Mobile Buttons */}
          <div className="mt-2">
            <FDKLink
              to="/cart/checkout"
              className="flex items-center justify-center w-full bg-black body-1 text-white tracking-[1.25px] uppercase no-underline border-none cursor-pointer mb-3 transition-colors hover:bg-[#333] !h-[48px] rounded-[2px]"
              onClick={handleClose}
            >
              CHECKOUT
            </FDKLink>
            <FDKLink
              to="/cart/bag"
              className="flex items-center justify-center w-full bg-white body-1 tracking-[1.25px] uppercase border border-black cursor-pointer transition-opacity hover:opacity-70 !h-[48px] rounded-[2px]"
              onClick={handleClose}
            >
              VIEW SHOPPING BAG
            </FDKLink>
          </div>
        </div>

        {/* Mobile Product Recommendations */}
        {/* <div className="px-4 py-4 bg-white overflow-x-auto">
          <h3 className="text-[14px] font-normal text-black mb-3">
            Style your items with.
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {[1, 2, 3].map((_, index) => (
              <div key={index} className="flex-shrink-0 w-[120px]">
                <div className="w-full aspect-square bg-[#f5f5f5] rounded mb-2" />
                <p className="text-[12px] font-normal text-black leading-[1.3] mb-1 truncate">
                  Product Name
                </p>
                <p className="text-[12px] font-bold text-black">$125</p>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </>
  );
};

export default MiniCart;
