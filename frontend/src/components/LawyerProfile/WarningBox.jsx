import React from "react";

export default function WarningBox() {
    return (
        <div className="w-full mt-6 px-[30px]">
            <div className="border border-gray-300 rounded-lg p-4 text-center">
                <span className="text-danger font-bold text-base">
                    کاربر گرامی لطفا حتما قبل ارتباط و بستن قرارداد با وکیل، قوانین و مقررات سایت برای جلوگیری از کلاهبرداری و قرارداد مناسب را بخوانید
                </span>
            </div>
        </div>
    );
} 