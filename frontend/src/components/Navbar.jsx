import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useUser } from "./UserContext";

const Navbar = () => {
    const { isLoggedIn, userFullName, is_lawyer } = useUser();

    // لینک‌های منو
    const menuLinks = [
        { label: "لیست وکلا", href: "/lawyers" },
        { label: "مشاوره آنلاین", href: "/consultation" },
        { label: "دفاتر وکلا", href: "/offices" },
        { label: "مجله وکالت", href: "/magazine" },
        { label: "ارتباط با ما", href: "/contact" },
    ];

    return (
        <nav
            className="mt-6 ml-6 mr-6 rounded-xl px-8 py-3 flex items-center justify-between shadow-md"
            style={{ backgroundColor: '#346ED1' }}
            dir="rtl"
        >
            {/* لوگو */}
            <div className="text-white text-xl font-bold ml-4 select-none">وکیلِ تو</div>

            {/* لینک‌های منو */}
            <div
                className="flex-1 flex justify-center"
                style={{ transform: "translateX(15px)" }}
            >
                {menuLinks.map((link) => (
                    <motion.div
                        key={link.label}
                        whileHover={{ scale: 1.11 }}
                        style={{ display: "inline-block" }}
                    >
                        <Link
                            to={link.href}
                            className="text-white mx-4 text-sm font-medium transition-all duration-150"
                        >
                            {link.label}
                        </Link>
                    </motion.div>
                ))}
            </div>

            {/* دکمه‌های ورود/ثبت‌نام یا نام کاربر */}
            <div className="flex items-center gap-2 mr-4">
                {isLoggedIn ? (
                    <Link
                        to={is_lawyer ? "/panel/lawyer/profile" : "/panel/user/profile"}
                        className="bg-transparent text-white border border-white rounded-md px-4 py-1 text-sm font-semibold hover:bg-blue-700 transition-all duration-150"
                    >
                        {userFullName}
                    </Link>
                ) : (
                    <>
                        <Link
                            to="/register"
                            className="border border-white text-white rounded-md px-4 py-1 text-sm font-semibold hover:bg-blue-700 transition-all duration-150"
                        >
                            ثبت نام کاربر
                        </Link>
                        <Link
                            to="/login"
                            className="border border-white text-white rounded-md px-4 py-1 text-sm font-semibold hover:bg-blue-700 transition-all duration-150"
                        >
                            ورود کاربر
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
