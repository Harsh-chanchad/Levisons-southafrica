import React from 'react';
import { FDKLink } from "fdk-core/components";

const SideBarcollection = ({ groupedCollections, redirectToProduct }) => {
    if (!groupedCollections || Object.keys(groupedCollections).length === 0) {
        return null;
    }

    return (
        <div className="w-[25%] px-[16px] py-[14px] border-r border-gray-200">
            {Object.entries(groupedCollections).map(
                ([type, items]) => (
                    <div key={type} className="mb-6 last:mb-0">
                        <div className="text-[16px] font-bold leading-[100%] tracking-[-2%] text-[#000000] capitalize mb-4">
                            {type}
                        </div>
                        <ul className="list-none p-0 m-0">
                            {items.map((item, index) => (
                                <li
                                    key={index}
                                    className="mb-3 last:mb-0"
                                >
                                    <FDKLink
                                        action={item.action}
                                        title={item.display}
                                        onClick={() =>
                                            redirectToProduct(
                                                item.action?.path || "/"
                                            )
                                        }
                                        className="text-[14px] font-normal leading-[18px] text-[#000000] no-underline hover:text-gray-700"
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