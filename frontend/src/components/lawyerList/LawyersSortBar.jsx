import React, { useState } from "react";

const LawyersSortBar = ({ onSortChange }) => {
    const [selectedSort, setSelectedSort] = useState("default");

    const sortOptions = [
        { value: "default", label: "پیش‌فرض" },
        { value: "most_successful", label: "بیشترین پرونده موفق" },
        { value: "experience", label: "بیشترین تجربه" },
        { value: "rating", label: "بالاترین امتیاز" },
        { value: "name", label: "نام (الف-ی)" },
        { value: "name_desc", label: "نام (ی-الف)" },
    ];

    const handleSortChange = (value) => {
        setSelectedSort(value);
        if (onSortChange) {
            onSortChange(value);
        }
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">مرتب‌سازی بر اساس:</span>
            </div>

            <div className="flex flex-wrap gap-2">
                {sortOptions.map((option) => (
                    <button
                        key={option.value}
                        onClick={() => handleSortChange(option.value)}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${selectedSort === option.value
                                ? "bg-blue-600 text-white"
                                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                            }`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default LawyersSortBar; 