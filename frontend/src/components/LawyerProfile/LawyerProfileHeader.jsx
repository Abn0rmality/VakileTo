import React from "react";

export default function LawyerProfileHeader({ lawyer }) {
    if (!lawyer) return null;
    // lawyer = { fullName, specialty, city, avatar, isBusy, rating, reviewsCount, successfulCases }
    return (
        <div className="border rounded-xl p-6 flex flex-col items-center gap-6 shadow-sm" style={{ borderColor: "#BCBCBC" }}>
            {/* پروفایل وکیل */}
            <div className="flex w-full items-center gap-6 justify-end mr-8">
                <div className="flex flex-col items-end">
                    <span className="font-bold text-xl">{lawyer.fullName}</span>
                    <span className="text-gray-400 font-semibold">{lawyer.specialty}</span>
                    <span className="text-gray-300 font-normal">{lawyer.city}</span>
                </div>
                <img
                    src={lawyer.avatar || "/default-avatar.png"}
                    alt={lawyer.fullName}
                    className="w-24 h-24 rounded-full object-cover border"
                />
            </div>
            {/* سه باکس زیر پروفایل */}
            <div className="flex w-full justify-center gap-3 mt-2">
                {/* پرونده موفق */}
                <div className="px-4 py-2 rounded-[15px] border border-gray-200 bg-white flex items-center gap-1 text-xs font-bold shadow-sm whitespace-nowrap">
                    <span className="text-blue-600 text-base">✔</span>
                    <span>{lawyer.successfulCases}</span>
                    <span className="text-gray-500 font-normal">پرونده موفق</span>
                </div>
                {/* امتیاز */}
                <div className="px-4 py-2 rounded-[15px] border border-gray-200 bg-white flex items-center gap-1 text-xs font-bold shadow-sm whitespace-nowrap">
                    <span className="text-yellow-400 text-base">★</span>
                    <span>{lawyer.rating}</span>
                    <span className="text-gray-500 font-normal">در {lawyer.reviewsCount} نظر</span>
                </div>
                {/* وضعیت وکیل */}
                <div
                    className={`px-4 py-2 rounded-[15px] border text-xs font-bold flex items-center justify-center whitespace-nowrap
            ${lawyer.isBusy
                            ? "border-orange-400 text-orange-500 bg-orange-50"
                            : "border-green-500 text-green-600 bg-green-50"
                        }`}
                >
                    {lawyer.isBusy ? "وکیل مشغول است" : "وکیل در دسترس است"}
                </div>
            </div>
        </div>
    );
} 