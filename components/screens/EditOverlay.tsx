'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INVESTOR_TYPES, PRODUCTS, PRODUCT_DESCRIPTIONS } from '../../lib/constants';
import { numberToKorean } from '../../lib/utils';

interface EditOverlayProps {
    show: boolean;
    onClose: () => void;
    currentAmount: string;
    currentType: string | null;
    currentProduct: string | null;
    onApply: (amount: string, type: string, product: string) => void;
}

export default function EditOverlay({ show, onClose, currentAmount, currentType, currentProduct, onApply }: EditOverlayProps) {
    const [amount, setAmount] = useState('');
    const [type, setType] = useState(currentType);
    const [product, setProduct] = useState(currentProduct);

    useEffect(() => {
        if (show) {
            setAmount(parseInt(currentAmount).toLocaleString('ko-KR'));
            setType(currentType);
            setProduct(currentProduct);
        }
    }, [show, currentAmount, currentType, currentProduct]);

    const handleAmountInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^\d]/g, '');
        setAmount(value ? parseInt(value).toLocaleString('ko-KR') : '');
    };

    const handleApply = () => {
        const rawAmount = amount.replace(/,/g, '');
        if (rawAmount && type && product) {
            onApply(rawAmount, type, product);
            onClose();
        }
    };

    const numericAmount = parseInt(amount.replace(/,/g, '')) || 0;

    return (
        <AnimatePresence>
            {show && (
                <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 font-sans">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#001A1A]/70 backdrop-blur-md"
                        onClick={onClose}
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative bg-[#F8F9F8] w-full sm:max-w-[480px] rounded-t-[24px] sm:rounded-[32px] shadow-2xl overflow-hidden border border-white/20 max-h-[90vh] sm:max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="px-5 sm:px-8 pt-5 sm:pt-6 pb-3 sm:pb-4 text-center border-b border-primary/5">
                            <h2 className="text-[18px] sm:text-[20px] font-bold text-primary tracking-tight">시뮬레이션 조건 수정</h2>
                            <p className="text-[11px] sm:text-[12px] text-primary/40 mt-1 font-medium italic opacity-70">원하시는 조건으로 시뮬레이션을 다시 구성합니다</p>
                        </div>

                        <div className="px-5 sm:px-8 py-4 sm:py-5 space-y-4 sm:space-y-5 max-h-[60vh] sm:max-h-[65vh] overflow-y-auto custom-scrollbar">
                            {/* 1. Amount Section */}
                            <section>
                                <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">운용 자산 규모</label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        value={amount}
                                        onChange={handleAmountInput}
                                        className="w-full bg-white border-2 border-primary/5 rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3 text-[15px] sm:text-[17px] font-black text-primary focus:outline-none focus:border-primary/20 transition-all placeholder:text-primary/10 shadow-sm group-hover:border-primary/5"
                                        placeholder="금액 입력"
                                    />
                                    <span className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 text-primary/20 font-bold text-[13px] sm:text-[14px]">원</span>
                                </div>
                                <div className="mt-1.5 h-4">
                                    {numericAmount > 0 && (
                                        <motion.p
                                            initial={{ opacity: 0, x: -5 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="text-[11px] sm:text-[12px] text-primary/70 font-bold pl-1"
                                        >
                                            {numberToKorean(numericAmount)}
                                        </motion.p>
                                    )}
                                </div>
                            </section>

                            {/* 2. Investor Type Section */}
                            <section>
                                <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">투자자 구분</label>
                                <div className="flex bg-primary/5 p-1 sm:p-1.5 rounded-[16px] sm:rounded-[20px] relative h-[42px] sm:h-[48px]">
                                    {INVESTOR_TYPES.map(t => {
                                        const isSelected = type === t.code;
                                        return (
                                            <button
                                                key={t.code}
                                                onClick={() => setType(t.code)}
                                                className="relative flex-1 z-10 flex items-center justify-center p-1"
                                            >
                                                {isSelected && (
                                                    <motion.div
                                                        layoutId="edit-type-pill"
                                                        className="absolute inset-0 bg-white rounded-[12px] sm:rounded-[15px] shadow-md border border-primary/5"
                                                        transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}
                                                    />
                                                )}
                                                <div className="relative z-20 flex items-center gap-1.5">
                                                    <span className={`text-[12px] sm:text-[13px] transition-all duration-300 ${isSelected ? 'font-black text-primary' : 'font-bold text-primary/30 hover:text-primary/50'}`}>
                                                        {t.name}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* 3. Product Section */}
                            <section>
                                <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">투자 상품 선택</label>
                                <div className="space-y-1.5">
                                    {PRODUCTS.map((p) => {
                                        const isSelected = product === p.code;
                                        const isHighestReturn = p.code === 'year2';
                                        return (
                                            <button
                                                key={p.code}
                                                onClick={() => setProduct(p.code)}
                                                className={`w-full text-left px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl transition-all duration-300 relative border-2
                                                    ${isSelected
                                                        ? 'bg-primary-light border-primary/10 shadow-sm'
                                                        : 'bg-white border-transparent hover:border-primary/5'}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[13px] sm:text-[14.5px] ${isSelected ? 'font-black text-primary' : 'font-bold text-primary/80'}`}>
                                                                {p.name}
                                                            </span>
                                                            {isHighestReturn && (
                                                                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md font-black uppercase tracking-wider border shadow-sm bg-emerald-50 text-emerald-600 border-emerald-200">
                                                                    최고 수익
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className={`text-[10px] sm:text-[11.5px] ${isSelected ? 'text-primary/60 font-medium' : 'text-primary/20 font-normal mt-[-1px]'}`}>
                                                            {PRODUCT_DESCRIPTIONS[p.code]}
                                                        </span>
                                                    </div>
                                                    <div className="text-right flex flex-col items-end">
                                                        <span className={`text-[14px] sm:text-[16px] tabular-nums ${isSelected ? 'font-black text-primary' : 'font-bold text-primary/30'}`}>
                                                            {p.rate}<span className="text-[10px] sm:text-[11px] ml-0.5">%</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        </div>

                        {/* Footer Buttons */}
                        <div className="px-5 sm:px-8 py-4 sm:py-5 bg-white border-t border-primary/5 flex gap-3 sm:gap-4">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-[14px] sm:text-[15px] font-bold text-primary/30 hover:text-primary hover:bg-primary/5 transition-all outline-none"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleApply}
                                disabled={!amount || !type || !product}
                                className="flex-[2] bg-primary text-white py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-[14px] sm:text-[15px] font-black shadow-xl shadow-primary/20 hover:shadow-2xl hover:translate-y-[-2px] active:translate-y-[0px] transition-all disabled:opacity-10 disabled:cursor-not-allowed outline-none"
                            >
                                적용하기
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
