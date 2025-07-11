import React, { createContext, useContext, useState, useEffect } from "react";
import {
    getMyProfile,
    confirmOtp,
    sendLoginOtp,
    logout as apiLogout,
    refreshToken,
    checkAuthStatus
} from "../api";
import { handleApiError } from "../api/handleApiError";
import { useApiLoading } from "../hooks/useApiLoading";

// مقدار اولیه کاربر (در حالت مهمان)
const initialUser = {
    isLoggedIn: false,
    userFullName: "",
    token: null,
    is_lawyer: false,
};

const UserContext = createContext({
    ...initialUser,
    login: async (username, password) => { },
    logout: () => { },
    loadUser: () => { },
    authLoading: false,
});

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(initialUser);
    const { withLoading: withAuthLoading, isLoading: authLoading } = useApiLoading('auth');

    // متد login (ارسال OTP)
    const login = async (phoneNumber) => {
        try {
            await withAuthLoading(() => sendLoginOtp(phoneNumber));
            return { success: true };
        } catch (error) {
            return handleApiError(error, null);
        }
    };

    // متد تایید OTP
    const confirmLoginOtp = async (phoneNumber, otp) => {
        try {
            const response = await withAuthLoading(() => confirmOtp(phoneNumber, otp));
            const { user } = response;

            setUser({
                isLoggedIn: true,
                userFullName: user.full_name || `${user.first_name} ${user.last_name}`,
                token: response.access,
                is_lawyer: user.is_lawyer || false
            });
            return { success: true };
        } catch (error) {
            return handleApiError(error, null);
        }
    };

    // متد logout
    const logout = () => {
        apiLogout();
        setUser(initialUser);
    };

    // بارگذاری اطلاعات کاربر از API
    const loadUser = async () => {
        try {
            if (checkAuthStatus()) {
                try {
                    const userData = await withAuthLoading(() => getMyProfile());
                    setUser({
                        isLoggedIn: true,
                        userFullName: userData.full_name || `${userData.first_name} ${userData.last_name}`,
                        token: localStorage.getItem("vakil_token"),
                        is_lawyer: userData.is_lawyer || false
                    });
                } catch (profileError) {
                    // اگر خطای 401 بود، logout کن
                    if (profileError.response?.status === 401) {
                        console.error('Profile fetch failed:', profileError);
                        logout();
                    } else {
                        throw profileError;
                    }
                }
            }
            // Remove fake user data - user should be logged in properly
        } catch (error) {
            console.error('Load user failed:', error);
            logout();
        }
    };

    // اجرای loadUser در mount اولیه (useEffect)
    useEffect(() => {
        loadUser();
    }, []);

    return (
        <UserContext.Provider value={{ ...user, login, confirmLoginOtp, logout, loadUser, authLoading }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext); 