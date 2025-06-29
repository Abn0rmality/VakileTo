import React, { useState } from "react";

export default function UserProfilePage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    nationalCode: "",
    birthYear: "",
    gender: "",
    city: "",
    mobile: "",
    email: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div
      className="bg-white min-h-screen p-2 md:p-4 rounded-lg border border-black m-2 md:m-4"
      dir="rtl"
    >
      <div className="flex flex-col gap-0">
        <div className="w-full rounded-lg" dir="rtl">
          <div className="flex items-center justify-between w-full bg-[#2261E9] rounded-xl px-3 py-2">
            <span className="text-white text-2xl font-bold">وکیل تو</span>
            <div className="flex gap-5 items-center text-white font-bold text-lg">
              <a className="hover:underline" href="#">
                لیست وکلا
              </a>
              <a className="hover:underline" href="#">
                مشاوره آنلاین
              </a>
              <a className="hover:underline" href="#">
                دفاتر وکالت
              </a>
              <a className="hover:underline" href="#">
                مجله وکالت
              </a>
            </div>
            <div className="flex gap-2">
              <button className="bg-white text-[#2261E9] rounded-lg px-6 py-2 text-sm font-medium border border-white transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                ثبت نام کاربر
              </button>
              <button className="bg-[#2261E9] text-white rounded-lg px-6 py-2 text-sm font-medium border border-white transition hover:bg-[#1948a3] active:scale-95 duration-100">
                ورود کاربر
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8" dir="rtl">
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col gap-1">
              <button className="flex items-center gap-3 px-2 py-3 font-semibold text-[#222] rounded-lg bg-gray-50 transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#2563EB]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M2 21c0-4.418 4.03-8 9-8s9 3.582 9 8" />
                </svg>
                <span>اطلاعات کاربری</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#222] font-semibold rounded-lg transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#36b37e]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 14l2-2l4 4" />
                  <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                  <rect width="16" height="10" x="4" y="11" rx="2" />
                </svg>
                <span>تسویه حساب با وکیل</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#222] font-semibold rounded-lg transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#ffbe2f]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <rect width="18" height="10" x="3" y="7" rx="2" />
                  <path d="M8 3h8" />
                  <path d="M12 3v4" />
                </svg>
                <span>تراکنش ها</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#222] font-semibold rounded-lg transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#2563EB]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <rect width="18" height="10" x="3" y="7" rx="2" />
                  <path d="M8 3h8" />
                  <path d="M12 3v4" />
                  <path d="M6 17v-2" />
                  <path d="M18 17v-2" />
                </svg>
                <span>پرونده های من</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#222] font-semibold rounded-lg transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#2563EB]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <rect x="3" y="7" width="18" height="10" rx="2" />
                  <path d="M8 3v4h8V3" />
                  <circle cx="8" cy="15" r="1" />
                  <circle cx="16" cy="15" r="1" />
                </svg>
                <span>پیام های من</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#2563EB] font-semibold rounded-lg transition hover:bg-[#f2f6fd] active:scale-95 duration-100">
                <svg
                  className="w-5 h-5 text-[#2563EB]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>نظرات من</span>
              </button>
              <button className="flex items-center gap-3 px-2 py-3 text-[#E14646] font-semibold rounded-lg transition hover:bg-[#ffeaea] active:scale-95 duration-100 mt-2">
                <svg
                  className="w-5 h-5 text-[#E14646]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7"
                  />
                </svg>
                <span>خروج</span>
              </button>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 p-8 flex flex-col shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="نام خانوادگی خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="نام خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <select
                    name="birthYear"
                    value={form.birthYear}
                    onChange={handleChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">سال تولد خود را انتخاب کنید...</option>
                    {Array.from({ length: 80 }, (_, i) => (
                      <option key={i} value={1403 - i}>
                        {1403 - i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <input
                    type="text"
                    name="nationalCode"
                    value={form.nationalCode}
                    onChange={handleChange}
                    placeholder="کدملی خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="مثال 0912..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">جنسیت خود را انتخاب کنید...</option>
                    <option value="مرد">آقا</option>
                    <option value="زن">خانم</option>
                  </select>
                </div>
                <div>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="ایمیل خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <select
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">شهر خود را انتخاب کنید...</option>
                    <option value="تهران">تهران</option>
                    <option value="گرگان">گرگان</option>
                    <option value="مشهد">مشهد</option>
                    <option value="شیراز">شیراز</option>
                  </select>
                </div>
              </div>
              <button className="mt-8 bg-[#2563EB] text-white rounded-lg w-full py-3 text-lg font-semibold transition hover:bg-[#1948a3] active:scale-95 duration-100">
                ذخیره اطلاعات
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
