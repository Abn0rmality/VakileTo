import { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { getCities } from '../../api/officesApi';

export default function CityOfficesList() {
    const [offices, setOffices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        const fetchOffices = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await getCities();
                // response is expected to be { provinceName: [city1, city2, ...], ... }
                const cityList = [];
                Object.entries(response || {}).forEach(([province, cities]) => {
                    (cities || []).forEach(city => {
                        cityList.push({ city });
                    });
                });
                setOffices(cityList);
            } catch (err) {
                setError('خطا در دریافت لیست دفاتر.');
            } finally {
                setLoading(false);
            }
        };
        fetchOffices();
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
            {loading ? (
                <div className="flex justify-center items-center h-40 text-gray-500">در حال بارگذاری...</div>
            ) : error ? (
                <div className="flex justify-center items-center h-40 text-red-500">{error}</div>
            ) : (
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
                                {/* اگر تعداد دفتر از بک‌اند آمد نمایش بده */}
                                {office.count && <div className="text-gray-400 text-xs text-right">{office.count}+ دفتر</div>}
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
            )}
        </motion.div>
    );
} 