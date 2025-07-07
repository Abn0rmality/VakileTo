import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BORDER_COLOR = "#BCBCBC";
const PRIMARY_COLOR = "#346ED1";

export default function RegisterPage() {
    const [form, setForm] = useState({
        phone_num: "",
        national_code: "",
        first_name: "",
        last_name: "",
        is_lawyer: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        setError("");
        setSuccess("");
    };

    const isFormValid =
        form.phone_num.length === 11 &&
        form.national_code.length === 10 &&
        form.first_name.trim() &&
        form.last_name.trim();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            // باید به صورت form-data ارسال شود
            const data = new FormData();
            data.append("phone_num", form.phone_num);
            data.append("national_code", form.national_code);
            data.append("first_name", form.first_name);
            data.append("last_name", form.last_name);
            data.append("is_lawyer", form.is_lawyer ? "true" : "false");

            const response = await axios.post(
                "/api/accounts/register/",
                data,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );
            setSuccess("ثبت‌نام با موفقیت انجام شد! کد تایید برای شما ارسال شد.");
            // هدایت به صفحه تایید کد
            setTimeout(() => {
                navigate("/otp-confirm", { state: { phone_num: form.phone_num } });
            }, 800);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "خطا در ثبت‌نام. لطفاً اطلاعات را بررسی کنید."
            );
        } finally {
            setLoading(false);
        }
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
            >
                {/* عنوان */}
                <div
                    className="rounded-md py-4 mb-8 text-center font-bold text-2xl"
                    style={{ background: PRIMARY_COLOR, color: '#fff' }}
                >
                    ثبت نام در وکیلِ تو
                </div>
                {/* شماره تلفن */}
                <input
                    type="text"
                    name="phone_num"
                    maxLength={11}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full mb-5 px-5 py-4 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-base"
                    placeholder="شماره تلفن خود را وارد کنید مثلا... 0912..."
                    value={form.phone_num}
                    onChange={e => {
                        const value = e.target.value.replace(/[^0-9]/g, "");
                        setForm(prev => ({ ...prev, phone_num: value }));
                        setError("");
                        setSuccess("");
                    }}
                />
                {/* کد ملی */}
                <input
                    type="text"
                    name="national_code"
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full mb-5 px-5 py-4 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-base"
                    placeholder="کدملی خود را وارد کنید"
                    value={form.national_code}
                    onChange={e => {
                        const value = e.target.value.replace(/[^0-9]/g, "");
                        setForm(prev => ({ ...prev, national_code: value }));
                        setError("");
                        setSuccess("");
                    }}
                />
                {/* نام و نام خانوادگی */}
                <div className="flex gap-2 mb-5">
                    <input
                        type="text"
                        name="first_name"
                        className="w-1/2 px-3 py-3 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-sm"
                        placeholder="نام خود را وارد کنید"
                        value={form.first_name}
                        onChange={handleChange}
                    />
                    <input
                        type="text"
                        name="last_name"
                        className="w-1/2 px-3 py-3 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-sm"
                        placeholder="نام خانوادگی خود را وارد کنید"
                        value={form.last_name}
                        onChange={handleChange}
                    />
                </div>
                {/* دکمه ثبت */}
                <button
                    type="submit"
                    className="w-full py-4 rounded-md text-white font-bold text-lg mb-5 transition-colors"
                    style={{ background: isFormValid && !loading ? PRIMARY_COLOR : '#BFC8D9' }}
                    disabled={!isFormValid || loading}
                >
                    {loading ? "در حال ارسال..." : "ادامه"}
                </button>
                {/* چک‌باکس وکیل */}
                <div className="flex items-center justify-center mb-4">
                    <label htmlFor="is_lawyer" className="font-bold text-base select-none text-center flex-1 flex items-center justify-center">
                        <span>آیا وکیل هستید؟ <span className="font-normal">بله وکیل هستم</span></span>
                        <input
                            type="checkbox"
                            id="is_lawyer"
                            name="is_lawyer"
                            checked={form.is_lawyer}
                            onChange={handleChange}
                            className="w-5 h-5 accent-blue-600 ml-2"
                        />
                    </label>
                </div>
                {/* پیام خطا یا موفقیت */}
                {error && <div className="text-red-600 text-sm mb-2 text-center">{error}</div>}
                {success && <div className="text-green-600 text-sm mb-2 text-center">{success}</div>}
                {/* لینک ورود */}
                <div className="text-center mt-4 text-base">
                    در وکیل تو ثبت‌نام کرده‌اید؟{' '}
                    <a href="/login" className="text-blue-600 font-bold hover:underline">وارد شوید</a>
                </div>
            </form>
        </div>
    );
}
