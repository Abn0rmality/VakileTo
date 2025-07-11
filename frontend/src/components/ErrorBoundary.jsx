import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { 
            hasError: false, 
            error: null, 
            errorInfo: null,
            errorId: null 
        };
    }

    static getDerivedStateFromError(error) {
        return { 
            hasError: true,
            errorId: Date.now() // برای tracking خطا
        };
    }

    componentDidCatch(error, errorInfo) {
        // Log error to console in development
        if (import.meta.env.DEV) {
            console.error('Error caught by boundary:', error, errorInfo);
        }

        // در production می‌توانید خطا را به سرویس monitoring ارسال کنید
        // this.logErrorToService(error, errorInfo);

        this.setState({
            error: error,
            errorInfo: errorInfo
        });
    }

    // logErrorToService = (error, errorInfo) => {
    //     // ارسال خطا به سرویس monitoring مثل Sentry
    //     console.log('Error logged to service:', error.message);
    // };

    handleRetry = () => {
        this.setState({ 
            hasError: false, 
            error: null, 
            errorInfo: null,
            errorId: null 
        });
    };

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
                    <div className="text-center p-8 max-w-md mx-auto">
                        <div className="text-red-500 text-6xl mb-4">⚠️</div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-4">
                            خطایی رخ داده است
                        </h1>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                            متأسفانه مشکلی پیش آمده است. لطفاً دوباره تلاش کنید یا صفحه را رفرش کنید.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                onClick={this.handleRetry}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                            >
                                تلاش مجدد
                            </button>
                            <button
                                onClick={this.handleReload}
                                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium"
                            >
                                رفرش صفحه
                            </button>
                        </div>

                        {import.meta.env.DEV && this.state.error && (
                            <details className="mt-8 text-right">
                                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                                    جزئیات خطا (فقط در حالت توسعه)
                                </summary>
                                <div className="mt-4 text-xs text-red-600 bg-red-50 p-4 rounded-lg overflow-auto max-h-64">
                                    <div className="font-bold mb-2">خطا:</div>
                                    <div className="mb-4">{this.state.error.toString()}</div>
                                    
                                    <div className="font-bold mb-2">Stack Trace:</div>
                                    <pre className="whitespace-pre-wrap text-xs">
                                        {this.state.errorInfo.componentStack}
                                    </pre>
                                    
                                    <div className="mt-4 text-gray-500">
                                        Error ID: {this.state.errorId}
                                    </div>
                                </div>
                            </details>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;