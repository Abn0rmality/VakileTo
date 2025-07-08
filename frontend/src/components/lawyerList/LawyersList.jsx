import React from "react";
import LawyerCard from "./LawyerCard";

const LawyersList = ({ lawyers, loading, error }) => {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">در حال بارگذاری لیست وکلا...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="text-red-500 text-4xl mb-4">⚠️</div>
                    <p className="text-gray-600 mb-2">خطا در بارگذاری لیست وکلا</p>
                    <p className="text-sm text-gray-500">{error}</p>
                </div>
            </div>
        );
    }

    if (!lawyers || lawyers.length === 0) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="text-gray-400 text-4xl mb-4">🔍</div>
                    <p className="text-gray-600">هیچ وکیلی یافت نشد</p>
                    <p className="text-sm text-gray-500">لطفاً فیلترهای خود را تغییر دهید</p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
        </div>
    );
};

export default LawyersList; 