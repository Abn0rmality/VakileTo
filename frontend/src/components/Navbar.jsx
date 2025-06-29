import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
    // فرض: اطلاعات کاربر بعد از لاگین از بک‌اند یا localStorage گرفته می‌شود
    const [user, setUser] = useState(null);

    useEffect(() => {
        // TODO: اینجا باید اطلاعات کاربر را از بک‌اند یا localStorage بگیری
        // مثال فرضی:
        // const userData = JSON.parse(localStorage.getItem('user'));
        // setUser(userData);
    }, []);

    return (
        <header
            className="w-auto bg-[#3976db] rounded-xl flex flex-row-reverse items-center justify-between px-6 py-3 mt-6"
            style={{ boxSizing: 'border-box', marginLeft: 30, marginRight: 30 }}
        >
            {/* سمت راست: عنوان */}
            <div className="flex items-center justify-end flex-shrink-0">
                <span className="text-white text-2xl font-bold mr-2 ml-2" style={{ letterSpacing: '0.5px' }}>وکیلِ تو</span>
            </div>
            {/* وسط: منو */}
            <nav className="flex-1 flex items-center justify-center">
                <ul className="flex gap-8" style={{ marginRight: 15, direction: 'rtl' }}>
                    <li>
                        <Link to="/lawyersListPage" className="text-white font-medium hover:underline">
                            لیست وکلا
                        </Link>
                    </li>
                    <li>
                        <Link to="/offices" className="text-white font-medium hover:underline">
                            دفاتر وکلا
                        </Link>
                    </li>
                    <li>
                        <Link to="/magazine" className="text-white font-medium hover:underline">
                            مجله وکالت
                        </Link>
                    </li>
                    <li>
                        <Link to="/contact" className="text-white font-medium hover:underline">
                            ارتباط با ما
                        </Link>
                    </li>
                </ul>
            </nav>
            {/* سمت چپ: دکمه‌ها */}
            <div className="flex items-center justify-start flex-shrink-0 gap-2">
                {user ? (
                    <button className="bg-transparent border border-white text-white px-4 py-1 rounded-md font-medium cursor-pointer">
                        {user.firstName} {user.lastName}
                    </button>
                ) : (
                    <>
                        <Link to="/register">
                            <button className="bg-transparent border border-white text-white px-4 py-1 rounded-md font-medium cursor-pointer">ثبت نام کاربر</button>
                        </Link>
                        <Link to="/login">
                            <button className="bg-transparent border border-white text-white px-4 py-1 rounded-md font-medium cursor-pointer">ورود کاربر</button>
                        </Link>
                    </>
                )}
            </div>
        </header>
    );
}
