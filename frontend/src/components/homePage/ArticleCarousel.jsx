import { useState, useRef, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { motion, useInView } from 'framer-motion';
import { getArticles } from '../../api/articlesApi';

export default function ArticleCarousel({ isAdmin = false }) {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const prevRef = useRef(null);
    const nextRef = useRef(null);
    const [navigation, setNavigation] = useState({ prevEl: null, nextEl: null });
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        setNavigation({
            prevEl: prevRef.current,
            nextEl: nextRef.current,
        });
    }, []);

    useEffect(() => {
        const fetchArticles = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await getArticles();
                setArticles(Array.isArray(data) ? data : []);
            } catch (err) {
                setError('خطا در دریافت مقالات.');
                setArticles([]);
            } finally {
                setLoading(false);
            }
        };
        fetchArticles();
    }, []);

    return (
        <motion.div
            ref={ref}
            className="w-full max-w-6xl mx-auto mt-12"
            dir="rtl"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
        >
            <div className="flex items-center justify-between mb-6 px-2">
                <span className="text-xl font-bold text-right">مقالات وکالت</span>
            </div>
            <div className="relative pb-10">
                {loading ? (
                    <div className="flex justify-center items-center h-40 text-gray-500">در حال بارگذاری...</div>
                ) : error ? (
                    <div className="flex justify-center items-center h-40 text-red-500">{error}</div>
                ) : (
                    <Swiper
                        modules={[Navigation, Pagination]}
                        slidesPerView={3}
                        spaceBetween={16}
                        navigation={navigation}
                        pagination={{ clickable: true, el: '.custom-swiper-pagination-articles' }}
                        breakpoints={{ 0: { slidesPerView: 1 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
                    >
                        {articles.map((article) => (
                            <SwiperSlide key={article.id}>
                                <div className="bg-white rounded-xl flex flex-col items-center w-80 h-64 mx-auto p-4 shadow-md border border-[#D9D9D9]">
                                    <div className="w-full h-32 bg-gray-200 rounded-md mb-4 flex items-center justify-center"></div>
                                    <div className="w-full flex flex-col flex-1 justify-between">
                                        <div className="text-center font-medium text-base text-gray-800 mb-2">{article.title}</div>
                                        <div className="flex items-center justify-between w-full mt-auto">
                                            <span className="text-xs text-gray-400">{article.created_at ? new Date(article.created_at).toLocaleDateString('fa-IR') : ''}</span>
                                            <button className="bg-blue-600 text-white text-xs rounded-md px-4 py-1">مشاهده</button>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))}
                        <button ref={prevRef} className="swiper-button-prev-custom absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D9D9D9] shadow-md rounded-full w-10 h-10 flex items-center justify-center cursor-pointer">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        <button ref={nextRef} className="swiper-button-next-custom absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D9D9D9] shadow-md rounded-full w-10 h-10 flex items-center justify-center cursor-pointer">
                            <svg className="w-6 h-6 text-blue-600 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </Swiper>
                )}
                <div className="custom-swiper-pagination-articles flex justify-center mt-6" />
            </div>
        </motion.div>
    );
} 