import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "./UserContext";

// کامپوننت محافظ برای پنل کاربران عادی
export const ProtectedUserRoute = ({ children }) => {
    const user = useUser();

    if (!user.isLoggedIn) {
        return <Navigate to="/register" replace />;
    }

    if (user.is_lawyer) {
        return <Navigate to="/panel/lawyer/profile" replace />;
    }

    return children;
};

// کامپوننت محافظ برای پنل وکلا
export const ProtectedLawyerRoute = ({ children }) => {
    const user = useUser();

    if (!user.isLoggedIn) {
        return <Navigate to="/register" replace />;
    }

    if (!user.is_lawyer) {
        return <Navigate to="/panel/user/profile" replace />;
    }

    return children;
}; 