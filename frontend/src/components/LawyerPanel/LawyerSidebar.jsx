import React from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../UserContext";

const sidebarItems = [
  { label: "اطلاعات کاربری", path: "/panel/lawyer/profile", icon: "👤" },
  { label: "تسویه حساب", path: "/panel/lawyer/settlement", icon: "💳" },
  { label: "تکمیل اطلاعات کاربری", path: "/panel/lawyer/complete-profile", icon: "📝" },
  { label: "تراکنش ها", path: "/panel/lawyer/transactions", icon: "💰" },
  { label: "احراز هویت", path: "/panel/lawyer/identity", icon: "🛡️" },
  { label: "پرونده های من", path: "/panel/lawyer/cases", icon: "📁" },
  { label: "پیام های من", path: "/panel/lawyer/messages", icon: "💬" },
  { label: "نظرات کاربران", path: "/panel/lawyer/comments", icon: "🗨️" },
  { label: "ثبت دفتر وکالت", path: "/panel/lawyer/office", icon: "🏢" },
];

export default function LawyerSidebar() {
  const user = useUser();
  const navigate = useNavigate();

  const handleAvatarClick = () => {
    alert("آپلود عکس پروفایل (در آینده پیاده‌سازی شود)");
  };

  return (
    <div className="w-64 bg-white rounded-xl shadow p-4 flex flex-col items-center mt-8">
      <div
        className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer mb-2"
        onClick={handleAvatarClick}
      >
        <span className="text-4xl text-gray-400">👤</span>
      </div>
      <button
        className="text-gray-500 mb-4 font-bold hover:text-blue-600 transition cursor-pointer"
        onClick={() => navigate('/panel/lawyer/profile')}
      >
        {user.userFullName || "---"}
      </button>
      <div className="w-full">
        {sidebarItems.map((item, idx) => (
          <button
            key={idx}
            className="w-full flex items-center justify-between py-2 px-3 hover:bg-gray-100 rounded transition"
            onClick={() => navigate(item.path)}
          >
            <span>{item.label}</span>
            <span>{item.icon}</span>
          </button>
        ))}
        <button
          className="w-full flex items-center justify-between py-2 px-3 text-red-500 hover:bg-red-50 rounded transition mt-2"
          onClick={() => {
            user.logout();
            navigate("/");
          }}
        >
          <span>خروج</span>
          <span>↩️</span>
        </button>
      </div>
    </div>
  );
} 