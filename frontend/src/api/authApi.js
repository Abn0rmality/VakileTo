import { apiClient, API_CONFIG } from '../config/api';
import { handleApiError } from './handleApiError';

// تست اتصال به backend
export const testBackendConnection = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.TEST.SCHEMA);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// ثبت نام کاربر
export const registerUser = async (userData) => {
    try {
        const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// ارسال OTP برای ورود
export const sendLoginOtp = async (phoneNumber) => {
    try {
        const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
            phone_number: phoneNumber
        });
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// تایید OTP و ورود
export const confirmOtp = async (phoneNumber, otp) => {
    try {
        const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.OTP_CONFIRM, {
            phone_number: phoneNumber,
            otp: otp
        });

        if (response.data.access) {
            localStorage.setItem("vakil_token", response.data.access);
        }

        // ذخیره refresh token اگر وجود داشته باشد
        if (response.data.refresh) {
            localStorage.setItem("vakil_refresh_token", response.data.refresh);
        }

        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// دریافت پروفایل کاربر
export const getMyProfile = async () => {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.AUTH.MY_PROFILE);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// به‌روزرسانی پروفایل کاربر
export const updateMyProfile = async (profileData) => {
    try {
        const response = await apiClient.patch(API_CONFIG.ENDPOINTS.AUTH.MY_PROFILE, profileData);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

// تابع refresh token
export const refreshToken = async () => {
    try {
        const refreshToken = localStorage.getItem("vakil_refresh_token");
        if (!refreshToken) {
            throw new Error("Refresh token not found");
        }

        // Since refresh token endpoint doesn't exist in backend, we'll just clear tokens
        localStorage.removeItem("vakil_token");
        localStorage.removeItem("vakil_refresh_token");
        throw new Error("Refresh token not supported");
    } catch (error) {
        handleApiError(error);
        // Clear tokens on refresh failure
        localStorage.removeItem("vakil_token");
        localStorage.removeItem("vakil_refresh_token");
        throw error;
    }
};

// خروج از حساب
export const logout = () => {
    localStorage.removeItem("vakil_token");
    localStorage.removeItem("vakil_refresh_token");
};

// بررسی وضعیت احراز هویت
export const checkAuthStatus = () => {
    const token = localStorage.getItem("vakil_token");
    return !!token;
};