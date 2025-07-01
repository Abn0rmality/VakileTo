import React from "react";

const footerLinks = [
  {
    title: "خدمات وکیل تو",
    links: [
      { label: "استخدام وکیل", href: "#" },
      { label: "مشاوره تلفنی", href: "#" },
      { label: "دفاتر وکالت", href: "#" },
    ],
  },
  {
    title: "صفحات وکیل تو",
    links: [
      { label: "درباره ما", href: "#" },
      { label: "سوالات متداول", href: "#" },
      { label: "مشاوره تلفنی", href: "#" },
      { label: "قوانین مقررات", href: "#" },
    ],
  },
  {
    title: "درکنار شما",
    links: [
      { label: "همکاری با ما", href: "#" },
    ],
  },
  {
    title: "شبکه های اجتماعی",
    links: [
      { label: "ایمیل", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      className="w-full bg-white pt-8 pb-2 px-4"
      dir="rtl"
      style={{
        borderTop: '1px solid #B2B2B2',
        boxShadow: '0 -2px 16px 0 rgba(0,0,0,0.07)',
        marginTop: 32,
      }}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* عنوان وکیل تو */}
        <div className="flex flex-row items-start justify-start mb-4">
          <span className="text-3xl font-bold text-blue-600 mb-4 ml-4">وکیلِ تو</span>
        </div>
        {/* سرفصل‌ها و لینک‌ها */}
        <div className="flex flex-row justify-between items-start gap-8 text-right w-full">
          {footerLinks.map((section, idx) => {
            if (section.title === "صفحات وکیل تو") {
              const firstCol = section.links.slice(0, 3);
              const secondCol = section.links.slice(3, 6);
              return (
                <div key={idx} className="flex flex-col flex-1 min-w-[180px] mb-4 items-end text-right">
                  <span className="font-bold text-lg mb-2 w-full text-center">{section.title}</span>
                  <div className="flex flex-row-reverse justify-between w-full gap-[2px]">
                    <ul className="space-y-1 flex-1">
                      {firstCol.map((link, i) => (
                        <li key={i}>
                          <a href={link.href} className="text-gray-700 hover:text-blue-600 text-sm transition">
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <ul className="space-y-1 flex-1">
                      {secondCol.map((link, i) => (
                        <li key={i}>
                          <a href={link.href} className="text-gray-700 hover:text-blue-600 text-sm transition">
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            }
            // سایر بخش‌ها مثل قبل
            return (
              <div key={idx} className="flex flex-col flex-1 min-w-[150px] mb-4 items-end text-right">
                <span className="font-bold text-lg mb-2">{section.title}</span>
                <ul className="space-y-1">
                  {section.links.map((link, i) => (
                    <li key={i}>
                      <a href={link.href} className="text-gray-700 hover:text-blue-600 text-sm transition">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        {/* ردیف پایین */}
        <div className="flex flex-row justify-between items-end mt-8 flex-wrap gap-4">
          {/* درباره ما */}
          <div className="flex-1 max-w-xl text-right text-xs text-gray-600 leading-6 order-1">
            <span className="font-bold text-base text-gray-800 mb-2 block">درباره ما</span>
            <p>
              وکیلِ تو بستری آنلاین برای انتخاب و ارتباط با بهترین وکلا و دفاتر وکالت در سراسر ایران است. هدف ما ارائه خدمات حقوقی سریع، مطمئن و تخصصی به کاربران می‌باشد.
            </p>
          </div>
          {/* نمادها */}
          <div className="flex gap-6 order-2">
            <div className="w-20 h-20 bg-gray-200 rounded-md flex items-center justify-center">نماد ۱</div>
            <div className="w-20 h-20 bg-gray-200 rounded-md flex items-center justify-center">نماد ۲</div>
            <div className="w-20 h-20 bg-gray-200 rounded-md flex items-center justify-center">نماد ۳</div>
          </div>
        </div>
        {/* کپی‌رایت */}
        <div className="text-center text-xs text-gray-500 mt-6">
          copyright tset message
        </div>
      </div>
    </footer>
  );
}
