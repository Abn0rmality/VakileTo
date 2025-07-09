import React, { useState, useEffect, useRef } from "react";
import LawyersFilterBox from "../components/lawyerList/LawyersFilterBox";
import { getLawyers, getSpecialties, getProvinces } from "../api/lawyersApi";
import LawyerCard from '../components/LawyerCard';

const LawyersListPage = () => {
    // State management
    const [lawyers, setLawyers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({});
    const [sortBy, setSortBy] = useState("default");
    const [specialties, setSpecialties] = useState([]);
    const [provinces, setProvinces] = useState([]);
    const filterBoxRef = useRef();

    // دریافت داده‌های اولیه
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);

                // دریافت همزمان داده‌ها
                const [lawyersData, specialtiesData, provincesData] = await Promise.all([
                    getLawyers(filters, sortBy),
                    getSpecialties(),
                    getProvinces(),
                ]);

                setLawyers(lawyersData);
                setSpecialties(specialtiesData);
                setProvinces(provincesData);
                setError(null);
            } catch (err) {
                setError(err.message);
                console.error("خطا در دریافت داده‌ها:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // اعمال فیلترها
    const handleApplyFilters = async (newFilters) => {
        try {
            setLoading(true);
            setFilters(newFilters);

            const lawyersData = await getLawyers(newFilters, sortBy);
            setLawyers(lawyersData);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // اعمال مرتب‌سازی
    const handleSortChange = async (newSortBy) => {
        try {
            setLoading(true);
            setSortBy(newSortBy);

            const lawyersData = await getLawyers(filters, newSortBy);
            setLawyers(lawyersData);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // حذف همه فیلترها
    const handleClearAllFilters = async () => {
        try {
            setLoading(true);
            const emptyFilters = {};
            setFilters(emptyFilters);

            // ریست کردن فیلترهای کامپوننت
            if (filterBoxRef.current) {
                filterBoxRef.current.clearFilters();
            }

            const lawyersData = await getLawyers(emptyFilters, sortBy);
            setLawyers(lawyersData);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="container mx-auto px-2 py-6 flex flex-col md:flex-row gap-6 text-right">
            {/* فیلترها */}
            <aside className="md:w-1/4 w-full order-2 md:order-2">
                <div className="bg-white rounded-lg shadow p-4 mb-4 md:mb-0 border border-[#BCBCBC]">
                    <div className="flex items-center justify-between mb-2">
                        <button
                            onClick={handleClearAllFilters}
                            className="px-3 py-1 text-sm border border-[#BCBCBC] bg-white text-red-500 rounded-[14px] hover:bg-gray-50 transition-colors"
                        >
                            حذف همه فیلترها
                        </button>
                        <h2 className="font-bold text-lg">فیلترها</h2>
                    </div>
                    <LawyersFilterBox
                        ref={filterBoxRef}
                        specialties={specialties}
                        provinces={provinces}
                        onApplyFilters={handleApplyFilters}
                    />
                </div>
            </aside>

            {/* بخش مرتب‌سازی */}
            <main className="md:w-3/4 w-full order-1 md:order-1">
                <div className="bg-white rounded-lg shadow p-4 border border-[#BCBCBC]">
                    <div className="flex items-center justify-end gap-4">
                        <div className="flex gap-6">
                            <button
                                onClick={() => handleSortChange("default")}
                                className={`text-sm cursor-pointer transition-colors ${sortBy === "default" ? "text-blue-600 font-medium" : "text-gray-600 hover:text-blue-600"
                                    }`}
                            >
                                پیش‌فرض
                            </button>
                            <button
                                onClick={() => handleSortChange("most_successful")}
                                className={`text-sm cursor-pointer transition-colors ${sortBy === "most_successful" ? "text-blue-600 font-medium" : "text-gray-600 hover:text-blue-600"
                                    }`}
                            >
                                بیشترین پرونده‌ها
                            </button>
                        </div>
                        <span className="text-sm font-medium text-gray-700">مرتب‌سازی بر اساس:</span>
                    </div>
                </div>
                {/* لیست وکلا */}
                <div className="mt-[15px] space-y-4">
                    {loading && (
                        <div className="text-center py-8">
                            <div className="text-gray-500">در حال بارگذاری...</div>
                        </div>
                    )}
                    
                    {error && (
                        <div className="text-center py-8">
                            <div className="text-red-500 font-bold">{error}</div>
                        </div>
                    )}
                    
                    {!loading && !error && lawyers.length === 0 && (
                        <div className="text-center py-8">
                            <div className="text-gray-500">هیچ وکیلی یافت نشد</div>
                        </div>
                    )}
                    
                    {!loading && !error && lawyers.length > 0 && lawyers.map((lawyer) => (
                        <LawyerCard
                            key={lawyer.id}
                            lawyer={lawyer}
                            onContact={() => alert('ارتباط با وکیل')}
                            onProfile={() => alert('مشاهده پروفایل وکیل')}
                        />
                    ))}
                </div>
            </main>
        </div>
    );
};

export default LawyersListPage; 