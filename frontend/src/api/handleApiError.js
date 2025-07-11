export function handleApiError(error) {
    console.error('API Error:', error);

    // اگر خطای 404 بود، احتمالاً backend اجرا نیست
    if (error.response?.status === 404) {
        console.warn('Backend endpoint not found (404). Backend might not be running.');
        throw new Error('Backend service not available. Please check if the server is running.');
    }

    // در غیر این صورت خطا را throw کن
    if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
    }

    if (error.message) {
        throw new Error(error.message);
    }

    throw new Error('An unknown error occurred');
}
