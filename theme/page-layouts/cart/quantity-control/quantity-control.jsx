/**
 * QuantityControl is a React component that provides a user interface for incrementing
 * and decrementing a numerical count, typically used for adjusting quantities in a cart.
 *
 * @param {Object} props - The properties object.
 * @param {boolean} props.isCartUpdating - Indicates whether the cart is currently updating,
 * which disables the increment and decrement buttons when true.
 * @param {number} [props.count=0] - The current count or quantity to be displayed.
 * @param {Function} [props.onDecrementClick=() => {}] - Callback function to be called when
 * the decrement button is clicked.
 * @param {Function} [props.onIncrementClick=() => {}] - Callback function to be called when
 * the increment button is clicked.
 *
 * @returns {JSX.Element} A JSX element representing the quantity control interface.
 */

import React, { useState, useEffect } from "react";
import styles from "./quantity-control.less";
import SvgWrapper from "../../../components/core/svgWrapper/SvgWrapper";

function QuantityControl({
  isCartUpdating,
  count = 0,
  onDecrementClick = () => { },
  onIncrementClick = () => { },
  onQtyChange = () => { },
  maxCartQuantity = 0,
  minCartQuantity = 0,
  containerClassName = "",
  inputClassName = "",
  hasQuantityDropdown = false,
}) {
  const [quantity, setQuantity] = useState(count);

  useEffect(() => {
    setQuantity(count);
  }, [count]);

  const handleDecrement = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onDecrementClick(e);
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onIncrementClick(e);
  };

  const onCurrentQtyChange = (evt) => {
    if (evt.target?.value === "") {
      setQuantity("");
    } else {
      setQuantity(Number(evt.target?.value));
    }
  };

  const onQtyLostFocus = (evt) => {
    const currentQty = Number(quantity);

    if (!currentQty) {
      setQuantity(count);
    } else if (currentQty !== count) {
      if (currentQty > maxCartQuantity) {
        setQuantity(maxCartQuantity);
      } else if (currentQty < minCartQuantity) {
        setQuantity(minCartQuantity);
      }
      onQtyChange(evt, currentQty);
    }
  };

  const handleKeyDown = (event) => {
    /** Submit if the Enter key is pressed */
    if (event?.key === "Enter") {
      event.target?.blur?.();
      return;
    }

    /** Allow specific keys */
    const allowedKeys = ["Backspace", "ArrowLeft", "ArrowRight", "Delete"];

    const isNumber = /^[0-9]$/.test(event.key); // Allow numeric keys

    if (!isNumber && !allowedKeys.includes(event.key)) {
      event.preventDefault(); // Block invalid input
    }
  };

  // Handle dropdown change
  const handleQuantityChange = (e) => {
    e.stopPropagation();
    const newQuantity = Number(e.target.value);
    const currentQty = count;

    if(!hasQuantityDropdown){
      if (newQuantity > currentQty) {
        // Increment
        onIncrementClick(e);
      } else if (newQuantity < currentQty ) {
        // Decrement
        onDecrementClick(e);
      }
    }else{
      // Call onQtyChange with the new quantity
      onQtyChange(e, newQuantity);
    }

  };

  // Generate options array (1 to 5 or maxCartQuantity)
  const maxQty = maxCartQuantity > 0 ? Math.min(maxCartQuantity, 5) : 5;

  const options = Array.from({ length: maxQty }, (_, i) => i + 1);

  return (
    <div className={`relative ${containerClassName}`}>
      <select
        disabled={isCartUpdating}
        value={quantity}
        onChange={handleQuantityChange}
        className="appearance-none h-[45px] border border-[#D8D8D8] bg-white text-[15px] font-normal leading-[21px] text-black cursor-pointer focus:outline-none focus:!border-black focus:ring-1 focus:ring-black rounded-[2px]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='8' height='5' viewBox='0 0 8 5' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 5L0 0H8L4 5Z' fill='black'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 18px center",
          backgroundSize: "8px 5px",
        }}
      >
        {options.map((num) => (
          <option key={num} value={num} className={styles.quantityOption}>
            {num}
          </option>
        ))}
      </select>
    </div>
  );
}

export default QuantityControl;
