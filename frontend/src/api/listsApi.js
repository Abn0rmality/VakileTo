import { apiClient, API_CONFIG } from '../config/api';
import { handleApiError } from './handleApiError';

// دریافت لیست شهرها
export const getCities = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LISTS.CITIES);
        return response.data;
    } catch (error) {
        return handleApiError(error, {
            "تهران": ["تهران", "شهریار", "ورامین", "فیروزکوه", "دماوند"],
            "اصفهان": ["اصفهان", "کاشان", "نجف‌آباد", "خمینی‌شهر", "شاهین‌شهر"],
            "خراسان رضوی": ["مشهد", "نیشابور", "سبزوار", "تربت حیدریه", "کاشمر"],
            "فارس": ["شیراز", "مرودشت", "جهرم", "فسا", "کازرون"],
            "آذربایجان شرقی": ["تبریز", "مراغه", "میانه", "اهر", "بناب"],
        });
    }
};

// دریافت لیست فیلدها (تخصص‌ها)
export const getFields = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LISTS.FIELDS);
        return response.data;
    } catch (error) {
        return handleApiError(error, {
            "حقوق خانواده": "خانواده",
            "حقوق تجارت": "تجارت",
            "حقوق کیفری": "کیفری",
            "حقوق مدنی": "مدنی",
            "حقوق کار": "کار",
            "مالیات": "مالیات",
            "حقوق مالکیت فکری": "مالکیت فکری",
            "حقوق بین‌الملل": "بین‌الملل",
        });
    }
};

export default apiClient;