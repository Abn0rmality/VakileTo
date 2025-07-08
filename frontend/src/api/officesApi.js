import axios from 'axios';

const API_BASE_URL = '/'; // Adjust if needed

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getCities = async () => {
    try {
        const response = await api.get('lists/cities/');
        return response.data;
    } catch (error) {
        console.error('خطا در دریافت لیست شهرها:', error);
        throw new Error('خطا در دریافت لیست شهرها');
    }
};

export default api; 