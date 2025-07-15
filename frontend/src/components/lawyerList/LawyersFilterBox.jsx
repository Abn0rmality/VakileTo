import React, { useState, forwardRef, useImperativeHandle, useEffect, useRef } from "react";

const LawyersFilterBox = React.memo(
  forwardRef(({ specialties = [], provinces = [], onApplyFilters }, ref) => {
    const [selectedSpecialty, setSelectedSpecialty] = useState("");
    const [selectedProvinceCity, setSelectedProvinceCity] = useState({ province: "", city: "" });
    const [selectedGender, setSelectedGender] = useState([]);
    const [showProvinceMenu, setShowProvinceMenu] = useState(false);
    const [openProvince, setOpenProvince] = useState(null);

    const menuRef = useRef();

    // بستن منو استان‌ها هنگام کلیک بیرون
    useEffect(() => {
      const handleClickOutside = (e) => {
        if (menuRef.current && !menuRef.current.contains(e.target)) {
          setShowProvinceMenu(false);
          setOpenProvince(null);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // استانداردسازی specialties
    const displaySpecialties = Array.isArray(specialties)
      ? specialties
          .filter((s) => s && (typeof s.id === "string" || typeof s.id === "number"))
          .map((s) => ({
            id: s.id,
            name: typeof s.name === "string" ? s.name : s.name?.name || "بدون عنوان",
          }))
      : [];

    // استانداردسازی provinces
    const displayProvinces = Array.isArray(provinces)
      ? provinces.filter((p) => p && p.id && Array.isArray(p.counties))
      : [];

    // Expose clearFilters to parent
    useImperativeHandle(ref, () => ({
      clearFilters: () => {
        setSelectedSpecialty("");
        setSelectedProvinceCity({ province: "", city: "" });
        setSelectedGender([]);
      },
    }));

    const handleApplyFilters = () => {
      const filters = {
        specialty: selectedSpecialty,
        province: selectedProvinceCity.province,
        city: selectedProvinceCity.city,
        gender: selectedGender,
      };
      onApplyFilters?.(filters);
    };

    return (
      <div className="space-y-4" ref={menuRef}>
        {/* تخصص */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">تخصص</label>
          <select
            data-testid="select-specialty"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه تخصص‌ها</option>
            {displaySpecialties.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.name}
              </option>
            ))}
          </select>
        </div>

        {/* استان و شهر */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">استان و شهر</label>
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
                    <div
                      className="px-4 py-2 font-bold hover:bg-gray-100 cursor-pointer"
                      onClick={() =>
                        setOpenProvince((prev) => (prev === province.id ? null : province.id))
                      }
                    >
                      {province.name}
                    </div>
                    {openProvince === province.id && (
                      <div className="pl-6">
                        {province.counties.map((county) => (
                          <div
                            key={county.id}
                            className="px-4 py-1 hover:bg-blue-50 cursor-pointer text-sm"
                            onClick={() => {
                              setSelectedProvinceCity({
                                province: province.name,
                                city: county.name,
                              });
                              setShowProvinceMenu(false);
                              setOpenProvince(null);
                            }}
                          >
                            {county.name}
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

        {/* جنسیت */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">جنسیت</label>
          <div className="flex flex-row gap-6">
            {[
              { label: "آقا", value: "male" },
              { label: "خانم", value: "female" },
            ].map(({ label, value }) => (
              <label key={value} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  value={value}
                  checked={selectedGender.includes(value)}
                  onChange={(e) => {
                    const updated = e.target.checked
                      ? [...selectedGender, value]
                      : selectedGender.filter((g) => g !== value);
                    setSelectedGender(updated);
                  }}
                  className="mr-1"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* دکمه اعمال فیلتر */}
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
  })
);

export default LawyersFilterBox;
