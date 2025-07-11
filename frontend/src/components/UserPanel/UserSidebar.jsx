import React from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../UserContext";

const sidebarItems = [
  { label: "اطلاعات کاربری", path: "/panel/user/profile", icon: "👤" },
  { label: "تسویه حساب با وکیل", path: "/panel/user/settlement", icon: "💳" },
  { label: "تراکنش ها", path: "/panel/user/transactions", icon: "💰" },
  { label: "پرونده های من", path: "/panel/user/cases", icon: "📁" },
  { label: "پیام های من", path: "/panel/user/messages", icon: "💬" },
  { label: "نظرات من", path: "/panel/user/comments", icon: "🗨️" },
];

export default function UserSidebar() {
  const user = useUser();
  const navigate = useNavigate();

  return (
    <div className="w-64 bg-white rounded-xl shadow p-4 flex flex-col items-center mt-8">
      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2">
        {/* آواتار دیفالت */}
        <span className="text-4xl text-gray-400">👤</span>
      </div>
      <div className="text-gray-500 mb-4">
        {user.userFullName || "---"}
      </div>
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