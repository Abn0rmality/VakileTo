import axios from 'axios';

const API_BASE_URL = '/'; // Adjust if needed

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getFields = async () => {
    try {
        const response = await api.get('lists/fields/');
        return response.data;
    } catch (error) {
        console.error('خطا در دریافت شاخه‌ها:', error);
        throw new Error('خطا در دریافت شاخه‌ها');
    }
};

export default api; 