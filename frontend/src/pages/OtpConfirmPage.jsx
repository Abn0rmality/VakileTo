import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { handleApiError } from "../api/handleApiError";

const BORDER_COLOR = "#BCBCBC";
const PRIMARY_COLOR = "#346ED1";
const RESEND_COLOR = "#346ED1";
const OTP_LENGTH = 6;
const TIMER_SECONDS = 60;

export default function OtpConfirmPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const phone_num = location.state?.phone_num;
    const isLogin = location.state?.fromLogin;

    // فقط اگر واقعا در مسیر otp-confirm هستیم و شماره تلفن نداریم، ریدایرکت کن
    useEffect(() => {
        if (window.location.pathname === "/otp-confirm" && !phone_num) {
            navigate("/register");
        }
    }, [phone_num, navigate]);

    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
    const inputsRef = useRef([]);
    const [timer, setTimer] = useState(TIMER_SECONDS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [resendActive, setResendActive] = useState(false);

    // تایمر
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        } else {
            setResendActive(true);
        }
    }, [timer]);

    // جابجایی خودکار بین فیلدها
    const handleChange = (e, idx) => {
        const value = e.target.value.replace(/[^0-9]/g, "");
        const newOtp = [...otp];
        if (value) {
            newOtp[idx] = value[value.length - 1];
            setOtp(newOtp);
            if (idx < OTP_LENGTH - 1) {
                inputsRef.current[idx + 1].focus();
            }
        } else {
            newOtp[idx] = "";
            setOtp(newOtp);
        }
        setError("");
        setSuccess("");
    };

    const handleKeyDown = (e, idx) => {
        if (e.key === "Backspace") {
            if (otp[idx]) {
                // اگر فیلد مقدار داشت، فقط مقدار را پاک کن
                const newOtp = [...otp];
                newOtp[idx] = "";
                setOtp(newOtp);
            } else if (idx > 0) {
                // اگر فیلد خالی بود، برو به قبلی
                inputsRef.current[idx - 1].focus();
            }
        }
    };

    const handlePaste = (e) => {
        const paste = e.clipboardData.getData("text").slice(0, OTP_LENGTH).replace(/[^0-9]/g, "");
        if (paste.length === OTP_LENGTH) {
            setOtp(paste.split(""));
            inputsRef.current[OTP_LENGTH - 1].focus();
        }
    };

    const isOtpComplete = otp.every((d) => d.length === 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isOtpComplete) return;
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            // فرض: شماره تلفن یا session در بک‌اند ذخیره شده و فقط کد لازم است
            const data = new FormData();
            data.append("code", otp.join(""));
            const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/accounts/otp-confirm/`, data, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSuccess("کد تایید شد! ثبت‌نام با موفقیت انجام شد.");
            // اینجا می‌توانی کاربر را به صفحه اصلی یا داشبورد هدایت کنی
        } catch (err) {
            const errorMessage = err.response?.data?.detail ||
                err.response?.data?.message ||
                "کد وارد شده صحیح نیست یا منقضی شده است.";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError("");
        setSuccess("");
        setTimer(TIMER_SECONDS);
        setResendActive(false);
        // فرض: باید دوباره درخواست ثبت‌نام یا ارسال کد بدهی (اینجا فقط پیام تستی)
        setSuccess("کد مجدداً ارسال شد!");
    };

    return (
        <div
            className="flex items-center justify-center min-h-screen bg-gray-50"
            style={{ direction: "rtl" }}
        >
            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-md p-8 w-full max-w-md border"
                style={{ borderColor: BORDER_COLOR }}
                autoComplete="off"
            >
                {/* عنوان */}
                <div
                    className="rounded-md py-4 mb-8 text-center font-bold text-2xl"
                    style={{ background: PRIMARY_COLOR, color: "#fff" }}
                >
                    {isLogin ? "ورود در وکیل تو" : "ثبت نام در وکیلِ تو"}
                </div>
                {/* متن راهنما */}
                <div className="text-center mb-6 text-base font-medium text-gray-700">
                    برای ساخت حساب جدید لطفا کد پیامک شده را وارد نمایید
                </div>
                {/* فیلدهای کد */}
                <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
                    {otp.map((digit, idx) => (
                        <input
                            key={idx}
                            ref={(el) => (inputsRef.current[idx] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            className="w-12 h-12 text-center text-2xl border border-gray-300 rounded-md focus:border-blue-500 outline-none"
                            value={otp[idx]}
                            onChange={(e) => handleChange(e, idx)}
                            onKeyDown={(e) => handleKeyDown(e, idx)}
                            style={{ fontFamily: 'inherit' }}
                        />
                    ))}
                </div>
                {/* تایمر و تلاش مجدد */}
                <div className="text-center text-sm mb-6">
                    {timer > 0 ? (
                        <span className="text-gray-500">
                            {`00:${timer.toString().padStart(2, "0")}`} مانده تا دریافت کد مجدد
                        </span>
                    ) : (
                        <button
                            type="button"
                            className="text-blue-600 font-bold hover:underline"
                            style={{ color: RESEND_COLOR }}
                            onClick={handleResend}
                        >
                            کد برایتان ارسال نشد؟ تلاش مجدد
                        </button>
                    )}
                </div>
                {/* دکمه تایید */}
                <button
                    type="submit"
                    className="w-full py-4 rounded-md text-white font-bold text-lg mb-2 transition-colors"
                    style={{ background: isOtpComplete && !loading ? PRIMARY_COLOR : '#BFC8D9' }}
                    disabled={!isOtpComplete || loading}
                >
                    {loading ? "در حال تایید..." : "تایید"}
                </button>
                {/* پیام خطا یا موفقیت */}
                {error && <div className="text-red-600 text-sm mb-2 text-center">{error}</div>}
                {success && <div className="text-green-600 text-sm mb-2 text-center">{success}</div>}
            </form>
        </div>
    );
}
