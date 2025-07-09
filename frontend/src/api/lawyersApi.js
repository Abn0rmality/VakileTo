import axios from "axios";

// تنظیمات پایه axios
const API_BASE_URL = "http://localhost:3000/api"; // تغییر به آدرس واقعی API

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

// دریافت لیست وکلا
export const getLawyers = async (filters = {}, sortBy = "default") => {
    try {
        const params = {
            ...filters,
            sort: sortBy,
        };

        const response = await api.get("/lawyers", { params });
        return response.data;
    } catch (error) {
        console.error("خطا در دریافت لیست وکلا:", error);
        // در صورت خطا، داده‌های mock برگردانده می‌شود
        return [
            {
                id: 1,
                fullName: "امیرعلی اعتباری",
                specialty: "وکیل کیفری",
                avatar: "",
                rating: 4.8,
                reviewsCount: 80,
                successfulCases: 78
            },
            {
                id: 2,
                fullName: "فاطمه احمدی",
                specialty: "وکیل خانواده",
                avatar: "",
                rating: 4.9,
                reviewsCount: 65,
                successfulCases: 62
            },
            {
                id: 3,
                fullName: "محمد رضایی",
                specialty: "وکیل تجارت",
                avatar: "",
                rating: 4.7,
                reviewsCount: 45,
                successfulCases: 42
            }
        ];
    }
};

// دریافت تخصص‌ها
export const getSpecialties = async () => {
    try {
        const response = await api.get("/specialties");
        return response.data;
    } catch (error) {
        console.error("خطا در دریافت تخصص‌ها:", error);
        // در صورت خطا، تخصص‌های پیش‌فرض برگردانده می‌شود
        return [
            "حقوق خانواده",
            "حقوق تجارت",
            "حقوق کیفری",
            "حقوق مدنی",
            "حقوق کار",
            "مالیات",
        ];
    }
};

// دریافت استان‌ها و شهرها
export const getProvinces = async () => {
    try {
        const response = await api.get("/provinces");
        return response.data;
    } catch (error) {
        console.error("خطا در دریافت استان‌ها:", error);
        // در صورت خطا، استان‌های پیش‌فرض برگردانده می‌شود
        return [
            { id: 1, name: "تهران", cities: ["تهران", "شهریار", "ورامین"] },
            { id: 2, name: "اصفهان", cities: ["اصفهان", "کاشان", "نجف‌آباد"] },
            { id: 3, name: "خراسان رضوی", cities: ["مشهد", "نیشابور", "سبزوار"] },
        ];
    }
};

// دریافت شهرهای یک استان
export const getCitiesByProvince = async (provinceId) => {
    try {
        const response = await api.get(`/provinces/${provinceId}/cities`);
        return response.data;
    } catch (error) {
        console.error("خطا در دریافت شهرها:", error);
        return [];
    }
};

// جستجوی وکلا
export const searchLawyers = async (query, filters = {}) => {
    try {
        const params = {
            q: query,
            ...filters,
        };

        const response = await api.get("/lawyers/search", { params });
        return response.data;
    } catch (error) {
        console.error("خطا در جستجوی وکلا:", error);
        throw new Error("خطا در جستجوی وکلا");
    }
};

// دریافت اطلاعات یک وکیل بر اساس id (mock)
export const getLawyerById = async (id) => {
    // داده تستی
    return {
        id,
        fullName: "امیرعلی شهوانی",
        specialty: "وکیل کیفری",
        city: "تهران",
        avatar: "",
        isBusy: true,
        rating: 4.7,
        reviewsCount: 20,
        successfulCases: 30,
    };
};

export default api; 