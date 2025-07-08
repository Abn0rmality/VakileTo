import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export default function HeroCards() {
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
                            className={`group bg-white rounded-2xl flex flex-col items-center w-56 h-56 p-4 cursor-pointer transition-all duration-200 border ${isSelected ? 'bg-blue-600 text-white shadow-lg' : 'hover:border-blue-600 hover:shadow-lg'} shadow-md border-[#D9D9D9]`}
                            variants={cardVariants}
                            onClick={() => setSelected(idx)}
                            whileHover={{ scale: 1.05, boxShadow: '0 6px 12px rgba(0,0,0,0.15)' }}
                            animate={isSelected ? { scale: [1, 1.03, 1], transition: { duration: 0.3, repeat: 1 } } : {}}
                        >
                            <motion.div
                                className={`w-full h-28 rounded-xl mb-4 flex items-center justify-center transition-all duration-200 ${isSelected ? 'bg-blue-500' : 'bg-gray-200'}`}
                                style={{ boxShadow: '0 2px 8px #0001', border: '1px solid #D9D9D9' }}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4, delay: 0.1 }}
                            >
                                <span className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-400'}`}>تصویر</span>
                            </motion.div>
                            <span className={`${isSelected ? 'text-white' : 'group-hover:text-blue-600 text-gray-800'} mt-2 text-center text-base font-medium`}>
                                {card.label}
                            </span>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
} 