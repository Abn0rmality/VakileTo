import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendLoginOtp } from "../api/authApi";

const PRIMARY_COLOR = "#346ED1";
const BORDER_COLOR = "#BCBCBC";

export default function LoginPage() {
    const [value, setValue] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setValue(e.target.value);
        setError("");
    };

    const isValid = () => {
        // ساده: یا ایمیل یا شماره موبایل 11 رقمی
        const phoneRegex = /^09\d{9}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return phoneRegex.test(value) || emailRegex.test(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isValid()) {
            setError("لطفا ایمیل یا شماره موبایل معتبر وارد کنید");
            return;
        }
        setLoading(true);
        setError("");
        try {
            await sendLoginOtp(value);
            navigate("/otp-confirm", { state: { phone_num: value, fromLogin: true } });
        } catch (err) {
            setError(err?.message || "خطا در ارسال کد ورود");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50" style={{ direction: "rtl" }}>
            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-md p-8 w-full max-w-md border"
                style={{ borderColor: BORDER_COLOR }}
                autoComplete="off"
            >
                <div
                    className="rounded-md py-4 mb-8 text-center font-bold text-2xl"
                    style={{ background: PRIMARY_COLOR, color: "#fff" }}
                >
                    ورود در وکیل تو
                </div>
                <div className="text-center mb-6 text-base font-medium text-gray-700">
                    لطفا شماره موبایل یا ایمیل خود را وارد کنید
                </div>
                <input
                    type="text"
                    name="login"
                    className="w-full mb-5 px-5 py-4 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-base"
                    placeholder="مثلا...0912... یا example@gmail.com"
                    value={value}
                    onChange={handleChange}
                    disabled={loading}
                />
                {error && <div className="text-red-600 text-sm mb-2 text-center">{error}</div>}
                <button
                    type="submit"
                    className="w-full py-4 rounded-md text-white font-bold text-lg mb-5 transition-colors"
                    style={{ background: isValid() && !loading ? PRIMARY_COLOR : '#BFC8D9' }}
                    disabled={!isValid() || loading}
                >
                    {loading ? "در حال ارسال..." : "ادامه"}
                </button>
                <div className="text-center mt-4 text-base">
                    هنوز اکانت نداری؟{' '}
                    <a href="/register" className="text-blue-600 font-bold hover:underline">ثبت نام کنید</a>
                </div>
            </form>
        </div>
    );
} 