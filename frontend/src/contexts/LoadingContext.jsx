import React, { createContext, useContext, useState, useCallback } from 'react';

const LoadingContext = createContext();

export const useLoading = () => {
    const context = useContext(LoadingContext);
    if (!context) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
};

export const LoadingProvider = ({ children }) => {
    const [loadingStates, setLoadingStates] = useState({});
    const [globalLoading, setGlobalLoading] = useState(false);

    // تنظیم loading برای یک key خاص
    const setLoading = useCallback((key, isLoading) => {
        setLoadingStates(prev => ({
            ...prev,
            [key]: isLoading
        }));
    }, []);

    // تنظیم loading سراسری
    const setGlobalLoadingState = useCallback((isLoading) => {
        setGlobalLoading(isLoading);
    }, []);

    // بررسی loading برای یک key خاص
    const isLoading = useCallback((key) => {
        return loadingStates[key] || false;
    }, [loadingStates]);

    // بررسی loading سراسری
    const isGlobalLoading = useCallback(() => {
        return globalLoading || Object.values(loadingStates).some(Boolean);
    }, [globalLoading, loadingStates]);

    // پاک کردن loading برای یک key خاص
    const clearLoading = useCallback((key) => {
        setLoadingStates(prev => {
            const newState = { ...prev };
            delete newState[key];
            return newState;
        });
    }, []);

    // پاک کردن همه loading ها
    const clearAllLoading = useCallback(() => {
        setLoadingStates({});
        setGlobalLoading(false);
    }, []);

    const value = {
        loadingStates,
        globalLoading,
        setLoading,
        setGlobalLoading: setGlobalLoadingState,
        isLoading,
        isGlobalLoading,
        clearLoading,
        clearAllLoading
    };

    return (
        <LoadingContext.Provider value={value}>
            {children}
        </LoadingContext.Provider>
    );
};