import { useRef, useCallback } from 'react';

// کش سراسری برای ذخیره درخواست‌ها
const apiCache = new Map();
const pendingRequests = new Map();

export const useApiCache = () => {
    const cacheTimeout = useRef(5 * 60 * 1000); // 5 دقیقه

    const getCacheKey = useCallback((url, params = {}) => {
        const sortedParams = Object.keys(params)
            .sort()
            .map(key => `${key}=${params[key]}`)
            .join('&');
        return `${url}${sortedParams ? `?${sortedParams}` : ''}`;
    }, []);

    const isCacheValid = useCallback((cacheEntry) => {
        return cacheEntry && (Date.now() - cacheEntry.timestamp) < cacheTimeout.current;
    }, []);

    const getCachedData = useCallback((cacheKey) => {
        const cacheEntry = apiCache.get(cacheKey);
        return isCacheValid(cacheEntry) ? cacheEntry.data : null;
    }, [isCacheValid]);

    const setCachedData = useCallback((cacheKey, data) => {
        apiCache.set(cacheKey, {
            data,
            timestamp: Date.now()
        });
    }, []);

    const clearCache = useCallback((pattern = null) => {
        if (pattern) {
            // پاک کردن کش بر اساس الگو
            for (const key of apiCache.keys()) {
                if (key.includes(pattern)) {
                    apiCache.delete(key);
                }
            }
        } else {
            // پاک کردن کل کش
            apiCache.clear();
        }
    }, []);

    const invalidateCache = useCallback((pattern) => {
        clearCache(pattern);
    }, [clearCache]);

    const cachedApiCall = useCallback(async (apiFunction, params = {}) => {
        const cacheKey = getCacheKey(apiFunction.name || 'api', params);
        
        // بررسی کش
        const cachedData = getCachedData(cacheKey);
        if (cachedData) {
            return cachedData;
        }

        // بررسی درخواست‌های در حال اجرا
        if (pendingRequests.has(cacheKey)) {
            return pendingRequests.get(cacheKey);
        }

        // ایجاد درخواست جدید
        const requestPromise = apiFunction(params).then(data => {
            setCachedData(cacheKey, data);
            pendingRequests.delete(cacheKey);
            return data;
        }).catch(error => {
            pendingRequests.delete(cacheKey);
            throw error;
        });

        pendingRequests.set(cacheKey, requestPromise);
        return requestPromise;
    }, [getCacheKey, getCachedData, setCachedData]);

    return {
        cachedApiCall,
        getCachedData,
        setCachedData,
        clearCache,
        invalidateCache,
        isCacheValid
    };
};