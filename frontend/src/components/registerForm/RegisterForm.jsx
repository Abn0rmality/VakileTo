import React, { useState } from "react";
import RegisterFields from "./RegisterFields";
import RegisterError from "./RegisterError";
import RegisterSuccess from "./RegisterSuccess";
import { useNavigate } from "react-router-dom";

const PRIMARY_COLOR = "#346ED1";

export default function RegisterForm() {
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

    const isFormValid =
        form.phone_num.length === 11 &&
        form.national_code.length === 10 &&
        form.first_name.trim() &&
        form.last_name.trim();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            const data = new FormData();
            data.append("phone_num", form.phone_num);
            data.append("national_code", form.national_code);
            data.append("first_name", form.first_name);
            data.append("last_name", form.last_name);
            data.append("is_lawyer", form.is_lawyer ? "true" : "false");
            // TODO: Replace with API utility
            const response = await fetch("/api/accounts/register/", {
                method: "POST",
                body: data,
            });
            if (!response.ok) throw new Error("خطا در ثبت‌نام");
            setSuccess("ثبت‌نام با موفقیت انجام شد! کد تایید برای شما ارسال شد.");
            setTimeout(() => {
                navigate("/otp-confirm", { state: { phone_num: form.phone_num } });
            }, 800);
        } catch (err) {
            setError(err.message || "خطا در ثبت‌نام. لطفاً اطلاعات را بررسی کنید.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-8 w-full max-w-md border" style={{ borderColor: "#BCBCBC" }}>
            <div className="rounded-md py-4 mb-8 text-center font-bold text-2xl" style={{ background: PRIMARY_COLOR, color: '#fff' }}>
                ثبت نام در وکیلِ تو
            </div>
            <RegisterFields form={form} onChange={handleChange} loading={loading} />
            <button
                type="submit"
                className="w-full py-4 rounded-md text-white font-bold text-lg mb-5 transition-colors"
                style={{ background: isFormValid && !loading ? PRIMARY_COLOR : '#BFC8D9' }}
                disabled={!isFormValid || loading}
            >
                {loading ? "در حال ارسال..." : "ادامه"}
            </button>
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
            <RegisterError error={error} />
            <RegisterSuccess success={success} />
            <div className="text-center mt-4 text-base">
                در وکیل تو ثبت‌نام کرده‌اید؟{' '}
                <a href="/login" className="text-blue-600 font-bold hover:underline">وارد شوید</a>
            </div>
        </form>
    );
} 