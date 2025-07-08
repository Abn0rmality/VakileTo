import React from "react";
import LawyerCard from "./LawyerCard";

const LawyersList = ({ lawyers, loading, error }) => {
    // داده‌های نمونه - بعداً از API دریافت می‌شود
    const sampleLawyers = [
        {
            id: 1,
            name: "دکتر احمد محمدی",
            specialty: "حقوق خانواده",
            experience: 15,
            rating: 4.8,
            successfulCases: 127,
            image: "https://via.placeholder.com/80x80?text=احمد",
            gender: "male",
            city: "تهران",
            isOnline: true,
        },
        {
            id: 2,
            name: "دکتر فاطمه احمدی",
            specialty: "حقوق تجارت",
            experience: 12,
            rating: 4.6,
            successfulCases: 89,
            image: "https://via.placeholder.com/80x80?text=فاطمه",
            gender: "female",
            city: "اصفهان",
            isOnline: false,
        },
        {
            id: 3,
            name: "دکتر علی رضایی",
            specialty: "حقوق کیفری",
            experience: 18,
            rating: 4.9,
            successfulCases: 156,
            image: "https://via.placeholder.com/80x80?text=علی",
            gender: "male",
            city: "مشهد",
            isOnline: true,
        },
        {
            id: 4,
            name: "دکتر زهرا کریمی",
            specialty: "حقوق مدنی",
            experience: 10,
            rating: 4.5,
            successfulCases: 67,
            image: "https://via.placeholder.com/80x80?text=زهرا",
            gender: "female",
            city: "تهران",
            isOnline: false,
        },
        {
            id: 5,
            name: "دکتر محسن نوری",
            specialty: "حقوق کار",
            experience: 14,
            rating: 4.7,
            successfulCases: 98,
            image: "https://via.placeholder.com/80x80?text=محسن",
            gender: "male",
            city: "اصفهان",
            isOnline: true,
        },
        {
            id: 6,
            name: "دکتر مریم صادقی",
            specialty: "مالیات",
            experience: 8,
            rating: 4.3,
            successfulCases: 45,
            image: "https://via.placeholder.com/80x80?text=مریم",
            gender: "female",
            city: "مشهد",
            isOnline: false,
        },
    ];

    // استفاده از داده‌های نمونه اگر داده‌ای از props نیامده باشد
    const displayLawyers = lawyers || sampleLawyers;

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

    if (displayLawyers.length === 0) {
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
            {displayLawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
        </div>
    );
};

export default LawyersList; 