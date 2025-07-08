import { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';

export default function CityOfficesList() {
    const [offices, setOffices] = useState([]);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        setOffices([
            { city: 'تهران', count: 1500 },
            { city: 'اصفهان', count: 1200 },
            { city: 'مشهد', count: 950 },
            { city: 'آمل', count: 950 },
            { city: 'گرگان', count: 950 },
            { city: 'شیراز', count: 950 },
            { city: 'اهواز', count: 950 },
            { city: 'سنندج', count: 950 },
            { city: 'رشت', count: 950 },
        ]);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 },
        },
    };
    const cardVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    };

    return (
        <motion.div
            ref={ref}
            className="w-full max-w-6xl mx-auto mt-12 mb-12"
            dir="rtl"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={containerVariants}
        >
            <div className="flex items-center justify-between mb-6 px-2">
                <motion.span variants={cardVariants} className="text-xl font-bold text-right">
                    دفاتر وکالت شهر شما
                </motion.span>
                <motion.a
                    href="#"
                    className="flex items-center text-blue-600"
                    whileHover={{ x: -5, color: '#1E40AF' }}
                    transition={{ duration: 0.2 }}
                >
                    مشاهده کامل
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </motion.a>
            </div>
            <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-items-center"
                variants={containerVariants}
            >
                {offices.map((office, idx) => (
                    <motion.div
                        key={idx}
                        className="bg-white rounded-2xl flex flex-col justify-between w-72 h-32 mx-auto p-4 shadow-md border border-[#D9D9D9]"
                        variants={cardVariants}
                        whileHover={{ scale: 1.05, boxShadow: '0 6px 12px rgba(0,0,0,0.15)' }}
                    >
                        <div>
                            <div className="text-right font-medium text-sm mb-2">لیست دفاتر وکالت {office.city}</div>
                            <div className="text-gray-400 text-xs text-right">{office.count}+ دفتر</div>
                        </div>
                        <motion.a
                            href="#"
                            className="flex items-center text-blue-600 text-xs font-medium mt-2"
                            whileHover={{ x: -5, color: '#1E40AF' }}
                            transition={{ duration: 0.2 }}
                        >
                            مشاهده همه
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </motion.a>
                    </motion.div>
                ))}
            </motion.div>
        </motion.div>
    );
} 