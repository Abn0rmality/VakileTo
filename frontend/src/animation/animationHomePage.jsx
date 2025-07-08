import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const cities = ['تهران', 'مشهد', 'اصفهان', 'شیراز', 'تبریز'];

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.8, ease: "easeOut" }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3
    }
  }
};

const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

const scaleOnHover = {
  hover: { 
    scale: 1.05,
    transition: { duration: 0.2, ease: "easeInOut" }
  },
  tap: { scale: 0.98 }
};

function Hero() {
    const [selectedCity, setSelectedCity] = useState('انتخاب شهر');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [lawyers, setLawyers] = useState([]);

    useEffect(() => {
        if (selectedCity !== 'انتخاب شهر') {
            // TODO: Fetch lawyers for selected city
        }
    }, [selectedCity]);

    return (
        <motion.div 
            className="w-full flex justify-center items-center mt-8"
            initial="hidden"
            animate="visible"
            variants={fadeIn}
        >
            <div className="w-full max-w-6xl rounded-2xl overflow-hidden relative flex flex-col items-center p-8"
                style={{
                    backgroundImage: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                    minHeight: '320px'
                }}>
                <div className="absolute inset-0 bg-black/40 z-0" />
                <motion.div 
                    className="relative z-10 flex flex-col items-center w-full"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.h2 
                        className="text-white text-2xl font-bold mb-2 mt-4"
                        variants={staggerItem}
                    >
                        وکیل تو
                    </motion.h2>
                    <motion.h3 
                        className="text-white text-lg font-bold mb-6"
                        variants={staggerItem}
                    >
                        انتخاب اینترنتی بهترین وکلا در ایران
                    </motion.h3>
                    <motion.div 
                        className="w-full max-w-xl flex items-center bg-white rounded-xl shadow-md px-2 py-2"
                        variants={fadeInUp}
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="relative" style={{ zIndex: 100 }}>
                            <motion.button 
                                className="flex items-center px-3 py-1 text-blue-600 font-medium rounded-lg border border-blue-100 bg-blue-50 hover:bg-blue-100"
                                onClick={() => setDropdownOpen(!dropdownOpen)} 
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {selectedCity}
                                <motion.svg 
                                    className="w-4 h-4 ml-1" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                    animate={{ rotate: dropdownOpen ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </motion.svg>
                            </motion.button>
                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div 
                                        className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg" 
                                        style={{ zIndex: 9999 }}
                                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {cities.map((city, index) => (
                                            <motion.div 
                                                key={city} 
                                                className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-right"
                                                onClick={() => {
                                                    setSelectedCity(city);
                                                    setDropdownOpen(false);
                                                }}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                whileHover={{ backgroundColor: '#dbeafe', x: 5 }}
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
                            onChange={e => setSearch(e.target.value)}
                        />
                        <motion.button 
                            className="px-3 text-blue-600 hover:text-blue-800" 
                            type="submit"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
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

function HeroCards() {
    const [selected, setSelected] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    
    const cards = [
        { label: 'مجله وکالت' },
        { label: 'دفاتر وکالت' },
        { label: 'مشاوره آنلاین' },
        { label: 'لیستی از بهترین وکلا' },
    ];

    return (
        <motion.div 
            ref={ref}
            className="w-full flex justify-center -mt-12 relative"
            variants={staggerContainer}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
        >
            <div className="flex gap-10 flex-wrap justify-center">
                {cards.map((card, idx) => {
                    const isSelected = selected === idx;
                    return (
                        <motion.div 
                            key={idx}
                            className={`group bg-white rounded-2xl flex flex-col items-center w-56 h-56 p-4 cursor-pointer border shadow-md border-[#D9D9D9] ${isSelected ? 'bg-blue-600 text-white shadow-lg' : ''}`}
                            onClick={() => setSelected(idx)}
                            variants={staggerItem}
                            whileHover={{ 
                                scale: 1.05, 
                                y: -10,
                                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                            }}
                            whileTap={{ scale: 0.95 }}
                            animate={{
                                backgroundColor: isSelected ? '#2563eb' : '#ffffff',
                                color: isSelected ? '#ffffff' : '#1f2937'
                            }}
                            transition={{ duration: 0.3 }}
                        >
                            <motion.div 
                                className={`w-full h-28 rounded-xl mb-4 flex items-center justify-center ${isSelected ? 'bg-blue-500' : 'bg-gray-200'}`}
                                style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}
                                animate={{
                                    backgroundColor: isSelected ? '#3b82f6' : '#e5e7eb'
                                }}
                                transition={{ duration: 0.3 }}
                            >
                                <motion.span 
                                    className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-400'}`}
                                    animate={{
                                        color: isSelected ? '#ffffff' : '#9ca3af'
                                    }}
                                >
                                    تصویر
                                </motion.span>
                            </motion.div>
                            <motion.span 
                                className="mt-2 text-center text-base font-medium"
                                animate={{
                                    color: isSelected ? '#ffffff' : '#1f2937'
                                }}
                            >
                                {card.label}
                            </motion.span>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
}

function PopularBranchesCarousel() {
    const [branches, setBranches] = useState([]);
    const prevRef = useRef(null);
    const nextRef = useRef(null);
    const [swiperInstance, setSwiperInstance] = useState(null);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    useEffect(() => {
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

    return (
        <motion.div 
            ref={ref}
            className="w-full max-w-6xl mx-auto mt-12" 
            dir="rtl" 
            style={{ marginTop: 50 }}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={fadeInUp}
        >
            <motion.div 
                className="flex items-center justify-between mb-6 px-2"
                variants={staggerContainer}
            >
                <motion.span 
                    className="text-xl font-bold text-right"
                    variants={staggerItem}
                >
                    پربازدید ترین شاخه ها
                </motion.span>
                <motion.a 
                    href="#" 
                    className="flex items-center text-blue-600"
                    variants={staggerItem}
                    whileHover={{ scale: 1.05, x: -5 }}
                >
                    مشاهده کامل
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </motion.a>
            </motion.div>
            <motion.div 
                className="relative pb-10"
                variants={fadeInUp}
            >
                <Swiper
                    modules={[Navigation, Pagination]}
                    slidesPerView={4}
                    spaceBetween={4}
                    navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
                    onInit={swiper => {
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
                                whileHover={{ 
                                    scale: 1.05, 
                                    y: -5,
                                    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                                }}
                                transition={{ duration: 0.2 }}
                            >
                                <motion.div 
                                    className="w-24 h-24 bg-gray-200 rounded-full mb-6 flex items-center justify-center" 
                                    style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}
                                    whileHover={{ scale: 1.1, rotate: 5 }}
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
                        whileHover={{ scale: 1.1, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </motion.button>
                    <motion.button 
                        ref={nextRef} 
                        className="swiper-button-next-custom absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D9D9D9] shadow-md rounded-full w-10 h-10 flex items-center justify-center cursor-pointer"
                        whileHover={{ scale: 1.1, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <svg className="w-6 h-6 text-blue-600 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </motion.button>
                </Swiper>
                <div className="custom-swiper-pagination flex justify-center mt-6" />
            </motion.div>
        </motion.div>
    );
}

function CityOfficesList() {
    const [offices, setOffices] = useState([]);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    
    useEffect(() => {
        setOffices([
            { city: 'تهران', count: 1500 },
            { city: 'اصفهان', count: 1200 },
            { city: 'مشهد', count: 950 },
        ]);
    }, []);

    return (
        <motion.div 
            ref={ref}
            className="w-full max-w-6xl mx-auto mt-12 mb-12" 
            dir="rtl"
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={staggerContainer}
        >
            <motion.div 
                className="flex items-center justify-between mb-6 px-2"
                variants={staggerItem}
            >
                <span className="text-xl font-bold text-right">دفاتر وکالت شهر شما</span>
                <motion.a 
                    href="#" 
                    className="flex items-center text-blue-600"
                    whileHover={{ scale: 1.05, x: -5 }}
                >
                    مشاهده کامل
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </motion.a>
            </motion.div>
            <motion.div 
                className="flex gap-6 flex-wrap justify-center"
                variants={staggerContainer}
            >
                {offices.map((office, idx) => (
                    <motion.div 
                        key={idx} 
                        className="bg-white rounded-2xl flex flex-col justify-between w-72 h-32 mx-auto p-4 shadow-md border border-[#D9D9D9]"
                        variants={staggerItem}
                        whileHover={{ 
                            scale: 1.05, 
                            y: -5,
                            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                        }}
                        transition={{ duration: 0.2 }}
                    >
                        <div>
                            <div className="text-right font-medium text-sm mb-2">لیست دفاتر وکالت {office.city}</div>
                            <motion.div 
                                className="text-gray-400 text-xs text-right"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 + idx * 0.1 }}
                            >
                                {office.count} دفتر
                            </motion.div>
                        </div>
                        <motion.a 
                            href="#" 
                            className="flex items-center text-blue-600 text-xs font-medium mt-2"
                            whileHover={{ x: -5, color: "#1d4ed8" }}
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

export default function AnimatedHomePage() {
    return (
        <motion.div 
            className="w-full min-h-screen bg-gray-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <Hero />
            <HeroCards />
            <PopularBranchesCarousel />
            <CityOfficesList />
        </motion.div>
    );
}