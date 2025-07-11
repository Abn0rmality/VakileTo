import { apiClient, API_CONFIG } from '../config/api';
import { handleApiError } from './handleApiError';

export const getArticles = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.ARTICLES.LIST);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const getArticleById = async (id) => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.ARTICLES.DETAIL(id));
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export default apiClient; 