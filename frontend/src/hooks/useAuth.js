import { useState, useEffect, useCallback } from 'react';
import { refreshToken, logout } from '../api/authApi';

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState(null);

    // بررسی وضعیت توکن
    const checkTokenStatus = useCallback(() => {
        const currentToken = localStorage.getItem('vakil_token');
        const refreshTokenValue = localStorage.getItem('vakil_refresh_token');
        
        if (currentToken && refreshTokenValue) {
            setToken(currentToken);
            setIsAuthenticated(true);
            return true;
        }
        
        setIsAuthenticated(false);
        setToken(null);
        return false;
    }, []);

    // تابع refresh token
    const handleRefreshToken = useCallback(async () => {
        try {
            setIsLoading(true);
            const newToken = await refreshToken();
            setToken(newToken);
            setIsAuthenticated(true);
            return newToken;
        } catch (error) {
            console.error('خطا در refresh token:', error);
            setIsAuthenticated(false);
            setToken(null);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // تابع logout
    const handleLogout = useCallback(() => {
        logout();
        setIsAuthenticated(false);
        setToken(null);
    }, []);

    // بررسی خودکار توکن در فواصل زمانی
    useEffect(() => {
        const checkToken = () => {
            if (isAuthenticated && token) {
                // بررسی انقضای توکن (اگر JWT باشد)
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    const currentTime = Date.now() / 1000;
                    
                    // اگر توکن کمتر از 5 دقیقه اعتبار دارد، refresh کن
                    if (payload.exp - currentTime < 300) {
                        handleRefreshToken();
                    }
                } catch (error) {
                    console.error('خطا در بررسی توکن:', error);
                }
            }
        };

        // بررسی اولیه
        checkTokenStatus();

        // بررسی هر 5 دقیقه
        const interval = setInterval(checkToken, 5 * 60 * 1000);

        return () => clearInterval(interval);
    }, [isAuthenticated, token, checkTokenStatus, handleRefreshToken]);

    return {
        isAuthenticated,
        isLoading,
        token,
        checkTokenStatus,
        handleRefreshToken,
        handleLogout
    };
};