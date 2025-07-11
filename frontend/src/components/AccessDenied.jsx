import React from "react";
import { Link } from "react-router-dom";
import { useUser } from "./UserContext";

export default function AccessDenied() {
    const user = useUser();

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
                <div className="text-6xl mb-4">🚫</div>
                <h1 className="text-2xl font-bold text-gray-800 mb-4">دسترسی غیرمجاز</h1>
                <p className="text-gray-600 mb-6">
                    شما اجازه دسترسی به این بخش را ندارید.
                </p>
                <div className="space-y-3">
                    {user.isLoggedIn ? (
                        <Link
                            to={user.is_lawyer ? "/panel/lawyer/profile" : "/panel/user/profile"}
                            className="block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            بازگشت به پنل کاربری
                        </Link>
                    ) : (
                        <Link
                            to="/register"
                            className="block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            ثبت نام
                        </Link>
                    )}
                    <Link
                        to="/"
                        className="block w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        بازگشت به صفحه اصلی
                    </Link>
                </div>
            </div>
        </div>
    );
} 