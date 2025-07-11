import { useState, useEffect, useCallback, useRef } from 'react';
import { useApiLoading } from './useApiLoading';
import { useApiCache } from './useApiCache';

export const useApiData = (apiFunction, options = {}) => {
    const {
        key,
        dependencies = [],
        transformData = (data) => data,
        initialData = [],
        autoFetch = true,
        cacheParams = {}
    } = options;

    const [data, setData] = useState(initialData);
    const [error, setError] = useState(null);
    const { withLoading, isLoading } = useApiLoading(key);
    const { cachedApiCall } = useApiCache();
    const dependenciesRef = useRef(dependencies);

    const fetchData = useCallback(async (params = {}) => {
        setError(null);
        try {
            const result = await withLoading(() => cachedApiCall(apiFunction, { ...cacheParams, ...params }));
            const transformedData = transformData(result);
            setData(transformedData);
            return transformedData;
        } catch (err) {
            setError(err.message || 'خطا در دریافت داده‌ها');
            throw err;
        }
    }, [apiFunction, withLoading, cachedApiCall, transformData, cacheParams]);

    const refetch = useCallback(() => {
        return fetchData();
    }, [fetchData]);

    const updateData = useCallback((newData) => {
        setData(newData);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    useEffect(() => {
        if (autoFetch) {
            fetchData();
        }
    }, [autoFetch, ...dependencies]); // Remove fetchData from dependencies

    return {
        data,
        error,
        isLoading,
        fetchData,
        refetch,
        updateData,
        clearError,
        setData
    };
}; 