import React from "react";
import styles from "./share-block.less";
import { copyToClipboard } from "../../helper/utils";
import { useSnackbar } from "../../helper/hooks";
import CopyLinkIcon from "../../assets/images/icons/link.svg";
import GmailIcon from "../../assets/images/gmail.svg";
import WhatsappShareIcon from "../../assets/images/wattsapp-share.svg";

function ShareBlock({ shareUrl, shareDescription }) {
    const { showSnackbar } = useSnackbar();
    const encodedUrl = encodeURIComponent(shareUrl || window?.location?.href);
    const encodedDescription = encodeURIComponent(shareDescription || "");

    const handleCopyToClipboard = (e) => {
        e?.stopPropagation();
        e?.preventDefault();
        if (shareUrl) {
            copyToClipboard(shareUrl);
            showSnackbar("Link copied!", "success");
        }
    };

    const handleWhatsAppShare = (e) => {
        e?.stopPropagation();
        e?.preventDefault();
        const whatsappText = `${encodedUrl}%0A${encodedDescription}`;
        window.open(`https://wa.me/?text=${whatsappText}`, "_blank");
    };

    const handleMailShare = (e) => {
        e?.stopPropagation();
        e?.preventDefault();
        const subject = encodeURIComponent(
            shareDescription || "Check out my wishlist"
        );
        const body = encodeURIComponent(`${shareDescription}\n\n${shareUrl}`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };

    return (
        <div className={styles.shareBlock}>
            <button
                type="button"
                className={styles.shareIconButton}
                onClick={handleCopyToClipboard}
                aria-label={"Copy link"}
                title={"Copy link"}
            >
                <CopyLinkIcon />
            </button>
            <button
                type="button"
                className={styles.shareIconButton}
                onClick={handleMailShare}
                aria-label="Share via Email"
                title="Share via Email"
            >
                <GmailIcon />
            </button>
            <button
                type="button"
                className={styles.shareIconButton}
                onClick={handleWhatsAppShare}
                aria-label="Share on WhatsApp"
                title="Share on WhatsApp"
            >
                <WhatsappShareIcon />
            </button>
        </div>
    );
}

export default ShareBlock;