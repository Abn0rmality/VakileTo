import { apiClient, API_CONFIG } from '../config/api';
import { handleApiError } from './handleApiError';

// دریافت لیست وکلا
export const getLawyers = async (filters = {}, sortBy = "default") => {
    try {
        const params = {
            ...filters,
            sort: sortBy,
        };

        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LAWYERS.LIST, { params });
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// دریافت تخصص‌ها (از lists API)
export const getSpecialties = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LISTS.FIELDS);
        return Object.keys(response.data);
    } catch (error) {
        return handleApiError(error);
    }
};

// دریافت استان‌ها و شهرها (از lists API)
export const getProvinces = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LISTS.CITIES);
        const citiesData = response.data;
        return Object.keys(citiesData).map((province, index) => ({
            id: index + 1,
            name: province,
            cities: Array.isArray(citiesData[province]) ? citiesData[province] : []
        }));
    } catch (error) {
        return handleApiError(error);
    }
};

// دریافت شهرهای یک استان
export const getCitiesByProvince = async (provinceName) => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LISTS.CITIES);
        const citiesData = response.data;
        return citiesData[provinceName] || [];
    } catch (error) {
        return handleApiError(error);
    }
};

// جستجوی وکلا
export const searchLawyers = async (query, filters = {}) => {
    try {
        const params = {
            q: query,
            ...filters,
        };

        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LAWYERS.SEARCH, { params });
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// دریافت اطلاعات یک وکیل بر اساس id
export const getLawyerById = async (id) => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.LAWYERS.DETAIL(id));
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export default apiClient;