import { useState, useEffect, useCallback, useRef } from 'react';
import { useApiLoading } from './useApiLoading';
import { useApiCache } from './useApiCache';

export const useMultipleApiData = (apiConfigs) => {
    const [data, setData] = useState({});
    const [errors, setErrors] = useState({});
    const { withLoading } = useApiLoading('multiple');
    const { cachedApiCall } = useApiCache();
    const isInitialized = useRef(false);

    const fetchAllData = useCallback(async () => {
        const newData = {};
        const newErrors = {};

        try {
            const promises = apiConfigs.map(async (config) => {
                const { key, apiFunction, transformData = (data) => data, cacheParams = {} } = config;

                try {
                    const result = await withLoading(() => cachedApiCall(apiFunction, cacheParams));
                    const transformedData = transformData(result);
                    newData[key] = transformedData;
                } catch (error) {
                    newErrors[key] = error.message || `خطا در دریافت ${key}`;
                }
            });

            await Promise.all(promises);

            setData(newData);
            setErrors(newErrors);

            return newData;
        } catch (error) {
            console.error('خطا در دریافت داده‌های چندگانه:', error);
        }
    }, [apiConfigs, withLoading, cachedApiCall]);

    const refetchAll = useCallback(() => {
        return fetchAllData();
    }, [fetchAllData]);

    const refetchSpecific = useCallback(async (key) => {
        const config = apiConfigs.find(c => c.key === key);
        if (!config) return;

        const { apiFunction, transformData = (data) => data, cacheParams = {} } = config;

        try {
            const result = await withLoading(() => cachedApiCall(apiFunction, cacheParams));
            const transformedData = transformData(result);

            setData(prev => ({ ...prev, [key]: transformedData }));
            setErrors(prev => ({ ...prev, [key]: null }));

            return transformedData;
        } catch (error) {
            setErrors(prev => ({ ...prev, [key]: error.message || `خطا در دریافت ${key}` }));
            throw error;
        }
    }, [apiConfigs, withLoading, cachedApiCall]);

    const updateData = useCallback((key, newData) => {
        setData(prev => ({ ...prev, [key]: newData }));
    }, []);

    const clearErrors = useCallback(() => {
        setErrors({});
    }, []);

    useEffect(() => {
        if (!isInitialized.current) {
            isInitialized.current = true;
            fetchAllData();
        }
    }, []); // Only run once on mount

    const hasErrors = Object.keys(errors).length > 0;
    const isLoading = false; // This would need to be managed differently for multiple requests

    return {
        data,
        errors,
        hasErrors,
        isLoading,
        fetchAllData,
        refetchAll,
        refetchSpecific,
        updateData,
        clearErrors
    };
};