import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import heroBg from '../../assets/cbbc31a5-8204-4549-a528-33eee9b792bf.jfif';

const cities = ['تهران', 'مشهد', 'اصفهان', 'شیراز', 'تبریز'];

export default function Hero() {
    const [selectedCity, setSelectedCity] = useState('انتخاب شهر');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 },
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