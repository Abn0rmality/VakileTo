import { apiClient, API_CONFIG } from '../config/api';
import { handleApiError } from './handleApiError';

export const getFields = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.FIELDS.LIST);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export default apiClient;