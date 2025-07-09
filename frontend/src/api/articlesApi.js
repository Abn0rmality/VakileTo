import axios from 'axios';

const API_BASE_URL = '/'; // Adjust if needed

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getArticles = async () => {
    try {
        const response = await api.get('articles/');
        return response.data;
    } catch (error) {
        console.error('خطا در دریافت لیست مقالات:', error);
        // در صورت خطا، داده‌های mock برگردانده می‌شود
        return [
            {
                id: 1,
                title: "نکات مهم در تنظیم قراردادهای تجاری",
                created_at: "2024-01-15T10:30:00Z",
                content: "در این مقاله به بررسی نکات مهم در تنظیم قراردادهای تجاری می‌پردازیم..."
            },
            {
                id: 2,
                title: "حقوق خانواده و طلاق",
                created_at: "2024-01-10T14:20:00Z",
                content: "آشنایی با قوانین مربوط به حقوق خانواده و مراحل طلاق..."
            },
            {
                id: 3,
                title: "قوانین جدید کار و استخدام",
                created_at: "2024-01-05T09:15:00Z",
                content: "بررسی تغییرات جدید در قوانین کار و استخدام..."
            },
            {
                id: 4,
                title: "مالیات و قوانین مالیاتی",
                created_at: "2024-01-01T16:45:00Z",
                content: "راهنمای کامل قوانین مالیاتی و نحوه محاسبه مالیات..."
            }
        ];
    }
};

export const getArticleById = async (id) => {
    try {
        const response = await api.get(`articles/${id}/`);
        return response.data;
    } catch (error) {
        console.error('خطا در دریافت مقاله:', error);
        throw new Error('خطا در دریافت مقاله');
    }
};

export default api; 