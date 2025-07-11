import { apiClient, API_CONFIG } from '../config/api';

export const getCities = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.OFFICES.CITIES);
        return response.data;
    } catch (error) {
        console.error('خطا در دریافت لیست شهرها:', error);
        throw new Error('خطا در دریافت لیست شهرها');
    }
};

export default apiClient; 