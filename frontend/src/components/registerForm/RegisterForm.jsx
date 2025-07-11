import React from "react";
import RegisterFields from "./RegisterFields";
import RegisterError from "./RegisterError";
import RegisterSuccess from "./RegisterSuccess";
import { useNavigate } from "react-router-dom";
import { useForm } from "../../hooks/useForm";
import { registerUser } from "../../api/authApi";

const PRIMARY_COLOR = "#346ED1";

export default function RegisterForm() {
    const navigate = useNavigate();
    
    const validationSchema = {
        phone_num: (value) => value.length === 11 ? null : 'شماره تلفن باید 11 رقم باشد',
        national_code: (value) => value.length === 10 ? null : 'کد ملی باید 10 رقم باشد',
        first_name: (value) => value.trim() ? null : 'نام الزامی است',
        last_name: (value) => value.trim() ? null : 'نام خانوادگی الزامی است'
    };

    const { 
        values: form, 
        errors, 
        isSubmitting: loading,
        handleChange, 
        handleSubmit: handleFormSubmit,
        resetForm 
    } = useForm({
        phone_num: "",
        national_code: "",
        first_name: "",
        last_name: "",
        is_lawyer: false,
    }, validationSchema);

    const isFormValid = !Object.values(errors).some(error => error) && 
        form.phone_num.length === 11 &&
        form.national_code.length === 10 &&
        form.first_name.trim() &&
        form.last_name.trim();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        await handleFormSubmit(async (formData) => {
            const data = new FormData();
            data.append("phone_num", formData.phone_num);
            data.append("national_code", formData.national_code);
            data.append("first_name", formData.first_name);
            data.append("last_name", formData.last_name);
            data.append("is_lawyer", formData.is_lawyer ? "true" : "false");
            
            await registerUser(data);
            
            setTimeout(() => {
                navigate("/otp-confirm", { state: { phone_num: formData.phone_num } });
            }, 800);
        });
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
            <RegisterError error={Object.values(errors).join(', ')} />
            <RegisterSuccess success="ثبت‌نام با موفقیت انجام شد! کد تایید برای شما ارسال شد." />
            <div className="text-center mt-4 text-base">
                در وکیل تو ثبت‌نام کرده‌اید؟{' '}
                <a href="/login" className="text-blue-600 font-bold hover:underline">وارد شوید</a>
            </div>
        </form>
    );
} 