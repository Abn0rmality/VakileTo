import React from 'react';
import { useLoading } from '../contexts/LoadingContext';

const GlobalLoading = () => {
    const { isGlobalLoading } = useLoading();

    if (!isGlobalLoading()) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 flex flex-col items-center shadow-xl">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-700 font-medium">در حال بارگذاری...</p>
            </div>
        </div>
    );
};

export default GlobalLoading;