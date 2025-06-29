import React, { useState } from "react";

export default function LawyerListPage() {

  const [lawyers, setLawyers] = useState([
    {
      name: "امیرعلی اعتباری",
      title: "وکیل کیفری",
      rate: 4.8,
      rateCount: 80,
      successCases: 78,
      address: "گرگان، خیابان شالیکوبی عدالت 8 پاساژ قاوسیه طبقه سوم",
      avatar: null,
    },
    {
      name: "سارا محمدی",
      title: "وکیل حقوقی",
      rate: 4.6,
      rateCount: 65,
      successCases: 55,
      address: "تهران، خیابان ولیعصر، ساختمان پارسیان، طبقه اول",
      avatar: null,
    },
    {
      name: "مهدی قاسمی",
      title: "وکیل خانواده",
      rate: 4.9,
      rateCount: 102,
      successCases: 89,
      address: "مشهد، بلوار سجاد، ساختمان ققنوس، طبقه دوم",
      avatar: null,
    },
  ]);
  const [selectedGender, setSelectedGender] = useState("all");
  const [selectedExpertise, setSelectedExpertise] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  return (
    <div className="bg-white min-h-screen p-2 md:p-4 rounded-lg border border-black m-2 md:m-4 ">
      <div className="flex flex-col">
        <div className="flex items-center justify-between bg-blue-500 p-3 rounded-lg m-2 text-white">
          <div className="flex gap-2">
            <button className=" text-white rounded-lg px-6 py-2 text-sm font-medium border border-white hover:bg-blue-600 transition active:scale-95">
              ثبت نام کاربر
            </button>
            <button className="text-white rounded-lg px-6 py-2 text-sm font-medium border border-white hover:bg-blue-600 transition active:scale-95">
              ورود کاربر
            </button>
          </div>
          <div className="flex gap-4 items-center  font-bold text-lg">
            <a className="hover:underline" href="#">
              مشاوره آنلاین
            </a>
            <a className="hover:underline" href="#">
              دفاتر وکالت
            </a>
            <a className="hover:underline" href="#">
              مجله وکالت
            </a>
            <a className="hover:underline" href="#">
              لیست وکلا
            </a>
          </div>
          <span className="text-2xl font-bold">وکیل تو</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="md:col-span-2 flex flex-col gap-4">
            <div className="w-full bg-white rounded-xl border border-gray-200 p-4 flex flex-row items-center gap-8" dir="rtl">
              <span className="font-semibold text-base" >
                مرتب سازی بر اساس:
              </span>
              <button className=" font-semibold text-base px-2 hover:scale-110 cursor-pointer">
                پیشن فرض
              </button>
              <button className=" font-semibold text-base px-2 hover:scale-110 cursor-pointer">
                بیشترین پرونده موفق
              </button>
              <button className=" font-semibold text-base px-2 hover:scale-110 cursor-pointer">
                جدیدترین وکیل
              </button>
            </div>
            {lawyers.map((lawyer, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-[#2563EB] p-5 flex flex-col gap-3 relative" dir="rtl"
              >
                <div className="flex flex-row items-center gap-5">
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {lawyer.avatar ? (
                      <img
                        src={lawyer.avatar}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-300"></div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-lg">{lawyer.name}</span>
                    <span className="text-sm text-gray-600">
                      {lawyer.title}
                    </span>
                    <div className="flex items-center gap-1 text-sm mt-1">
                      <span className="text-gray-800">
                        {lawyer.rate}{" "}
                        <span className="text-xs text-gray-500">
                          (در {lawyer.rateCount} نظر)
                        </span>
                      </span>
                      <svg
                        className="w-5 h-5 text-yellow-400 inline-block"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 15.27L16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" />
                      </svg>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-[#2563EB] mt-1">
                      <svg
                        className="w-4 h-4 text-[#2563EB]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <circle
                          cx="10"
                          cy="10"
                          r="9"
                          stroke="#2563EB"
                          strokeWidth="2"
                          fill="white"
                        />
                        <path
                          d="M7 10.5l2 2 4-4"
                          stroke="#2563EB"
                          strokeWidth="2"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>
                        {lawyer.successCases} پرونده موفق در سایت وکیل تو
                      </span>
                    </div>
                    <input
                      type="text"
                      disabled
                      value={lawyer.address}
                      className="w-full mt-2 bg-gray-100 rounded-lg border border-gray-200 py-2 px-3 text-sm text-gray-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-3">
                  <button className="bg-blue-500 text-white rounded-lg px-8 py-2 font-medium text-sm hover:bg-blue-600 active:scale-95 transition">
                    ارتباط با وکیل وکیل
                  </button>
                  <button className="bg-white text-blue-500 border border-blue-500 rounded-lg px-8 py-2 font-medium text-sm hover:bg-blue-600 hover:text-white active:scale-95 transition">
                    استخدام وکیل
                  </button>
                </div>
                <button className="absolute left-5 top-5 text-gray-400 hover:scale-110 cursor-pointer transition">
                  مشاهده پروفایل وکیل {">"}
                </button>
              </div>
            ))}
          </div>
          <div className="md:col-span-1 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-6" dir="rtl">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">فیلتر ها</span>
              <button className="text-red-500 border border-red-500 rounded-lg px-5 py-1.5 text-sm font-medium hover:bg-red-500 hover:text-white active:scale-95 transition">
                حذف همه فیلتر ها
              </button>
            </div>
            <div className="mt-6 flex flex-col gap-5">
              <div>
                <label className="block mb-2 text-base font-medium">
                  تخصص وکیل
                </label>
                <select
                  className="w-full rounded-lg border border-gray-200 py-2 px-3 text-gray-600 focus:outline-none text-sm bg-gray-50"
                  value={selectedExpertise}
                  onChange={(e) => setSelectedExpertise(e.target.value)}
                >
                  <option value="">تخصص مورد نظر را انتخاب کنید</option>
                  <option value="family">خانواده</option>
                  <option value="criminal">کیفری</option>
                  <option value="rights">حقوقی</option>
                </select>
              </div>
              <div>
                <label className="block mb-2 text-base font-medium">
                  شهر وکیل
                </label>
                <select
                  className="w-full rounded-lg border border-gray-200 py-2 px-3 text-gray-600 focus:outline-none text-sm bg-gray-50"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  <option value="">شهر مورد نظر را انتخاب کنید</option>
                  <option value="gorgan">گرگان</option>
                  <option value="tehran">تهران</option>
                  <option value="mashhad">مشهد</option>
                </select>
              </div>
              <div>
                <span className="block mb-2 text-base font-medium">
                  جنسیت وکیل
                </span>
                <div className="flex gap-6 mt-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="gender"
                      value="all"
                      checked={selectedGender === "all"}
                      onChange={() => setSelectedGender("all")}
                      className="accent-[#2563EB]"
                    />
                    خانم و آقا
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={selectedGender === "female"}
                      onChange={() => setSelectedGender("female")}
                      className="accent-[#2563EB]"
                    />
                    خانوم
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={selectedGender === "male"}
                      onChange={() => setSelectedGender("male")}
                      className="accent-[#2563EB]"
                    />
                    آقا
                  </label>
                </div>
              </div>
            </div>
            <button className="bg-blue-500 text-white rounded-lg w-full mt-6 py-3 text-lg font-semibold hover:bg-blue-600 active:scale-95 transition">
              ثبت تغییرات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
