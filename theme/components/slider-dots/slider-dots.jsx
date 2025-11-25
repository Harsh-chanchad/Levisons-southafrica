import React from 'react';
import styles from './slider-dots.less';

const SliderDots = ({ currentSlide, totalSlides, onDotClick }) => {
  if (!totalSlides || totalSlides <= 0) {
    return null;
  }

  const dots = Array.from({ length: totalSlides }, (_, index) => index);

  return (
    <ul className={styles.sliderDots}>
      {dots.map((index) => (
        <li
          key={index}
          className={`${styles.dot} ${index === currentSlide ? styles.active : ''}`}
          onClick={() => onDotClick && onDotClick(index)}
        >
          <span className={styles.dotInner}></span>
        </li>
      ))}
    </ul>
  );
};

export default SliderDots;

