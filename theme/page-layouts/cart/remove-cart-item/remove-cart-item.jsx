import React, { useMemo } from "react";
import styles from "./remove-cart-item.less";
import { useGlobalTranslation } from "fdk-core/utils";
import Modal from "../../../components/core/modal/modal";

function RemoveCartItem({
  isOpen = false,
  cartItem = null,
  isRemoving = false,
  onRemoveButtonClick = () => { },
  onWishlistButtonClick = () => { },
  onCloseDialogClick = () => { },
}) {
  const { t } = useGlobalTranslation("translation");

  const getProductImage = useMemo(() => {
    if (
      cartItem?.product?.images?.length > 0 &&
      cartItem?.product?.images?.[0]?.url
    ) {
      return cartItem.product.images[0].url.replace("original", "resize-w:250");
    }
  }, [cartItem]);

  const checkSizes =
  cartItem?.availability?.available_sizes?.length > 1 &&
  cartItem?.article?.size;

  return (
    <Modal
      title={t("resource.cart.remove_item")}
      isOpen={isOpen}
      closeDialog={onCloseDialogClick}
      headerClassName={styles.modalHeader}
      titleClassName={styles.modalTitle}
      subTitleClassName={styles.modalSubTitle}
      containerClassName={styles.modalContainer}
      subTitle={t("resource.cart.confirm_item_removal")}
    >
      <div className={styles.removeModalBody}>
        <div className={styles.itemDetails}>
          {getProductImage && (
            <div className={styles.itemImg}>
              <img src={getProductImage} alt={cartItem?.product?.name} />
            </div>
          )}
          <div>
            <div className={styles.itemName}>{cartItem?.product?.name}</div>
            {cartItem?.product?.attributes?.primary_color && (
              <div className={styles.itemColor}>
                Color - {cartItem?.product?.attributes?.primary_color}
              </div>
            )}
            {checkSizes && (
              <div className={styles.itemSize}>
                Size - {cartItem?.article?.size}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className={styles.removeModalFooter}>
        <div className={styles.removeBtn} onClick={onRemoveButtonClick}>
          {isRemoving ? "Removing..." : t("resource.facets.remove_caps")}
        </div>
        <div className={styles.wishlistBtn} onClick={onWishlistButtonClick}>
          {t("resource.cart.move_to_wishlist")}
        </div>
      </div>
    </Modal>
  );
}

export default RemoveCartItem;
