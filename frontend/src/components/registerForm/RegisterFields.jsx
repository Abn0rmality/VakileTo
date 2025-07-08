import React from "react";

export default function RegisterFields({ form, onChange, loading }) {
    return (
        <>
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
                    onChange({ target: { name: "phone_num", value } });
                }}
                disabled={loading}
            />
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
                    onChange({ target: { name: "national_code", value } });
                }}
                disabled={loading}
            />
            <div className="flex gap-2 mb-5">
                <input
                    type="text"
                    name="first_name"
                    className="w-1/2 px-3 py-3 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-sm"
                    placeholder="نام خود را وارد کنید"
                    value={form.first_name}
                    onChange={onChange}
                    disabled={loading}
                />
                <input
                    type="text"
                    name="last_name"
                    className="w-1/2 px-3 py-3 rounded-md border border-gray-300 focus:border-blue-500 outline-none text-sm"
                    placeholder="نام خانوادگی خود را وارد کنید"
                    value={form.last_name}
                    onChange={onChange}
                    disabled={loading}
                />
            </div>
        </>
    );
} 