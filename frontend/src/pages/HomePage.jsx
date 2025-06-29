import { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import heroBg from '../assets/cbbc31a5-8204-4549-a528-33eee9b792bf.jfif';

const cities = ['تهران', 'مشهد', 'اصفهان', 'شیراز', 'تبریز'];

function Hero() {
    const [selectedCity, setSelectedCity] = useState('انتخاب شهر');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [lawyers, setLawyers] = useState([]);

    useEffect(() => {
        if (selectedCity !== 'انتخاب شهر') {
            // TODO: Fetch lawyers for selected city
            // Example:
            // fetch(`/api/lawyers?city=${selectedCity}`)
            //   .then(res => res.json())
            //   .then(data => setLawyers(data));
        }
    }, [selectedCity]);

    return (
        <div className="w-full flex justify-center items-center mt-8">
            <div className="w-full max-w-6xl rounded-2xl overflow-hidden relative flex flex-col items-center p-8"
                style={{
                    backgroundImage: `url(${heroBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    minHeight: '320px'
                }}>
                <div className="absolute inset-0 bg-black/40 z-0" />
                <div className="relative z-10 flex flex-col items-center w-full">
                    <h2 className="text-white text-2xl font-bold mb-2 mt-4">وکیل تو</h2>
                    <h3 className="text-white text-lg font-bold mb-6">انتخاب اینترنتی بهترین وکلا در ایران</h3>
                    <div className="w-full max-w-xl flex items-center bg-white rounded-xl shadow-md px-2 py-2">
                        <div className="relative" style={{ zIndex: 100 }}>
                            <button className="flex items-center px-3 py-1 text-blue-600 font-medium rounded-lg border border-blue-100 bg-blue-50 hover:bg-blue-100"
                                onClick={() => setDropdownOpen(!dropdownOpen)} type="button">
                                {selectedCity}
                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {dropdownOpen && (
                                <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg" style={{ zIndex: 9999 }}>
                                    {cities.map((city) => (
                                        <div key={city} className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-right"
                                            onClick={() => {
                                                setSelectedCity(city);
                                                setDropdownOpen(false);
                                            }}>{city}</div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <input
                            type="text"
                            className="flex-1 px-4 py-2 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-right"
                            placeholder="شهر،خدمات،وکیل خود را انتخاب کنید..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                        <button className="px-3 text-blue-600 hover:text-blue-800" type="submit">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-2-2" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function HeroCards() {
    const [selected, setSelected] = useState(null);
    const cards = [
        { label: 'مجله وکالت' },
        { label: 'دفاتر وکالت' },
        { label: 'مشاوره آنلاین' },
        { label: 'لیستی از بهترین وکلا' },
    ];
    return (
        <div className="w-full flex justify-center -mt-12 relative">
            <div className="flex gap-10">
                {cards.map((card, idx) => {
                    const isSelected = selected === idx;
                    return (
                        <div key={idx}
                            className={`group bg-white rounded-2xl flex flex-col items-center w-56 h-56 p-4 cursor-pointer transition-all duration-200 border ${isSelected ? 'bg-blue-600 text-white shadow-lg' : 'hover:border-blue-600 hover:shadow-lg'} shadow-md border-[#D9D9D9]`}
                            onClick={() => setSelected(idx)}>
                            <div className={`w-full h-28 rounded-xl mb-4 flex items-center justify-center transition-all duration-200 ${isSelected ? 'bg-blue-500' : 'bg-gray-200'}`}
                                style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}>
                                <span className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-400'}`}>تصویر</span>
                            </div>
                            <span className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-800'} mt-2 text-center text-base font-medium`}>{card.label}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function PopularBranchesCarousel() {
    const [branches, setBranches] = useState([]);
    const prevRef = useRef(null);
    const nextRef = useRef(null);
    const [swiperInstance, setSwiperInstance] = useState(null);

    useEffect(() => {
        // TODO: Fetch popular branches from backend
        // fetch('/api/branches')
        //   .then(res => res.json())
        //   .then(data => setBranches([...data, ...data]));
        // Temp static data, doubled for more slides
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
        <div className="w-full max-w-6xl mx-auto mt-12" dir="rtl" style={{ marginTop: 50 }}>
            <div className="flex items-center justify-between mb-6 px-2">
                <span className="text-xl font-bold text-right">پربازدید ترین شاخه ها</span>
                <a href="#" className="flex items-center text-blue-600">
                    مشاهده کامل
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </a>
            </div>
            <div className="relative pb-10">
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
                            <div className="bg-white rounded-2xl flex flex-col items-center w-52 h-64 mx-auto p-6 shadow-md border border-[#D9D9D9]">
                                <div className="w-24 h-24 bg-gray-200 rounded-full mb-6 flex items-center justify-center" style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}>
                                    <span className="text-gray-400">تصویر</span>
                                </div>
                                <span className="text-center text-base font-medium text-gray-800">{branch.label}</span>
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
                <div className="custom-swiper-pagination flex justify-center mt-6" />
            </div>
        </div>
    );
}

function CityOfficesList() {
    const [offices, setOffices] = useState([]);
    useEffect(() => {
        // TODO: Fetch city offices data from backend
        // fetch('/api/offices')
        //   .then(res => res.json())
        //   .then(data => setOffices(data));
        // Temp static data
        setOffices([
            { city: 'تهران', count: 1500 },
            { city: 'اصفهان', count: 1200 },
            { city: 'مشهد', count: 950 },
        ]);
    }, []);
    return (
        <div className="w-full max-w-6xl mx-auto mt-12 mb-12" dir="rtl">
            <div className="flex items-center justify-between mb-6 px-2">
                <span className="text-xl font-bold text-right">دفاتر وکالت شهر شما</span>
                <a href="#" className="flex items-center text-blue-600">
                    مشاهده کامل
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </a>
            </div>
            <div className="flex gap-6 flex-wrap justify-center">
                {offices.map((office, idx) => (
                    <div key={idx} className="bg-white rounded-2xl flex flex-col justify-between w-72 h-32 mx-auto p-4 shadow-md border border-[#D9D9D9]">
                        <div>
                            <div className="text-right font-medium text-sm mb-2">لیست دفاتر وکالت {office.city}</div>
                            <div className="text-gray-400 text-xs text-right">{office.count} دفتر</div>
                        </div>
                        <a href="#" className="flex items-center text-blue-600 text-xs font-medium mt-2">
                            مشاهده همه
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
}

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