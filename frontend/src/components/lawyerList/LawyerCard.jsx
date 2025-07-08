import React from "react";

const LawyerCard = ({ lawyer }) => {
    const {
        id,
        name,
        specialty,
        experience,
        rating,
        successfulCases,
        image,
        gender,
        city,
        isOnline,
    } = lawyer;

    const handleContact = () => {
        console.log("تماس با وکیل:", name);
        // اینجا لینک به صفحه تماس یا چت
    };

    const handleHire = () => {
        console.log("استخدام وکیل:", name);
        // اینجا لینک به صفحه استخدام
    };

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-100">
            {/* هدر کارت */}
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-start gap-3">
                    {/* عکس وکیل */}
                    <div className="relative">
                        <img
                            src={image || "https://via.placeholder.com/80x80?text=وکیل"}
                            alt={name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                        />
                        {isOnline && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                    </div>

                    {/* اطلاعات اصلی */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg text-gray-800 truncate">{name}</h3>
                            <span className="text-xs text-gray-500">
                                {gender === "male" ? "آقا" : "خانم"}
                            </span>
                        </div>
                        <p className="text-sm text-blue-600 font-medium mb-1">{specialty}</p>
                        <p className="text-xs text-gray-500">{city}</p>
                    </div>
                </div>
            </div>

            {/* محتوای کارت */}
            <div className="p-4">
                {/* آمار و اطلاعات */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                        <div className="text-lg font-bold text-gray-800">{experience}</div>
                        <div className="text-xs text-gray-500">سال تجربه</div>
                    </div>
                    <div className="text-center">
                        <div className="text-lg font-bold text-gray-800">{successfulCases}</div>
                        <div className="text-xs text-gray-500">پرونده موفق</div>
                    </div>
                </div>

                {/* امتیاز */}
                <div className="flex items-center justify-center gap-1 mb-4">
                    <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, index) => (
                            <svg
                                key={index}
                                className={`w-4 h-4 ${index < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"
                                    }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                    <span className="text-sm text-gray-600">({rating})</span>
                </div>

                {/* دکمه‌ها */}
                <div className="flex gap-2">
                    <button
                        onClick={handleContact}
                        className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                        تماس
                    </button>
                    <button
                        onClick={handleHire}
                        className="flex-1 bg-green-600 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                        استخدام
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LawyerCard; 