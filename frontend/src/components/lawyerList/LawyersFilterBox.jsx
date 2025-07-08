import React, { useState, forwardRef, useImperativeHandle } from "react";

const LawyersFilterBox = forwardRef(({ specialties = [], provinces = [], onApplyFilters }, ref) => {
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedProvinceCity, setSelectedProvinceCity] = useState({ province: "", city: "" });
  const [selectedGender, setSelectedGender] = useState([]);
  const [showProvinceMenu, setShowProvinceMenu] = useState(false);
  const [openProvince, setOpenProvince] = useState(null);

  // استفاده از داده‌های پیش‌فرض اگر props خالی باشد
  const displaySpecialties = specialties.length > 0 ? specialties : [
    "حقوق خانواده",
    "حقوق تجارت",
    "حقوق کیفری",
    "حقوق مدنی",
    "حقوق کار",
    "مالیات",
  ];

  const displayProvinces = provinces.length > 0 ? provinces : [
    { id: 1, name: "تهران", cities: ["تهران", "شهریار", "ورامین"] },
    { id: 2, name: "اصفهان", cities: ["اصفهان", "کاشان", "نجف‌آباد"] },
    { id: 3, name: "خراسان رضوی", cities: ["مشهد", "نیشابور", "سبزوار"] },
  ];

  const handleApplyFilters = () => {
    const filters = {
      specialty: selectedSpecialty,
      province: selectedProvinceCity.province,
      city: selectedProvinceCity.city,
      gender: selectedGender,
    };

    if (onApplyFilters) {
      onApplyFilters(filters);
    }
  };

  const handleClearFilters = () => {
    setSelectedSpecialty("");
    setSelectedProvinceCity({ province: "", city: "" });
    setSelectedGender([]);
  };

  // expose clearFilters method to parent component
  useImperativeHandle(ref, () => ({
    clearFilters: handleClearFilters
  }));

  return (
    <div className="space-y-4">
      {/* تخصص */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          تخصص
        </label>
        <select
          value={selectedSpecialty}
          onChange={(e) => setSelectedSpecialty(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">همه تخصص‌ها</option>
          {displaySpecialties.map((specialty) => (
            <option key={specialty} value={specialty}>
              {specialty}
            </option>
          ))}
        </select>
      </div>

      {/* استان و شهر در یک منوی کشویی */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          استان و شهر
        </label>
        <div className="relative">
          <button
            type="button"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-right"
            onClick={() => setShowProvinceMenu((prev) => !prev)}
          >
            {selectedProvinceCity.province && selectedProvinceCity.city
              ? `${selectedProvinceCity.province} - ${selectedProvinceCity.city}`
              : "انتخاب استان و شهر"}
          </button>
          {showProvinceMenu && (
            <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
              {displayProvinces.map((province) => (
                <div key={province.id}>
                  <div className="px-4 py-2 font-bold hover:bg-gray-100 cursor-pointer" onClick={() => setOpenProvince(province.id)}>
                    {province.name}
                  </div>
                  {openProvince === province.id && (
                    <div className="pl-6">
                      {province.cities.map((city) => (
                        <div
                          key={city}
                          className="px-4 py-1 hover:bg-blue-50 cursor-pointer text-sm"
                          onClick={() => {
                            setSelectedProvinceCity({ province: province.name, city });
                            setShowProvinceMenu(false);
                            setOpenProvince(null);
                          }}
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
      </div>

      {/* جنسیت (چک‌باکس افقی) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          جنسیت
        </label>
        <div className="flex flex-row gap-6">
          <label className="flex items-center gap-1">
            <input
              type="checkbox"
              value="male"
              checked={Array.isArray(selectedGender) ? selectedGender.includes("male") : selectedGender === "male"}
              onChange={e => {
                let newGender = Array.isArray(selectedGender) ? [...selectedGender] : [];
                if (e.target.checked) {
                  if (!newGender.includes("male")) newGender.push("male");
                } else {
                  newGender = newGender.filter(g => g !== "male");
                }
                setSelectedGender(newGender);
              }}
              className="mr-1"
            />
            <span className="text-sm">آقا</span>
          </label>
          <label className="flex items-center gap-1">
            <input
              type="checkbox"
              value="female"
              checked={Array.isArray(selectedGender) ? selectedGender.includes("female") : selectedGender === "female"}
              onChange={e => {
                let newGender = Array.isArray(selectedGender) ? [...selectedGender] : [];
                if (e.target.checked) {
                  if (!newGender.includes("female")) newGender.push("female");
                } else {
                  newGender = newGender.filter(g => g !== "female");
                }
                setSelectedGender(newGender);
              }}
              className="mr-1"
            />
            <span className="text-sm">خانم</span>
          </label>
        </div>
      </div>

      {/* دکمه‌ها */}
      <div className="pt-4">
        <button
          onClick={handleApplyFilters}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
        >
          اعمال فیلترها
        </button>
      </div>
    </div>
  );
});

export default LawyersFilterBox; 