import React, { useState, useRef, useEffect } from "react";

/**
 * props:
 *  - name: نام وکیل (برای جایگذاری در عنوان)
 *  - bio: متن بیوگرافی (ممکن است وجود نداشته باشد)
 */
export default function AboutLawyerBox({ name, bio }) {
    const [expanded, setExpanded] = useState(false);
    const [showExpand, setShowExpand] = useState(false);
    const textRef = useRef(null);

    // متن جایگزین اگر bio وجود نداشت
    const fallbackText = "بیوگرافی برای این وکیل ثبت نشده است.";
    const displayText = bio && bio.trim() ? bio : fallbackText;

    // تعداد خطوط را بررسی کن
    useEffect(() => {
        if (textRef.current) {
            const lineHeight = parseFloat(getComputedStyle(textRef.current).lineHeight);
            const height = textRef.current.scrollHeight;
            const lines = Math.round(height / lineHeight);
            setShowExpand(lines > 7);
        }
    }, [displayText]);

    return (
        <div
            className="bg-white rounded-xl shadow-md border border-[#BCBCBC] p-6 text-right max-w-xl mx-auto mt-4"
            style={{ minWidth: 320 }}
        >
            <h2 className="font-bold text-2xl mb-2">درباره وکیل {name ? ` ${name}` : ""}</h2>
            <div
                ref={textRef}
                className="text-gray-700 text-base leading-7 transition-all duration-300"
                style={{
                    maxHeight: expanded ? "none" : "14.5em", // حدود ۷ خط
                    overflow: expanded ? "visible" : "hidden",
                    position: "relative",
                }}
            >
                {displayText}
            </div>
            {showExpand && !expanded && (
                <div className="flex justify-center mt-2">
                    <button
                        onClick={() => setExpanded(true)}
                        className="focus:outline-none"
                        aria-label="نمایش بیشتر"
                    >
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#346ED1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                </div>
            )}
        </div>
    );
} 