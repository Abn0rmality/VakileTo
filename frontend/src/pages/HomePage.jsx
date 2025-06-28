import React from "react";
import Slider from "react-slick";

const menuItems = [
  { label: "لیست وکلا", link: "#" },
  { label: "دفاتر وکالت", link: "#" },
  { label: "مجله وکالت", link: "#" },
  { label: "ارتباط با ما", link: "#" },
];

const shortcutCards = [
  { title: "مجله وکالت" },
  { title: "دفاتر وکالت" },
  { title: "مشاوره آنلاین" },
  { title: "لیست از بهترین وکلا" },
];

const branchCards = [
  { title: "وکالت کیفری" },
  { title: "وکالت کیفری" },
  { title: "وکالت کیفری" },
  { title: "وکالت کیفری" },
  { title: "وکالت کیفری" },
];

const offices = [
  { city: "تهران", count: 1500 },
  { city: "اصفهان", count: 1200 },
  { city: "مشهد", count: 950 },
];

const HomePage = () => {
  // تنظیمات اسلایدر شاخه‌ها
  const branchSliderSettings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 2,
    arrows: true,
    rtl: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 3, slidesToScroll: 2 },
      },
      {
        breakpoint: 600,
        settings: { slidesToShow: 2, slidesToScroll: 1 },
      },
    ],
  };

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      {/* هدر */}
      <header className="bg-[#2563eb] text-white shadow-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between py-2 px-2">
          <div className="flex items-center gap-2">
            <button className="bg-white text-blue-700 rounded-md px-4 py-1 text-sm ml-2 hover:bg-gray-50 transition">
              ورود کاربر
            </button>
            <button className="bg-white text-blue-700 rounded-md px-4 py-1 text-sm hover:bg-gray-50 transition">
              ثبت نام کاربر
            </button>
          </div>
          <nav className="flex gap-7 font-medium">
            {menuItems.map((item) => (
              <a key={item.label} href={item.link} className="hover:underline">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="border rounded-lg px-5 py-1 text-lg font-bold bg-[#2563eb] text-white border-white">
            وکیل تو
          </div>
        </div>
      </header>

      {/* بخش جستجو */}
      <div className="max-w-6xl mx-auto mt-6">
        <div className="rounded-2xl overflow-hidden relative h-56 bg-gray-900">
          <img
            src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80"
            alt="Law"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="relative z-10 h-full flex flex-col items-center justify-center">
            <h2 className="text-white text-2xl font-bold mb-2 drop-shadow-lg">
              وکیل تو
            </h2>
            <p className="text-white mb-6 text-lg font-semibold drop-shadow-lg">
              انتخاب اینترنتی بهترین وکلا در ایران
            </p>
            <div className="flex items-center bg-white rounded-full px-3 py-2 w-[370px] max-w-full shadow-md">
              <input
                type="text"
                placeholder="شهر، خدمات، وکیل خود را انتخاب کنید..."
                className="flex-1 outline-none border-0 bg-transparent text-gray-800 px-2 text-sm"
              />
              <button className="bg-blue-600 text-white rounded-full px-5 py-2 ml-2 hover:bg-blue-700 transition text-sm">
                انتخاب شهر
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* شورتکات کارت‌ها */}
      <div className="max-w-6xl mx-auto mt-7 flex gap-5 justify-center">
        {shortcutCards.map((item, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center cursor-pointer bg-white rounded-xl shadow-md p-3 w-36 h-32 hover:shadow-xl transition border ${
              idx === 1
                ? "border-blue-500 text-blue-600"
                : "border-transparent"
            }`}
          >
            <div className="w-20 h-14 bg-gray-200 rounded-lg mb-2" />
            <div className="text-sm font-semibold text-center">{item.title}</div>
          </div>
        ))}
      </div>

      {/* اسلایدر شاخه‌ها */}
      <div className="max-w-6xl mx-auto mt-12">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold text-lg">پربازدید ترین شاخه ها</span>
          <a href="#" className="text-blue-600 hover:underline text-sm font-semibold">
            مشاهده کامل
          </a>
        </div>
        <Slider {...branchSliderSettings}>
          {branchCards.map((item, idx) => (
            <div key={idx} className="px-2">
              <div className="flex flex-col items-center bg-white rounded-xl shadow-md py-6 px-4 h-40">
                <div className="w-16 h-16 rounded-full bg-gray-200 mb-3" />
                <div className="font-semibold text-base">{item.title}</div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      {/* اسلایدر شهرها */}
      <div className="max-w-6xl mx-auto mt-12">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold text-lg">دفاتر وکالت شهر شما</span>
          <a href="#" className="text-blue-600 hover:underline text-sm font-semibold">
            مشاهده کامل
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offices.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-md p-6 flex flex-col justify-between h-36"
            >
              <div>
                <div className="font-semibold mb-2">
                  لیست دفاتر وکالت {item.city}
                </div>
                <div className="text-gray-500 text-xs">
                  +{item.count} دفتر
                </div>
              </div>
              <div className="flex items-center justify-between mt-4">
                <a
                  href="#"
                  className="text-blue-600 hover:underline text-sm font-bold flex items-center gap-1"
                >
                  مشاهده همه
                  <span className="ml-1">&larr;</span>
                </a>
                {idx === 0 && (
                  <span className="bg-orange-500 text-white text-xs rounded px-2 py-0.5 font-bold">
                    NEMO
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* نقطه اسلایدرهای موبایلی و سایر بخش‌ها (در صورت نیاز) */}

      <footer className="py-6 text-center text-xs text-gray-400 mt-12">
        &copy; {new Date().getFullYear()} وکیل تو | تمامی حقوق محفوظ است.
      </footer>
    </div>
  );
};

export default HomePage;
