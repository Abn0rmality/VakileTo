import React, { useState } from "react";

const EXPERTISE_OPTIONS = [
  "کیفری",
  "حقوقی",
  "خانواده",
  "املاک",
  "قراردادها",
  "مالیاتی",
  "کار و کارگر",
  "ملکی",
  "ثبت شرکت",
];

export default function LawyerPanel() {
  const [expertises, setExpertises] = useState([]);
  const [expertiseDropdown, setExpertiseDropdown] = useState(false);

  const handleAddExpertise = (ex) => {
    if (!expertises.includes(ex)) {
      setExpertises([...expertises, ex]);
    }
    setExpertiseDropdown(false);
  };

  const handleRemoveExpertise = (ex) => {
    setExpertises(expertises.filter((item) => item !== ex));
  };

  return (
    <div className="bg-white min-h-screen p-2 md:p-4 rounded-lg md:m-4" dir="rtl">
      <div className="flex flex-col gap-0">
        <div className="w-full rounded-lg">
          <div className="flex items-center justify-between w-full bg-blue-500 rounded-xl px-3 py-2">
            <span className="text-white text-2xl font-bold">وکیل تو</span>
            <div className="flex gap-5 items-center text-white font-bold text-lg">
              <a className="hover:underline" href="#">لیست وکلا</a>
              <a className="hover:underline" href="#">مشاوره آنلاین</a>
              <a className="hover:underline" href="#">دفاتر وکالت</a>
              <a className="hover:underline" href="#">مجله وکالت</a>
            </div>
            <div className="flex gap-2">
              <button className="bg-white text-blue-500 rounded-lg px-6 py-2 text-sm font-medium border border-white transition hover:bg-white active:scale-95 duration-100">ثبت نام کاربر</button>
              <button className="bg-blue-500 text-white rounded-lg px-6 py-2 text-sm font-medium border border-white transition hover:bg-blue-600 active:scale-95 duration-100">ورود کاربر</button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8" dir="rtl">
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 shadow flex flex-col items-center px-4 pt-7 pb-2">
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                <svg className="w-14 h-14 text-gray-300" fill="none" stroke="currentColor" strokeWidth="1.3" viewBox="0 0 24 24">
                  <circle cx="12" cy="9" r="5" strokeWidth="2"/>
                  <path strokeWidth="2" d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6"/>
                </svg>
              </div>
              <div className="w-full h-px bg-gray-200 my-4"></div>
              <div className="text-center mb-2 w-full">
                <div className="font-medium text-base text-gray-500">{"نام و نام خانوادگی"}</div>
              </div>
              <div className="flex flex-col w-full">
                <button className="flex items-center gap-2 w-full px-2 py-3 text-blue-600 font-bold rounded-lg transition">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M2 21c0-4.418 4.03-8 9-8s9 3.582 9 8" />
                  </svg>
                  <span>اطلاعات کاربری</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-gray-700 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9 14l2-2l4 4" />
                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                    <rect width="16" height="10" x="4" y="11" rx="2" />
                  </svg>
                  <span>تسویه حساب</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-gray-700 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect width="18" height="10" x="3" y="7" rx="2" />
                    <path d="M8 3h8" />
                    <path d="M12 3v4" />
                  </svg>
                  <span>تراکنش ها</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-gray-700 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect width="18" height="10" x="3" y="7" rx="2" />
                    <path d="M8 3v4h8V3" />
                  </svg>
                  <span>احراز هویت</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-blue-500 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="7" width="18" height="10" rx="2" />
                    <path d="M8 3v4h8V3" />
                    <circle cx="8" cy="15" r="1" />
                    <circle cx="16" cy="15" r="1" />
                  </svg>
                  <span>پرونده های من</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-blue-500 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="7" width="18" height="10" rx="2" />
                    <path d="M8 3v4h8V3" />
                    <circle cx="8" cy="15" r="1" />
                    <circle cx="16" cy="15" r="1" />
                  </svg>
                  <span>پیام های من</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-blue-500 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M8 15h.01M12 15h.01M16 15h.01"/>
                  </svg>
                  <span>نظرات کاربران</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-gray-700 font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M6 20V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14"/>
                    <circle cx="12" cy="10" r="2"/>
                  </svg>
                  <span>ثبت دفتر وکالت</span>
                </button>
                <div className="border-b border-gray-200 mx-2"></div>
                <button className="flex items-center gap-2 w-full px-2 py-3 text-[#E14646] font-medium rounded-lg transition">
                  <svg className="w-5 h-5 text-[#E14646]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                  </svg>
                  <span>خروج</span>
                </button>
              </div>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 p-8 flex flex-col shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">نام خانوادگی</label>
                  <input
                    type="text"
                    placeholder="نام خانوادگی خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">نام</label>
                  <input
                    type="text"
                    placeholder="نام خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">سال تولد</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">سال تولد خود را انتخاب کنید...</option>
                    {Array.from({ length: 80 }, (_, i) => (
                      <option key={i} value={1403 - i}>{1403 - i}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">کدملی</label>
                  <input
                    type="text"
                    placeholder="کدملی خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">شماره موبایل</label>
                  <input
                    type="text"
                    placeholder="مثال 0912..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">جنسیت</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">جنسیت خود را انتخاب کنید...</option>
                    <option value="مرد">آقا</option>
                    <option value="زن">خانم</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">ایمیل</label>
                  <input
                    type="email"
                    placeholder="ایمیل خود را وارد کنید..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">شهر</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 focus:outline-none"
                  >
                    <option value="">شهر خود را انتخاب کنید...</option>
                    <option value="تهران">تهران</option>
                    <option value="گرگان">گرگان</option>
                    <option value="مشهد">مشهد</option>
                    <option value="شیراز">شیراز</option>
                  </select>
                </div>
                {/* Expertise Field */}
                <div className="col-span-2">
                  <label className="block mb-1 font-semibold text-gray-700">تخصص</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setExpertiseDropdown((p) => !p)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-sm text-gray-700 flex items-center justify-between focus:outline-none"
                    >
                      <span>برای انتخاب تخصص کلیک کنید...</span>
                      <svg className="w-4 h-4 text-gray-400 ml-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {expertiseDropdown && (
                      <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {EXPERTISE_OPTIONS.filter(ex => !expertises.includes(ex)).map((ex, i) => (
                          <div
                            key={ex}
                            onClick={() => handleAddExpertise(ex)}
                            className="cursor-pointer px-4 py-2 hover:bg-blue-50 text-gray-700 text-sm"
                          >
                            {ex}
                          </div>
                        ))}
                        {EXPERTISE_OPTIONS.filter(ex => !expertises.includes(ex)).length === 0 && (
                          <div className="px-4 py-2 text-gray-400 text-sm text-center">همه تخصص‌ها انتخاب شده‌اند</div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {expertises.map(ex => (
                      <div
                        key={ex}
                        className="flex items-center bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-medium border border-blue-200"
                      >
                        <span>{ex}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveExpertise(ex)}
                          className="ml-1 text-blue-400 hover:text-red-400"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="6" y1="6" x2="14" y2="14" />
                            <line x1="14" y1="6" x2="6" y2="14" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <button className="mt-8 bg-[#2563EB] text-white rounded-lg w-full py-3 text-lg font-semibold transition hover:bg-blue-600 active:scale-95 duration-100">
                ذخیره اطلاعات
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
