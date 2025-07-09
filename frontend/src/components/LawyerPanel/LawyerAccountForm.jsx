import React, { useState } from "react";

const years = Array.from({ length: 30 }, (_, i) => 1386 - i); // سال‌های شمسی نمونه
const genders = ["مرد", "زن", "سایر"];
const provinces = [
  { name: "تهران", cities: ["تهران", "شهریار", "اسلامشهر"] },
  { name: "اصفهان", cities: ["اصفهان", "کاشان", "خمینی‌شهر"] },
  { name: "فارس", cities: ["شیراز", "مرودشت", "کازرون"] },
];

const initialState = {
  firstName: "",
  lastName: "",
  nationalCode: "",
  birthYear: "",
  gender: "",
  mobile: "",
  email: "",
  province: "",
  city: "",
  about: "",
};

export default function LawyerAccountForm({ initialValues = initialState, onSubmit }) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [showProvinceMenu, setShowProvinceMenu] = useState(false);
  const [openProvince, setOpenProvince] = useState(null);

  // regex ها
  const regex = {
    mobile: /^09\d{9}$/,
    email: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
    nationalCode: /^\d{10}$/,
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName) errs.firstName = "نام الزامی است";
    if (!form.lastName) errs.lastName = "نام خانوادگی الزامی است";
    if (!form.nationalCode || !regex.nationalCode.test(form.nationalCode)) errs.nationalCode = "کدملی معتبر وارد کنید";
    if (!form.birthYear) errs.birthYear = "سال تولد الزامی است";
    if (!form.gender) errs.gender = "جنسیت الزامی است";
    if (!form.mobile || !regex.mobile.test(form.mobile)) errs.mobile = "شماره موبایل معتبر وارد کنید";
    if (!form.email || !regex.email.test(form.email)) errs.email = "ایمیل معتبر وارد کنید";
    if (!form.province) errs.province = "استان را انتخاب کنید";
    if (!form.city) errs.city = "شهر را انتخاب کنید";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProvinceCitySelect = (province, city) => {
    setForm((prev) => ({ ...prev, province, city }));
    setShowProvinceMenu(false);
    setOpenProvince(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0 && onSubmit) {
      onSubmit(form);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block mb-1 font-semibold">نام</label>
        <input name="firstName" value={form.firstName} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="نام خود را وارد کنید..." />
        {errors.firstName && <div className="text-red-500 text-sm mt-1">{errors.firstName}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">نام خانوادگی</label>
        <input name="lastName" value={form.lastName} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="نام خانوادگی خود را وارد کنید..." />
        {errors.lastName && <div className="text-red-500 text-sm mt-1">{errors.lastName}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">کدملی</label>
        <input name="nationalCode" value={form.nationalCode} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="کدملی خود را وارد کنید..." />
        {errors.nationalCode && <div className="text-red-500 text-sm mt-1">{errors.nationalCode}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">سال تولد</label>
        <select name="birthYear" value={form.birthYear} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2">
          <option value="">سال تولد خود را انتخاب کنید...</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        {errors.birthYear && <div className="text-red-500 text-sm mt-1">{errors.birthYear}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">جنسیت</label>
        <select name="gender" value={form.gender} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2">
          <option value="">جنسیت خود را انتخاب کنید...</option>
          {genders.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        {errors.gender && <div className="text-red-500 text-sm mt-1">{errors.gender}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">شماره موبایل</label>
        <input name="mobile" value={form.mobile} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="مثال: 0912..." />
        {errors.mobile && <div className="text-red-500 text-sm mt-1">{errors.mobile}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">ایمیل</label>
        <input name="email" value={form.email} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="ایمیل خود را وارد کنید..." />
        {errors.email && <div className="text-red-500 text-sm mt-1">{errors.email}</div>}
      </div>
      <div>
        <label className="block mb-1 font-semibold">استان و شهر</label>
        <div className="relative">
          <button
            type="button"
            className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2 text-right bg-white"
            onClick={() => setShowProvinceMenu((prev) => !prev)}
          >
            {form.province && form.city ? `${form.province} - ${form.city}` : "استان و شهر خود را انتخاب کنید..."}
          </button>
          {showProvinceMenu && (
            <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
              {provinces.map((province) => (
                <div key={province.name}>
                  <div
                    className="px-4 py-2 font-bold hover:bg-gray-100 cursor-pointer"
                    onClick={() => setOpenProvince(province.name === openProvince ? null : province.name)}
                  >
                    {province.name}
                  </div>
                  {openProvince === province.name && (
                    <div className="pl-6">
                      {province.cities.map((city) => (
                        <div
                          key={city}
                          className="px-4 py-1 hover:bg-blue-50 cursor-pointer text-sm"
                          onClick={() => handleProvinceCitySelect(province.name, city)}
                        >
                          {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {(errors.province || errors.city) && <div className="text-red-500 text-sm mt-1">{errors.province || errors.city}</div>}
      </div>
      <div className="md:col-span-2">
        <label className="block mb-1 font-semibold">درباره من</label>
        <textarea name="about" value={form.about} onChange={handleChange} className="w-full border border-[#C4C4C4] focus:border-[#797979] rounded p-2" placeholder="درباره خودتان بنویسید" rows={4} />
      </div>
      <div className="md:col-span-2 flex justify-center mt-4">
        <button type="submit" className="w-full bg-blue-600 text-white px-8 py-4 rounded-lg shadow hover:bg-blue-700 transition font-bold text-lg mx-4 md:mx-12">ذخیره اطلاعات</button>
      </div>
    </form>
  );
} 