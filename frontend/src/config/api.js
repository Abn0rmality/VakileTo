// Create axios instance with default config
import axios from 'axios';

// API Configuration
export const API_CONFIG = {
    BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://192.168.1.111:8000',
    TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT) || 10000,
    ENDPOINTS: {
        AUTH: {
            REGISTER: '/accounts/register/',
            LOGIN: '/accounts/login/',
            OTP_CONFIRM: '/accounts/otp-confirm/',
            MY_PROFILE: '/accounts/my-profile/',
            // REFRESH_TOKEN endpoint doesn't exist in schema, removing it
        },
        LAWYERS: {
            LIST: '/accounts/lawyer-profiles/',
            DETAIL: (id) => `/accounts/lawyer-profiles/${id}/`,
            SEARCH: '/lawyers/search',
        },
        ARTICLES: {
            LIST: '/articles/',
            DETAIL: (id) => `/articles/${id}/`,
        },
        LISTS: {
            CITIES: '/lists/cities/',
            FIELDS: '/lists/fields/',
        },
        OFFICES: {
            CITIES: '/lists/cities/',
        },
        FIELDS: {
            LIST: '/lists/fields/',
        },
        // Test endpoint
        TEST: {
            SCHEMA: '/schema/',
        }
    }
};

export const apiClient = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    // headers: {
    //     'Content-Type': 'application/json',
    // },
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('vakil_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for handling errors
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // اگر خطای 401 بود، فقط توکن‌ها را پاک کن
        if (error.response?.status === 401) {
            localStorage.removeItem('vakil_token');
            localStorage.removeItem('vakil_refresh_token');
            // Don't redirect automatically - let components handle it
        }

        return Promise.reject(error);
    }
);

export default apiClient; 