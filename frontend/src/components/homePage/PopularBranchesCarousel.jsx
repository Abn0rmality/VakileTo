import { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { motion, useInView } from 'framer-motion';
import { getFields } from '../../api/fieldsApi';
import { useApiData } from '../../hooks/useApiData';

export default function PopularBranchesCarousel() {
    const { data: branches, error, isLoading: loading } = useApiData(getFields, {
        key: 'fields',
        transformData: (data) =>
            Object.values(data || {}).map(field => ({
                label: field.name  // ✅ فقط name رو می‌فرسته
            }))
    });

    const prevRef = useRef(null);
    const nextRef = useRef(null);
    const [swiperInstance, setSwiperInstance] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 },
        },
    };
    const slideVariants = {
        hidden: { opacity: 0, x: 50 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    };

    return (
        <motion.div
            ref={ref}
            className="w-full max-w-6xl mx-auto mt-12"
            dir="rtl"
            style={{ marginTop: 50 }}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={containerVariants}
        >
            <div className="flex items-center justify-between mb-6 px-2">
                <motion.span variants={slideVariants} className="text-xl font-bold text-right">
                    پربازدید ترین شاخه ها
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
            <div className="relative pb-10">
                {loading ? (
                    <div className="flex justify-center items-center h-40 text-gray-500">در حال بارگذاری...</div>
                ) : error ? (
                    <div className="flex justify-center items-center h-40 text-red-500">{error}</div>
                ) : (
                    <>
                        <Swiper
                            modules={[Navigation, Pagination]}
                            slidesPerView={4}
                            spaceBetween={4}
                            navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
                            onInit={(swiper) => {
                                setSwiperInstance(swiper);
                                swiper.params.navigation.prevEl = prevRef.current;
                                swiper.params.navigation.nextEl = nextRef.current;
                                swiper.navigation.init();
                                swiper.navigation.update();
                            }}
                            pagination={{ clickable: true, el: '.custom-swiper-pagination' }}
                            breakpoints={{
                                0: { slidesPerView: 1 },
                                640: { slidesPerView: 2 },
                                1024: { slidesPerView: 4 }
                            }}
                        >
                            {(branches || []).map((branch, idx) => (
                                <SwiperSlide key={idx}>
                                    <motion.div
                                        className="bg-white rounded-2xl flex flex-col items-center w-52 h-64 mx-auto p-6 shadow-md border border-[#D9D9D9]"
                                        variants={slideVariants}
                                    >
                                        <motion.div
                                            className="w-24 h-24 bg-gray-200 rounded-full mb-6 flex items-center justify-center"
                                            style={{
                                                boxShadow: '0 2px 8px #0001',
                                                border: '1px solid #D9D9D9'
                                            }}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.4 }}
                                        >
                                            <span className="text-gray-400">تصویر</span>
                                        </motion.div>
                                        <span className="text-center text-base font-medium text-gray-800">
                                            {branch.label} {/* ✅ حالا یک string هست */}
                                        </span>
                                    </motion.div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                        <motion.button
                            ref={prevRef}
                            className="swiper-button-prev-custom absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D9D9D9] shadow-md rounded-full w-10 h-10 flex items-center justify-center cursor-pointer"
                            whileHover={{ scale: 1.1, opacity: 0.8 }}
                            transition={{ duration: 0.2 }}
                        >
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </motion.button>
                        <motion.button
                            ref={nextRef}
                            className="swiper-button-next-custom absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D9D9D9] shadow-md rounded-full w-10 h-10 flex items-center justify-center cursor-pointer"
                            whileHover={{ scale: 1.1, opacity: 0.8 }}
                            transition={{ duration: 0.2 }}
                        >
                            <svg className="w-6 h-6 text-blue-600 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </motion.button>
                    </>
                )}
                <motion.div
                    className="custom-swiper-pagination flex justify-center mt-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                />
            </div>
        </motion.div>
    );
}
