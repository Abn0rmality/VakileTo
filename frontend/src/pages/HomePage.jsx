import { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import heroBg from '../assets/cbbc31a5-8204-4549-a528-33eee9b792bf.jfif';

const cities = ['تهران', 'مشهد', 'اصفهان', 'شیراز', 'تبریز'];

// Hero Component
function Hero() {
    const [selectedCity, setSelectedCity] = useState('انتخاب شهر');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [lawyers, setLawyers] = useState([]);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (selectedCity !== 'انتخاب شهر') {
            // TODO: Fetch lawyers for selected city
        }
    }, [selectedCity]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const childVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    };

    const searchBarVariants = {
        hidden: { opacity: 0, scale: 0.9 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } },
    };

    return (
        <motion.div
            ref={ref}
            className="w-full flex justify-center items-center mt-8"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={containerVariants}
        >
            <div
                className="w-full max-w-6xl rounded-2xl overflow-hidden relative flex flex-col items-center p-8"
                style={{
                    backgroundImage: `url(${heroBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    minHeight: '320px',
                }}
            >
                <div className="absolute inset-0 bg-black/40 z-0" />
                <motion.div className="relative z-10 flex flex-col items-center w-full" variants={containerVariants}>
                    <motion.h2 variants={childVariants} className="text-white text-2xl font-bold mb-2 mt-4">
                        وکیل تو
                    </motion.h2>
                    <motion.h3 variants={childVariants} className="text-white text-lg font-bold mb-6">
                        انتخاب اینترنتی بهترین وکلا در ایران
                    </motion.h3>
                    <motion.div
                        variants={searchBarVariants}
                        className="w-full max-w-xl flex items-center bg-white rounded-xl shadow-md px-2 py-2"
                    >
                        <div className="relative" style={{ zIndex: 100 }}>
                            <motion.button
                                className="flex items-center px-3 py-1 text-blue-600 font-medium rounded-lg border border-blue-100 bg-blue-50"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                type="button"
                                whileHover={{ scale: 1.05, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                transition={{ duration: 0.2 }}
                            >
                                {selectedCity}
                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </motion.button>
                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div
                                        className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg"
                                        style={{ zIndex: 9999 }}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: 'easeOut' }}
                                    >
                                        {cities.map((city) => (
                                            <motion.div
                                                key={city}
                                                className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-right"
                                                onClick={() => {
                                                    setSelectedCity(city);
                                                    setDropdownOpen(false);
                                                }}
                                                whileHover={{ backgroundColor: '#E3F2FD' }}
                                            >
                                                {city}
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <input
                            type="text"
                            className="flex-1 px-4 py-2 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-right"
                            placeholder="شهر،خدمات،وکیل خود را انتخاب کنید..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <motion.button
                            className="px-3 text-blue-600"
                            type="submit"
                            whileHover={{ scale: 1.1, color: '#1E40AF' }}
                            transition={{ duration: 0.2 }}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-2-2" />
                            </svg>
                        </motion.button>
                    </motion.div>
                </motion.div>
            </div>
        </motion.div>
    );
}

// HeroCards Component
function HeroCards() {
    const [selected, setSelected] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });
    const cards = [
        { label: 'مجله وکالت' },
        { label: 'دفاتر وکالت' },
        { label: 'مشاوره آنلاین' },
        { label: 'لیستی از بهترین وکلا' },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const cardVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    };

    return (
        <motion.div
            ref={ref}
            className="w-full flex justify-center -mt-12 relative"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={containerVariants}
        >
            <div className="flex gap-10">
                {cards.map((card, idx) => {
                    const isSelected = selected === idx;
                    return (
                        <motion.div
                            key={idx}
                            className={`group bg-white rounded-2xl flex flex-col items-center w-56 h-56 p-4 cursor-pointer transition-all duration-200 border ${
                                isSelected ? 'bg-blue-600 text-white shadow-lg' : 'hover:border-blue-600 hover:shadow-lg'
                            } shadow-md border-[#D9D9D9]`}
                            variants={cardVariants}
                            onClick={() => setSelected(idx)}
                            whileHover={{ scale: 1.05, boxShadow: '0 6px 12px rgba(0,0,0,0.15)' }}
                            animate={isSelected ? { scale: [1, 1.03, 1], transition: { duration: 0.3, repeat: 1 } } : {}}
                        >
                            <motion.div
                                className={`w-full h-28 rounded-xl mb-4 flex items-center justify-center transition-all duration-200 ${
                                    isSelected ? 'bg-blue-500' : 'bg-gray-200'
                                }`}
                                style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4, delay: 0.1 }}
                            >
                                <span className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-400'}`}>
                                    تصویر
                                </span>
                            </motion.div>
                            <span
                                className={`${
                                    isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-800'
                                } mt-2 text-center text-base font-medium`}
                            >
                                {card.label}
                            </span>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
}

// PopularBranchesCarousel Component
function PopularBranchesCarousel() {
    const [branches, setBranches] = useState([]);
    const prevRef = useRef(null);
    const nextRef = useRef(null);
    const [swiperInstance, setSwiperInstance] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        // Temp static data
        const data = [
            { label: 'وکالت کیفری' },
            { label: 'وکالت حقوقی' },
            { label: 'وکالت خانواده' },
            { label: 'وکالت ملکی' },
            { label: 'وکالت مالی' },
            { label: 'وکالت ثبت' },
        ];
        setBranches([...data, ...data]);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
            },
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
                    breakpoints={{ 0: { slidesPerView: 1 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } }}
                >
                    {branches.map((branch, idx) => (
                        <SwiperSlide key={idx}>
                            <motion.div
                                className="bg-white rounded-2xl flex flex-col items-center w-52 h-64 mx-auto p-6 shadow-md border border-[#D9D9D9]"
                                variants={slideVariants}
                            >
                                <motion.div
                                    className="w-24 h-24 bg-gray-200 rounded-full mb-6 flex items-center justify-center"
                                    style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <span className="text-gray-400">تصویر</span>
                                </motion.div>
                                <span className="text-center text-base font-medium text-gray-800">{branch.label}</span>
                            </motion.div>
                        </SwiperSlide>
                    ))}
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
                </Swiper>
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

// CityOfficesList Component
function CityOfficesList() {
    const [offices, setOffices] = useState([]);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        // Temp static data
        setOffices([
            { city: 'تهران', count: 1500 },
            { city: 'اصفهان', count: 1200 },
            { city: 'مشهد', count: 950 },
        ]);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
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
            <motion.div className="flex gap-6 flex-wrap justify-center" variants={containerVariants}>
                {offices.map((office, idx) => (
                    <motion.div
                        key={idx}
                        className="bg-white rounded-2xl flex flex-col justify-between w-72 h-32 mx-auto p-4 shadow-md border border-[#D9D9D9]"
                        variants={cardVariants}
                        whileHover={{ scale: 1.05, boxShadow: '0 6px 12px rgba(0,0,0,0.15)' }}
                    >
                        <div>
                            <div className="text-right font-medium text-sm mb-2">لیست دفاتر وکالت {office.city}</div>
                            <div className="text-gray-400 text-xs text-right">{office.count} دفتر</div>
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

// HomePage Component
export default function HomePage() {
    return (
        <div className="w-full min-h-screen bg-gray-50">
            <Hero />
            <HeroCards />
            <PopularBranchesCarousel />
            <CityOfficesList />
        </div>
    );
}