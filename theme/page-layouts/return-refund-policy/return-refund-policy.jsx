import React from "react";
import styles from "./return-refund-policy.less"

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

  return (
    <div className={styles.wrapper}>
      <div className={styles.textContainer}>
          <h2 className={styles.heading}>{title}</h2>
      </div>
    
      <div>
          {safeContent ? (
            <div
              dangerouslySetInnerHTML={{ __html: safeContent }}
            />
          ) : (
            <p className={styles.emptyState}>Content will appear here.</p>
          )}
        </div>
    </div>
  );
}

export default ReturnrefundPage;


