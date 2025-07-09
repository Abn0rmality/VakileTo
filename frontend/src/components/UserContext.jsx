import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

// مقدار اولیه کاربر (در حالت مهمان)
const initialUser = {
    isLoggedIn: false,
    userFullName: "",
    token: null,
    is_lawyer: false,
};

const UserContext = createContext({
    ...initialUser,
    login: async (username, password) => { },
    logout: () => { },
    loadUser: () => { },
    authLoading: false,
});

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(initialUser);
    const [authLoading, setAuthLoading] = useState(false);

    // متد login (اتصال به بک‌اند با axios)
    const login = async (username, password) => {
        setAuthLoading(true);
        try {
            const response = await axios.post("/api/auth/login", { username, password });
            const { token, fullName, is_lawyer } = response.data;

            localStorage.setItem("vakil_token", token);
            setUser({ isLoggedIn: true, userFullName: fullName, token, is_lawyer });
        } catch (error) {
            console.error("Login failed", error);
            alert("ورود ناموفق بود. لطفاً مجدد تلاش کنید.");
        } finally {
            setAuthLoading(false);
        }
    };

    // متد logout
    const logout = () => {
        localStorage.removeItem("vakil_token");
        setUser(initialUser);
    };

    // بارگذاری اطلاعات کاربر از localStorage
    const loadUser = async () => {
        setAuthLoading(true);
        const token = localStorage.getItem("vakil_token");
        if (token) {
            try {
                const response = await axios.get("/api/auth/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const { fullName, is_lawyer } = response.data;
                setUser({ isLoggedIn: true, userFullName: fullName, token, is_lawyer });
            } catch (error) {
                console.error("خطا در بارگذاری کاربر", error);
                logout();
            } finally {
                setAuthLoading(false);
            }
        } else {
            // حالت توسعه: کاربر فیک وکیل
            setUser({
                isLoggedIn: true,
                userFullName: "ماهان مهرداد",
                token: "fake-token",
                is_lawyer: true,
            });
            setAuthLoading(false);
        }
    };

    // اجرای loadUser در mount اولیه (useEffect)
    useEffect(() => {
        loadUser();
    }, []);

    return (
        <UserContext.Provider value={{ ...user, login, logout, loadUser, authLoading }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext); 