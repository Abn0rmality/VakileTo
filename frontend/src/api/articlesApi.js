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
        throw new Error('خطا در دریافت لیست مقالات');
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