import React, { useState, useEffect, useMemo } from 'react';
import { useGlobalStore } from 'fdk-core/utils';
import { FDKLink } from 'fdk-core/components';
import { FAQ_CATEGORIES, FAQS_BY_CATEGORY } from '../../queries/faqQuery';
import { isRunningOnClient, renderAnswer } from '../../helper/utils';
import FyAccordion from '../../components/core/fy-accordion/fy-accordion';
import { motion } from 'framer-motion';
import styles from './faq.less';

function FaqPage({
  fpi,
  faqCategories: initialFaqCategories,
  heading = "FAQS",
  subheading = "Welcome to Levisons",
}) {
  const isClient = useMemo(() => isRunningOnClient(), []);
  const [allFaqsByCategory, setAllFaqsByCategory] = useState({});
  const [openCategoryIndices, setOpenCategoryIndices] = useState(new Set());

  const { categories: faqCategories } = useGlobalStore(fpi?.getters?.FAQ_CATEGORIES) ?? {};
  const categories = faqCategories || initialFaqCategories || [];

  // Fetch categories if not available
  useEffect(() => {
    if (isClient && (!categories || categories.length === 0)) {
      fpi.executeGQL(FAQ_CATEGORIES).catch(() => {});
    }
  }, [isClient, fpi, categories]);

  // Fetch all FAQs for all categories
  useEffect(() => {
    if (isClient && categories.length > 0) {
      const fetchAllFaqs = async () => {
        try {
          const faqsPromises = categories.map(async (category) => {
            try {
              const result = await fpi.executeGQL(FAQS_BY_CATEGORY, {
                slug: category.slug,
              });
              return {
                categorySlug: category.slug,
                faqs: result?.data?.faqsByCategory?.faqs || [],
              };
            } catch (error) {
              console.error(`Error fetching FAQs for category ${category.slug}:`, error);
              return {
                categorySlug: category.slug,
                faqs: [],
              };
            }
          });

          const results = await Promise.all(faqsPromises);
          const faqsMap = {};
          results.forEach(({ categorySlug, faqs }) => {
            faqsMap[categorySlug] = faqs;
          });
          setAllFaqsByCategory(faqsMap);
        } catch (error) {
          console.error('Error fetching all FAQs:', error);
        }
      };

      fetchAllFaqs();
    }
  }, [categories, isClient, fpi]);

  const handleCategoryToggle = (index) => {
    setOpenCategoryIndices((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Animation variants for FAQ header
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

  const separatorVariants = {
    hidden: { opacity: 0, scaleX: 0 },
    visible: {
      opacity: 1,
      scaleX: 1,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const subtitleVariants = {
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
      <div className={styles.faqSection}>
        <motion.div
          className={styles.faqHeader}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.p
            className={styles.heading}
            variants={headingVariants}
          >
            {heading}
          </motion.p>
          <motion.div
            className={styles.separator}
            variants={separatorVariants}
          ></motion.div>
          <motion.p
            className={styles.subheading}
            variants={subtitleVariants}
          >
            {subheading}
          </motion.p>
        </motion.div>

      {categories && categories.length > 0 ? (
        <div className={styles.faqContainer}>
          {categories.map((category, categoryIndex) => {
            const categoryFaqs = allFaqsByCategory[category.slug] || [];
            // Keep all FAQs, but we'll conditionally show question
            const filteredFaqs = categoryFaqs
              .map((faq, originalIndex) => ({ faq, originalIndex }))
              .filter(({ faq }) => faq.answer); // Only show FAQs that have an answer
            
            // Get grid layout from category.description, default to GRID1
            const gridLayout = category.description || "GRID1";
            const gridClass = gridLayout.toUpperCase();
            const gridClassName = gridClass === "GRID3" 
              ? styles.faqListGrid3 
              : gridClass === "GRID2" 
              ? styles.faqListGrid2 
              : styles.faqListGrid1;
            
            return (
              <FyAccordion
                key={category.slug || categoryIndex}
                isOpen={openCategoryIndices.has(categoryIndex)}
                onToggle={() => handleCategoryToggle(categoryIndex)}
                customClassName={styles.categoryAccordion}
                enableTransitions={true}
                useArrowIcon={true}
              >
                <h2 className={styles.categoryTitle}>{category.title}</h2>
                <div className={styles.categoryContent}>
                  {filteredFaqs.length > 0 ? (
                    <div className={`${styles.faqList} ${gridClassName}`}>
                      {filteredFaqs.map(({ faq, originalIndex }, displayIndex) => {
                        const isQuestionNone = faq.question && faq.question.toLowerCase() === "none";
                        return (
                          <div
                            key={faq.id || originalIndex}
                            className={styles.faqItem}
                          >
                            <div className={styles.faqQuestionContainer}>
                              <div className={styles.faqQuestionBox}>
                                {!isQuestionNone && (
                                  <h3 className={styles.faqQuestion}>{faq.question}</h3>
                                )}
                                {faq.answer && (
                                  <div className={styles.faqAnswer}>
                                    {renderAnswer(faq.answer, { LinkComponent: FDKLink, styles })}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className={styles.noFaqs}>No FAQs available for this category.</div>
                  )}
                </div>
              </FyAccordion>
            );
          })}
        </div>
      ) : (
        <div className={styles.noCategories}>No FAQ categories available.</div>
      )}
    </div>
  );
}

export default FaqPage;