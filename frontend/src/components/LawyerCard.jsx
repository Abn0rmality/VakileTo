import React from "react";

const LawyerCard = React.memo(function LawyerCard({ lawyer, onContact, onProfile }) {
    return (
        <div className="border rounded-xl p-4 flex flex-col gap-4 shadow-sm" style={{ borderColor: "#BCBCBC" }}>
            {/* ردیف بالایی: مشاهده پروفایل وکیل سمت راست */}
            <div className="flex justify-between items-start">
                {/* مشاهده پروفایل وکیل سمت راست */}
                <button
                    className="flex items-center text-[#B9B9B9] text-sm hover:underline"
                    onClick={onProfile}
                >
                    <span>مشاهده پروفایل وکیل</span>
                    <span className="mr-1">&larr;</span>
                </button>
            </div>
            {/* پروفایل: نام، تخصص و عکس */}
            <div className="flex items-center gap-3 justify-end">
                <div className="flex flex-col items-end">
                    <span className="font-bold">{lawyer.fullName}</span>
                    <span className="text-gray-600 text-sm">{lawyer.specialty}</span>
                </div>
                <img
                    src={lawyer.avatar || "/default-avatar.png"}
                    alt={lawyer.fullName}
                    className="w-16 h-16 rounded-full object-cover border"
                />
            </div>
            {/* امتیاز و تعداد پروژه موفق زیر پروفایل و راست‌چین */}
            <div className="flex flex-col items-end gap-2 mt-2">
                <div className="flex items-center gap-1">
                    <span className="text-yellow-500 text-lg">★</span>
                    <span className="font-bold">{lawyer.rating}</span>
                    <span className="text-xs text-gray-500">(در {lawyer.reviewsCount} نظر)</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="text-blue-600 text-lg">✔</span>
                    <span className="font-bold">{lawyer.successfulCases}</span>
                    <span className="text-xs text-gray-500">پرونده موفق در سایت وکیل تو</span>
                </div>
            </div>
            {/* Contact Button سمت چپ */}
            <div className="flex justify-start">
                <button
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    onClick={onContact}
                >
                    ارتباط با وکیل
                </button>
            </div>
        </div>
    );
});

export default LawyerCard;
