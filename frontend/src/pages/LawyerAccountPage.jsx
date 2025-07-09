import React from "react";
import LawyerSidebar from "../components/LawyerPanel/LawyerSidebar";
import { useUser } from "../components/UserContext";
import LawyerAccountForm from "../components/LawyerPanel/LawyerAccountForm";

export default function LawyerAccountPage() {
    const user = useUser();

    const handleSubmit = (data) => {
        // اینجا می‌توانید اطلاعات را به سرور ارسال کنید
        console.log("اطلاعات فرم:", data);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row-reverse gap-6 w-full max-w-7xl mx-auto">
            <div className="md:w-1/4 w-full">
                <LawyerSidebar />
            </div>
            <div className="flex-1 flex flex-col gap-6 p-6">
                <h1 className="text-2xl font-bold mb-4">اطلاعات کاربری</h1>
                <div className="bg-white rounded-xl shadow p-6">
                    <LawyerAccountForm onSubmit={handleSubmit} />
                </div>
            </div>
        </div>
    );
} 