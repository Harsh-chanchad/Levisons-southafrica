import React from "react";
import styles from "./return-refund-policy.less"
import { motion } from "framer-motion";

function ReturnrefundPage({ title = "Return / Refund Policy", content = "" }) {
  const safeContent = (() => {
    if (typeof content === "string") return content;
    if (Array.isArray(content)) return content.join("");
    if (content && typeof content === "object") {
      if (typeof content.code === "string") return content.code;
      if (typeof content.value === "string") return content.value;
      if (content.value && typeof content.value === "object") {
        if (typeof content.value.code === "string") return content.value.code;
        if (typeof content.value.html === "string") return content.value.html;
      }
    }
    if (content != null) return String(content);
    return "";
  })();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut",
        staggerChildren: 0.15,
      },
    },
  };

  const headingVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.3,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const contentVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 1.3,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <motion.div
      className={styles.wrapper}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className={styles.textContainer}
        variants={headingVariants}
      >
        <h2 className={styles.heading}>{title}</h2>
      </motion.div>

      <motion.div variants={contentVariants}>
        {safeContent ? (
          <div dangerouslySetInnerHTML={{ __html: safeContent }} />
        ) : (
          <p className={styles.emptyState}>Content will appear here.</p>
        )}
      </motion.div>
    </motion.div>
  );
}

export default ReturnrefundPage;


