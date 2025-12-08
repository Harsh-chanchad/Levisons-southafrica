import React from "react";
import styles from "./delivery-assurance-pdp.less";
import SvgWrapper from "../../../../components/core/svgWrapper/SvgWrapper";
const DeliveryAssurancePdp = ({ deliveryAssurancePdp }) => {
  if (!deliveryAssurancePdp || !deliveryAssurancePdp.items || deliveryAssurancePdp.items.length === 0) {
    return null;
  }

  const renderDescription = (item) => {
    if (item.links && item.links.length > 0) {
      const parts = [];

      item.links.forEach((link, index) => {
        // Add text before link
        if (link.textBefore) {
          parts.push(
            <span key={`text-before-${index}`}>{link.textBefore}</span>
          );
        }

        // Add link
        parts.push(
          <a
            key={`link-${index}`}
            href={link.url}
            className={styles.descriptionLink}
          >
            {link.text}
          </a>
        );

        // Add text after link
        if (link.textAfter) {
          parts.push(
            <span key={`text-after-${index}`}>{link.textAfter}</span>
          );
        }
      });

      return <>{parts}</>;
    }

    return <>{item.description}</>;
  };

  return (
    <div className={styles.deliveryAssuranceContainer}>
      <div className={styles.deliveryAssuranceGrid}>
        {deliveryAssurancePdp.items.map((item, index) => {

          return (
            <div key={index} className={styles.assuranceBlock}>
              <div className={styles.iconWrapper}>
                <SvgWrapper
                  svgSrc={item.iconKey}
                  width={30}
                  height={30}
                />
              </div>
              <div className={styles.contentWrapper}>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.description}>{renderDescription(item)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeliveryAssurancePdp;
