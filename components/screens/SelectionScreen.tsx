import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { numberToKorean } from '../../lib/utils';
import { INVESTOR_TYPES, PRODUCTS, PRODUCT_DESCRIPTIONS } from '../../lib/constants';

interface SelectionScreenProps {
    amount: string;
    onAmountEdit: () => void;

    selectedType: string | null;
    onTypeSelect: (code: string) => void;
    showTypeSelector: boolean;

    selectedProduct: string | null;
    onProductSelect: (code: string) => void;
    showProductSelector: boolean;

    onShowResult: () => void;
}

export default function SelectionScreen({
    amount,
    onAmountEdit,
    selectedType,
    onTypeSelect,
    showTypeSelector,
    selectedProduct,
    onProductSelect,
    showProductSelector,
    onShowResult,
}: SelectionScreenProps) {
    // Determine recommendation
    const numAmount = amount ? parseInt(amount) : 0;
    const recommendedType = numAmount >= 300000000 ? 'loan_corp' : (numAmount >= 30000000 ? 'general_corp' : 'individual');
    const recommendedLabel = recommendedType === 'loan_corp' ? '대부법인' : (recommendedType === 'general_corp' ? '일반법인' : '개인');

    // Scroll to new sections
    const typeSelectorRef = useRef<HTMLDivElement>(null);
    const productSelectorRef = useRef<HTMLDivElement>(null);
    const ctaButtonRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (showTypeSelector) {
            setTimeout(() => typeSelectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
        }
    }, [showTypeSelector]);

    useEffect(() => {
        if (showProductSelector) {
            setTimeout(() => productSelectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        }
    }, [showProductSelector]);

    useEffect(() => {
        if (selectedProduct) {
            setTimeout(() => ctaButtonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
        }
    }, [selectedProduct]);

    // Parent Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        },
        exit: { opacity: 0 }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: "easeOut" as const }
        }
    };

    return (
        <motion.div
            className="fixed inset-0 bg-[#F8F9F8] overflow-y-auto z-10 custom-scrollbar"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
        >
            <div className="min-h-screen pt-16 sm:pt-[60px] pb-8 sm:pb-[40px] flex flex-col items-center">
                <div className="w-full max-w-[520px] px-4 sm:px-6">

                    {/* Header (Amount Display) */}
                    <motion.div
                        variants={itemVariants}
                        className="mb-10 sm:mb-14 text-center"
                    >
                        <p className="text-[11px] sm:text-[12px] font-bold text-primary/70 mb-2 tracking-normal">
                            운용 자산 규모
                        </p>
                        <button
                            onClick={onAmountEdit}
                            className="group flex flex-col items-center mx-auto"
                        >
                            <span className="text-[32px] sm:text-[40px] md:text-[48px] font-black text-primary group-hover:text-primary-hover transition-colors tabular-nums tracking-tighter leading-tight">
                                {parseInt(amount).toLocaleString('ko-KR')}<span className="text-[16px] sm:text-[20px] md:text-[24px] ml-1 text-primary/40">원</span>
                            </span>
                            <span className="text-[13px] sm:text-[15px] text-primary/70 font-bold mt-1 group-hover:scale-105 transition-transform">
                                {numberToKorean(parseInt(amount))}
                            </span>
                        </button>
                    </motion.div>

                    {/* Type Selector (Pill Style - Consistent with EditOverlay) */}
                    <AnimatePresence>
                        {showTypeSelector && (
                            <motion.div
                                ref={typeSelectorRef}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-8 sm:mb-12"
                            >
                                <div className="text-[11px] sm:text-[12px] font-bold text-primary/70 mb-3 ml-1 tracking-normal text-center">
                                    투자자 구분 선택
                                </div>

                                <div className="flex bg-primary/5 p-1 sm:p-1.5 rounded-[16px] sm:rounded-[20px] relative h-[44px] sm:h-[52px] mb-3 sm:mb-4">
                                    {INVESTOR_TYPES.map((type) => {
                                        const isSelected = selectedType === type.code;

                                        return (
                                            <button
                                                key={type.code}
                                                onClick={() => onTypeSelect(type.code)}
                                                className="relative flex-1 z-10 flex items-center justify-center p-1"
                                            >
                                                {isSelected && (
                                                    <motion.div
                                                        layoutId="selection-type-pill"
                                                        className="absolute inset-0 bg-white rounded-[12px] sm:rounded-[15px] shadow-md border border-primary/5"
                                                        transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}
                                                    />
                                                )}
                                                <div className="relative z-20 flex items-center gap-1.5">
                                                    <span className={`text-[12px] sm:text-[14px] transition-all duration-300 ${isSelected ? 'font-black text-primary' : 'font-bold text-primary/30 hover:text-primary/50'}`}>
                                                        {type.name}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Recommendation Guidance Message */}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="bg-white/50 backdrop-blur-sm border border-primary/5 rounded-xl sm:rounded-2xl py-3 sm:py-3.5 px-4 sm:px-6 text-center shadow-sm"
                                >
                                    <p className="text-[12px] sm:text-[14px] text-primary/60 font-medium leading-relaxed">
                                        💡 동일 자산 규모의 고객님들은 주로 <span className="font-black text-primary underline decoration-primary/20 underline-offset-4">{recommendedLabel}</span>을 선호하십니다.
                                    </p>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Product Selector (Premium Cards - Consistent with EditOverlay) */}
                    <AnimatePresence>
                        {showProductSelector && (
                            <motion.div
                                ref={productSelectorRef}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="mb-8 sm:mb-12"
                            >
                                <div className="text-[11px] sm:text-[12px] font-bold text-primary/70 mb-3 ml-1 tracking-normal text-center">
                                    투자 상품 선택
                                </div>

                                <div className="space-y-2">
                                    {PRODUCTS.map((product) => {
                                        const isSelected = selectedProduct === product.code;
                                        const isHighestReturn = product.code === 'year2';

                                        return (
                                            <button
                                                key={product.code}
                                                onClick={() => onProductSelect(product.code)}
                                                className={`
                                                    w-full text-left px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 relative border-2
                                                    ${isSelected
                                                        ? 'bg-primary-light border-primary/10 shadow-md scale-[1.02]'
                                                        : 'bg-white border-transparent hover:border-primary/5 hover:shadow-sm'}
                                                `}
                                            >
                                                {/* Selection Indicator Bar */}
                                                {isSelected && (
                                                    <motion.div
                                                        layoutId="selection-product-indicator"
                                                        className="absolute left-[-2px] top-3 sm:top-4 bottom-3 sm:bottom-4 w-[3px] sm:w-[4px] bg-primary/20 rounded-full"
                                                    />
                                                )}

                                                <div className="flex items-center justify-between">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[14px] sm:text-[16px] transition-colors ${isSelected ? 'text-primary font-black' : 'text-primary/80 font-bold'}`}>
                                                                {product.name}
                                                            </span>
                                                            {isHighestReturn && (
                                                                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md font-black uppercase tracking-wider border shadow-sm bg-emerald-50 text-emerald-600 border-emerald-200">
                                                                    최고 수익
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className={`text-[11px] sm:text-[12.5px] transition-colors ${isSelected ? 'text-primary/60 font-medium' : 'text-primary/20 font-normal mt-0.5'}`}>
                                                            {PRODUCT_DESCRIPTIONS[product.code]}
                                                        </span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`text-[16px] sm:text-[18px] transition-colors tabular-nums ${isSelected ? 'text-primary font-black' : 'text-primary/30 font-bold'}`}>
                                                            {product.rate}<span className="text-[10px] sm:text-[12px] ml-0.5 font-bold">%</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Result CTA */}
                    <AnimatePresence>
                        {selectedProduct && (
                            <motion.div
                                ref={ctaButtonRef}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                className="text-center pb-8 sm:pb-12"
                            >
                                <button
                                    onClick={onShowResult}
                                    className="w-full bg-primary text-white py-4 sm:py-5 rounded-xl sm:rounded-2xl text-[15px] sm:text-[17px] font-black shadow-2xl shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-1 transition-all active:scale-[0.98] duration-200"
                                >
                                    시뮬레이션 결과 확인하기
                                </button>
                                <p className="text-[11px] sm:text-[12px] text-primary/30 font-bold mt-3 sm:mt-4">
                                    클릭 시 상세 분석 보고서가 생성됩니다
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    {/* Footer */}
                    <div className="text-center pt-6 sm:pt-8 pb-4">
                        <p className="text-[10px] sm:text-[11px] text-primary/30 font-normal">
                            © 2026 SOOP PARTNERS. All Rights Reserved.
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
