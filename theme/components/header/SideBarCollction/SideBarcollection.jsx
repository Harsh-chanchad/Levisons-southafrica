import React from 'react';
import { FDKLink } from "fdk-core/components";
import styles from "./side-bar-collection.less";
const SideBarcollection = ({ groupedCollections, redirectToProduct }) => {
    if (!groupedCollections || Object.keys(groupedCollections).length === 0) {
        return null;
    }

    return (
        <div className={`${styles.sideBarCollection} max-w-[28%] w-full px-[24px] py-[19px] border-r border-gray-200 bg-[#f8f8f8] self-stretch`}>
            {Object.entries(groupedCollections).map(
                ([type, items]) => (
                    <div key={type} className="flex flex-col">
                        <div className=" font-semibold text-[14.5px] px-[8px] py-[6px] leading-[19.33px] align-middle text-[#595959]">
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </div>
                        <ul className="list-none p-0 m-0">
                            {items.map((item, index) => (
                                <li
                                    key={index}
                                    className="px-[8px] py-[6px] rounded-[4px] hover:bg-[#E8e9eb]"
                                >
                                    <FDKLink
                                        action={item.action}
                                        title={item.display}
                                        onClick={() =>
                                            redirectToProduct(
                                                item.action?.path || "/"
                                            )
                                        }
                                        className="text-[14.5px] font-normal leading-[20.71px] text-[#222222] tracking-[0%] font-poppins"
                                    >
                                        {item.display}
                                    </FDKLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                )
            )}
        </div>
    );
}

export default SideBarcollection