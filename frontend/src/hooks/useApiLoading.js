import { useCallback } from 'react';
import { useLoading } from '../contexts/LoadingContext';

export const useApiLoading = (key) => {
    const { setLoading, isLoading, clearLoading } = useLoading();

    const withLoading = useCallback(async (apiCall, options = {}) => {
        const { 
            showLoading = true, 
            loadingMessage = 'در حال بارگذاری...',
            errorMessage = 'خطا در بارگذاری',
            onSuccess,
            onError 
        } = options;

        if (showLoading) {
            setLoading(key, true);
        }

        try {
            const result = await apiCall();
            if (onSuccess) {
                onSuccess(result);
            }
            return result;
        } catch (error) {
            if (onError) {
                onError(error);
            }
            throw error;
        } finally {
            if (showLoading) {
                setLoading(key, false);
            }
        }
    }, [key, setLoading]);

    return {
        withLoading,
        isLoading: isLoading(key),
        setLoading: (loading) => setLoading(key, loading),
        clearLoading: () => clearLoading(key)
    };
};