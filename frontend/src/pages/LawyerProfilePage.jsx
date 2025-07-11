import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import WarningBox from "../components/LawyerProfile/WarningBox";
import LawyerProfileHeader from "../components/LawyerProfile/LawyerProfileHeader";
import { getLawyerById } from "../api/lawyersApi";
import AboutLawyerBox from "../components/LawyerProfile/AboutLawyerBox";
import { handleApiError } from "../api/handleApiError";

export default function LawyerProfilePage() {
    const { id } = useParams();
    const [lawyer, setLawyer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchLawyer() {
            setLoading(true);
            setError(null);
            try {
                const data = await getLawyerById(id);
                setLawyer(data);
            } catch (err) {
                setError(err.message || "خطا در دریافت اطلاعات وکیل");
            } finally {
                setLoading(false);
            }
        }
        fetchLawyer();
    }, [id]);

    return (
        <div className="min-h-screen bg-gray-50 pb-10">
            <WarningBox />
            <div className="mt-6 flex flex-col md:flex-row-reverse justify-end w-full max-w-6xl mx-auto gap-6">
                {/* ستون هدر پروفایل */}
                <div className="w-full md:w-1/2 max-w-lg">
                    {loading && <div className="text-gray-500">در حال بارگذاری...</div>}
                    {error && <div className="text-danger font-bold">{error}</div>}
                    {lawyer && <LawyerProfileHeader lawyer={lawyer} />}
                </div>
                {/* ستون درباره وکیل */}
                <div className="w-full md:w-1/2 max-w-lg">
                    {lawyer && (
                        <AboutLawyerBox name={lawyer.fullName || (lawyer.first_name + ' ' + lawyer.last_name)} bio={lawyer.bio} />
                    )}
                </div>
            </div>
        </div>
    );
} 