import React, { useRef, useCallback, useMemo } from "react";
import LawyersFilterBox from "../components/lawyerList/LawyersFilterBox";
import { getLawyers, getSpecialties, getProvinces } from "../api/lawyersApi";
import LawyerCard from '../components/LawyerCard';
import { useMultipleApiData } from "../hooks/useMultipleApiData";
import { useApiData } from "../hooks/useApiData";

const LawyersListPage = () => {
    const [filters, setFilters] = React.useState({});
    const [sortBy, setSortBy] = React.useState("default");
    const filterBoxRef = useRef();

    // Memoize the getLawyers function to prevent infinite loops
    const getLawyersWithParams = useMemo(() => {
        return () => getLawyers(filters, sortBy);
    }, [filters, sortBy]);

    // استفاده از custom hook برای داده‌های چندگانه
    const { data: staticData, errors: staticErrors } = useMultipleApiData([
        {
            key: 'specialties',
            apiFunction: getSpecialties,
            transformData: (data) => data || []
        },
        {
            key: 'provinces',
            apiFunction: getProvinces,
            transformData: (data) => data || []
        }
    ]);

    // استفاده از custom hook برای داده‌های وکلا
    const {
        data: lawyers,
        error: lawyersError,
        isLoading: lawyersLoading,
        refetch: refetchLawyers
    } = useApiData(
        getLawyersWithParams,
        {
            key: 'lawyers',
            dependencies: [filters, sortBy],
            transformData: (data) => {
                if (Array.isArray(data)) {
                    return data;
                }
                if (data && typeof data === 'object' && data.results) {
                    return data.results;
                }
                if (data && typeof data === 'object' && data.data) {
                    return data.data;
                }
                return [];
            },
            cacheParams: { ...filters, sortBy }
        }
    );

    // Memoized values
    const isLoading = useMemo(() => lawyersLoading, [lawyersLoading]);

    const hasLawyers = useMemo(() => {
        return Array.isArray(lawyers) && lawyers.length > 0;
    }, [lawyers]);

    const showEmptyState = useMemo(() => !lawyersLoading && !lawyersError && !hasLawyers, [lawyersLoading, lawyersError, hasLawyers]);



    // اعمال فیلترها
    const handleApplyFilters = useCallback((newFilters) => {
        setFilters(newFilters);
    }, []);

    // اعمال مرتب‌سازی
    const handleSortChange = useCallback((newSortBy) => {
        setSortBy(newSortBy);
    }, []);

    // حذف همه فیلترها
    const handleClearAllFilters = useCallback(() => {
        const emptyFilters = {};
        setFilters(emptyFilters);

        // ریست کردن فیلترهای کامپوننت
        if (filterBoxRef.current) {
            filterBoxRef.current.clearFilters();
        }
    }, []);

    // Callback functions for sort buttons
    const handleDefaultSort = useCallback(() => {
        handleSortChange("default");
    }, [handleSortChange]);

    const handleMostSuccessfulSort = useCallback(() => {
        handleSortChange("most_successful");
    }, [handleSortChange]);

    // Callback functions for lawyer actions
    const handleContactLawyer = useCallback(() => {
        alert('ارتباط با وکیل');
    }, []);

    const handleViewLawyerProfile = useCallback(() => {
        alert('مشاهده پروفایل وکیل');
    }, []);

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
                        specialties={staticData.specialties || []}
                        provinces={staticData.provinces || []}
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
                                onClick={handleDefaultSort}
                                className={`text-sm cursor-pointer transition-colors ${sortBy === "default" ? "text-blue-600 font-medium" : "text-gray-600 hover:text-blue-600"
                                    }`}
                            >
                                پیش‌فرض
                            </button>
                            <button
                                onClick={handleMostSuccessfulSort}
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
                    {isLoading && (
                        <div className="text-center py-8">
                            <div className="text-gray-500">در حال بارگذاری...</div>
                        </div>
                    )}

                    {lawyersError && (
                        <div className="text-center py-8">
                            <div className="text-red-500 font-bold">{lawyersError}</div>
                        </div>
                    )}

                    {showEmptyState && (
                        <div className="text-center py-8">
                            <div className="text-gray-500">هیچ وکیلی یافت نشد</div>
                        </div>
                    )}

                    {!isLoading && !lawyersError && hasLawyers && Array.isArray(lawyers) && lawyers.map((lawyer) => (
                        <LawyerCard
                            key={lawyer.id}
                            lawyer={lawyer}
                            onContact={handleContactLawyer}
                            onProfile={handleViewLawyerProfile}
                        />
                    ))}
                </div>
            </main>
        </div>
    );
};

export default LawyersListPage; 