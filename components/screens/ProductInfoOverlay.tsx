import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { numberToKorean } from '../../lib/utils';
import { calculate, calculateRequiredAmount } from '../../lib/calculations';
import { PRODUCTS, INVESTOR_TYPES, PRODUCT_DESCRIPTIONS, PRESET_AMOUNTS } from '../../lib/constants';
import Logo from '../shared/Logo';
import ProductCard from '../shared/ProductCard';
import AmountInputModal from '../shared/AmountInputModal';
import PortfolioModal, { PortfolioItem } from '../shared/PortfolioModal';
import InvestorTypeSelector from '../shared/InvestorTypeSelector';

interface ProductInfoOverlayProps {
    show: boolean;
    onClose: () => void;
}

export default function ProductInfoOverlay({ show, onClose }: ProductInfoOverlayProps) {
    const [calculationMode, setCalculationMode] = useState<'amount' | 'target'>('amount');

    // Individual states for each mode to keep values during transitions
    const [amountValue, setAmountValue] = useState<number>(0);
    const [amountString, setAmountString] = useState('');
    const [targetValue, setTargetValue] = useState<number>(0);
    const [targetString, setTargetString] = useState('');

    // Derived values for the current mode
    const selectedAmount = calculationMode === 'amount' ? amountValue : targetValue;
    const inputValue = calculationMode === 'amount' ? amountString : targetString;

    // Helpers to update state based on current mode
    const setSelectedAmount = (val: number) => {
        if (calculationMode === 'amount') setAmountValue(val);
        else setTargetValue(val);
    };
    const setInputValue = (val: string) => {
        if (calculationMode === 'amount') setAmountString(val);
        else setTargetString(val);
    };

    const [selectedType, setSelectedType] = useState<string>('');
    const [inputError, setInputError] = useState('');

    // Comparison baseline settings
    const [baselineType, setBaselineType] = useState<string>('individual');
    const [baselineProduct, setBaselineProduct] = useState<string>('abc');
    const [depositRate, setDepositRate] = useState<number>(2.0);
    const [depositRateInput, setDepositRateInput] = useState<string>('2.0');

    // Portfolio state
    const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
    const [showAmountModal, setShowAmountModal] = useState(false);
    const [showPortfolioModal, setShowPortfolioModal] = useState(false);
    const [selectedProductForPortfolio, setSelectedProductForPortfolio] = useState<string | null>(null);

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/[^\d]/g, '');
        if (raw) {
            const num = parseInt(raw);
            if (num <= 10000000000) {
                setInputValue(num.toLocaleString('ko-KR'));
                setSelectedAmount(num);
            }
        } else {
            setInputValue('');
            setSelectedAmount(0);
        }
    };

    // Portfolio handlers
    const handleProductDoubleClick = (productCode: string) => {
        setSelectedProductForPortfolio(productCode);
        setShowAmountModal(true);
    };

    const handleAmountSubmit = (amount: number) => {
        if (selectedProductForPortfolio) {
            setPortfolioItems([...portfolioItems, {
                productCode: selectedProductForPortfolio,
                amount: amount
            }]);
        }
        setShowAmountModal(false);
        setSelectedProductForPortfolio(null);
    };

    const handleRemovePortfolioItem = (index: number) => {
        setPortfolioItems(portfolioItems.filter((_, i) => i !== index));
    };

    // Baseline for comparison (customizable)
    const baselineResult = selectedAmount > 0
        ? (calculationMode === 'amount'
            ? calculate(selectedAmount, baselineProduct, baselineType)
            : { requiredAmount: calculateRequiredAmount(selectedAmount, baselineProduct, baselineType) })
        : null;

    // Presets synchronized with global constants
    const targetPresets = [
        { v: 1000000, l: '100만원' },
        { v: 2000000, l: '200만원' },
        { v: 3000000, l: '300만원' },
        { v: 5000000, l: '500만원' }
    ];

    const currentPresets = calculationMode === 'amount'
        ? PRESET_AMOUNTS.map(p => ({ v: p.value, l: p.label }))
        : targetPresets;

    // Recommendation logic
    const isRecommendedLoan = calculationMode === 'amount'
        ? selectedAmount >= 300000000
        : selectedAmount >= 1755000;
    const isRecommendedGeneral = calculationMode === 'amount'
        ? selectedAmount >= 30000000 && selectedAmount < 300000000
        : selectedAmount >= 175500 && selectedAmount < 1755000;
    const isRecommendedIndividual = calculationMode === 'amount'
        ? selectedAmount > 0 && selectedAmount < 30000000
        : selectedAmount > 0 && selectedAmount < 175500;

    return (
        <>
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                        opacity: 1,
                        backgroundColor: calculationMode === 'amount' ? '#F7F6F2' : '#DED5C8'
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeInOut" }}
                    className="fixed inset-0 z-[100] overflow-hidden flex flex-col font-sans text-primary"
                >
                    {/* 1. FIXED TOP NAVIGATION */}
                    <div className="absolute top-0 left-0 right-0 z-[101]">
                        <Logo onClick={onClose} show={true} />

                        <div className="absolute top-[28px] sm:top-[32px] left-1/2 -translate-x-1/2 text-center hidden sm:block">
                            <h2 className="text-[18px] sm:text-[20px] font-bold text-primary tracking-tight">상품 구조 안내</h2>
                            <p className="text-[12px] sm:text-[13px] text-primary/60 font-bold tracking-tight mt-1">조건별 수익을 실시간으로 비교합니다.</p>
                        </div>

                        <div className="absolute top-4 right-4 sm:top-[46px] sm:right-12 flex items-center gap-1.5 sm:gap-2">
                            <button
                                onClick={() => setShowPortfolioModal(true)}
                                className="relative text-[11px] sm:text-[12px] text-primary border border-primary/20 bg-white/50 hover:bg-primary/10 hover:border-primary/30 font-bold transition-all px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl backdrop-blur-sm"
                                title="포트폴리오 계산"
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-primary sm:w-4 sm:h-4"
                                >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                    <polyline points="10 9 9 9 8 9"></polyline>
                                </svg>
                                {portfolioItems.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-primary text-white text-[9px] sm:text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                                        {portfolioItems.length}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={onClose}
                                className="text-[11px] sm:text-[12px] text-primary border border-primary/20 bg-white/50 hover:bg-primary hover:text-white hover:border-transparent font-bold transition-all tracking-[0.02em] px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl backdrop-blur-sm"
                            >
                                투자 시뮬레이션
                            </button>
                        </div>
                    </div>

                    {/* SPACER */}
                    <div className="h-[60px] sm:h-[100px] w-full shrink-0" />

                    {/* Main Content Area */}
                    <div className="flex-1 flex overflow-hidden">
                        {/* 2. SIDEBAR (340px) - Hidden on mobile */}
                        <motion.div
                            animate={{
                                borderColor: calculationMode === 'amount' ? 'rgba(26,63,63,0.05)' : 'rgba(150,126,103,0.1)'
                            }}
                            className="hidden lg:flex w-[340px] min-w-[340px] bg-white/60 backdrop-blur-2xl flex-col border-r overflow-hidden ml-8 mb-4 mt-1 rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.04)]"
                        >
                            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                                {/* Section: Calculation Mode - Premium Color Transition */}
                                <div className="mb-8 pt-1">
                                    <div className="flex items-center gap-10 pl-1">
                                        <button
                                            onClick={() => {
                                                setCalculationMode('amount');
                                            }}
                                            className="group relative"
                                        >
                                            <span className={`text-[18px] transition-all duration-500 tracking-tight ${calculationMode === 'amount' ? 'font-bold text-primary' : 'font-bold text-primary/10 hover:text-primary/20'}`}>
                                                투자금 기준
                                            </span>
                                            {calculationMode === 'amount' && (
                                                <motion.div
                                                    layoutId="calcModePremiumBar"
                                                    className="absolute -bottom-2 left-0 right-0 h-[3px] bg-primary rounded-full shadow-[0_2px_10px_rgba(26,63,63,0.1)]"
                                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setCalculationMode('target');
                                            }}
                                            className="group relative"
                                        >
                                            <span className={`text-[18px] transition-all duration-500 tracking-tight ${calculationMode === 'target' ? 'font-bold text-[#7D6855]' : 'font-bold text-primary/10 hover:text-primary/20'}`}>
                                                수익 기준
                                            </span>
                                            {calculationMode === 'target' && (
                                                <motion.div
                                                    layoutId="calcModePremiumBar"
                                                    className="absolute -bottom-2 left-0 right-0 h-[3px] bg-[#7D6855] rounded-full shadow-[0_2px_10px_rgba(125,104,85,0.1)]"
                                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Section: Amount Input - Compact Display */}
                                <div className="mb-8">
                                    <p className="text-[12px] font-bold text-primary/70 mb-2.5 ml-1 tracking-normal">
                                        {calculationMode === 'amount' ? '운용 자산' : '목표 월 수익'}
                                    </p>
                                    <div className="relative group text-center px-2">
                                        <div className="relative flex items-baseline justify-center">
                                            <input
                                                type="text"
                                                value={inputValue}
                                                onChange={handleInput}
                                                className="w-full bg-transparent border-none p-0 text-[28px] font-bold text-primary text-center focus:outline-none tabular-nums placeholder:text-primary/[0.05]"
                                                placeholder="0"
                                            />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-bold text-primary/20">원</span>
                                        </div>
                                        <div className="h-0.5 w-1/3 mx-auto mt-0.5 bg-gradient-to-r from-transparent via-primary/5 to-transparent block" />

                                        <div className="mt-1 h-5 flex items-center justify-center">
                                            <AnimatePresence mode="wait">
                                                {selectedAmount > 0 ? (
                                                    <motion.p
                                                        key={selectedAmount}
                                                        initial={{ opacity: 0, y: 3 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -3 }}
                                                        className={`text-[13px] font-bold tracking-tighter ${calculationMode === 'amount' ? 'text-primary/60' : 'text-[#7D6855]'}`}
                                                    >
                                                        {numberToKorean(selectedAmount)}원
                                                    </motion.p>
                                                ) : null}
                                            </AnimatePresence>
                                        </div>
                                    </div>

                                    {/* Presets */}
                                    <div className="flex gap-1.5 mt-4">
                                        {currentPresets.map(p => (
                                            <button
                                                key={p.v}
                                                onClick={() => {
                                                    setSelectedAmount(p.v);
                                                    setInputValue(p.v.toLocaleString('ko-KR'));
                                                    setInputError('');
                                                }}
                                                className={`flex-1 py-2 rounded-lg text-[12px] transition-all duration-300 border font-bold ${selectedAmount === p.v
                                                    ? 'bg-white text-primary border-primary/10 shadow-sm'
                                                    : 'bg-transparent text-primary/30 border-transparent hover:bg-primary/5'
                                                    }`}
                                            >
                                                {p.l}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Section: Investor Type - Compact Pill Style */}
                                <div className="mb-4">
                                    <p className="text-[12px] font-bold text-primary/70 mb-2.5 ml-1 tracking-normal">투자자 구분</p>
                                    <InvestorTypeSelector
                                        selectedType={selectedType}
                                        onSelect={setSelectedType}
                                        size="md"
                                        showTaxTooltip={true}
                                    />
                                </div>

                                {/* Recommendation Guide Message - Premium Tip Box */}
                                <AnimatePresence>
                                    {selectedAmount > 0 ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            className="p-3.5 rounded-[24px] bg-white border border-primary/5 shadow-sm relative overflow-hidden"
                                        >
                                            {/* Decorative Background Element */}
                                            <div className={`absolute top-0 right-0 w-16 h-16 rounded-full -mr-8 -mt-8 transition-colors duration-700 ${calculationMode === 'amount' ? 'bg-primary/[0.02]' : 'bg-[#7D6855]/[0.02]'}`} />

                                            <div className="flex items-start gap-2 relative z-10">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] shrink-0 border transition-colors duration-700 ${calculationMode === 'amount' ? 'bg-primary/[0.04] border-primary/[0.03]' : 'bg-[#7D6855]/[0.04] border-[#7D6855]/[0.03]'}`}>
                                                    💡
                                                </div>
                                                <p className="text-[13px] font-bold text-primary/60 leading-relaxed pt-0.5">
                                                    동일 자산 규모의 고객님들은 주로 <br />
                                                    <span className={`font-bold underline underline-offset-4 decoration-current transition-colors duration-700 ${calculationMode === 'amount' ? 'text-primary' : 'text-[#7D6855]'}`}>
                                                        {isRecommendedLoan ? '대부법인' : isRecommendedGeneral ? '일반법인' : '개인'}
                                                    </span>을 선호하십니다.
                                                </p>
                                            </div>
                                        </motion.div>
                                    ) : null}
                                </AnimatePresence>
                            </div>

                            {/* Section: Comparison Settings & Insight Snapshot (Pinned to Bottom) */}
                            <div className="mt-auto p-3 border-t border-primary/5 bg-white/40">
                                <div className={`group relative bg-[#FDFCFB] rounded-[24px] p-3.5 shadow-sm overflow-hidden transition-all duration-500 hover:shadow-md ${
                                    calculationMode === 'amount'
                                        ? 'border border-primary/10 hover:border-primary/20'
                                        : 'border border-[#7D6855]/10 hover:border-[#7D6855]/20'
                                }`}>
                                    {/* Decorative subtle gradient */}
                                    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 transition-all duration-1000 group-hover:scale-110 ${
                                        calculationMode === 'amount' ? 'bg-primary/[0.02]' : 'bg-[#7D6855]/[0.02]'
                                    }`} />

                                    <div className="relative z-10">
                                        <div className="space-y-4">
                                            {/* Baseline Info & Live Rate Control */}
                                            <div className="space-y-3">
                                                <div className="flex flex-col gap-2 py-2 border-b border-primary/[0.03]">
                                                    <span className="text-[12px] font-bold text-primary/70 tracking-normal">비교 기준</span>
                                                    <div className="flex items-center gap-1.5 overflow-hidden">
                                                        <div className="flex-1 relative">
                                                            <select
                                                                value={baselineType}
                                                                onChange={(e) => setBaselineType(e.target.value)}
                                                                className={`w-full bg-white/50 rounded-lg px-2 py-1.5 text-[12px] font-bold focus:outline-none appearance-none shadow-sm transition-all ${
                                                                    calculationMode === 'amount'
                                                                        ? 'border border-primary/10 text-primary/80 focus:border-primary/30'
                                                                        : 'border border-[#7D6855]/10 text-[#7D6855]/80 focus:border-[#7D6855]/30'
                                                                }`}
                                                            >
                                                                {INVESTOR_TYPES.map(t => (
                                                                    <option key={t.code} value={t.code}>{t.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <span className="text-primary/10 font-bold">+</span>
                                                        <div className="flex-1 relative">
                                                            <select
                                                                value={baselineProduct}
                                                                onChange={(e) => setBaselineProduct(e.target.value)}
                                                                className={`w-full bg-white/50 rounded-lg px-2 py-1.5 text-[12px] font-bold focus:outline-none appearance-none shadow-sm transition-all ${
                                                                    calculationMode === 'amount'
                                                                        ? 'border border-primary/10 text-primary/80 focus:border-primary/30'
                                                                        : 'border border-[#7D6855]/10 text-[#7D6855]/80 focus:border-[#7D6855]/30'
                                                                }`}
                                                            >
                                                                {PRODUCTS.map(p => (
                                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* SOOP Baseline Insight Box (Calculated) */}
                                                {(() => {
                                                    const bType = INVESTOR_TYPES.find(t => t.code === baselineType);
                                                    const bProd = PRODUCTS.find(p => p.code === baselineProduct);
                                                    if (!bType || !bProd) return null;
                                                    const atRate = bProd.rateNum * (1 - bType.tax) * 100;

                                                    return (
                                                        <div className="p-3 bg-primary/[0.02] rounded-xl border border-primary/[0.03] space-y-1">
                                                            <p className="text-[10px] text-primary/40 font-bold leading-none">
                                                                • 수익률(<span className="underline underline-offset-2 decoration-primary/20">{bProd.rate}%</span>) 및 세무(<span className="underline underline-offset-2 decoration-primary/20">{bType.taxDisplay}</span>) 반영
                                                            </p>
                                                            <p className="text-[11px] text-primary/60 font-bold">
                                                                • 실질 세후 수익률: <span className={`transition-colors duration-500 ${calculationMode === 'target' ? 'text-[#7D6855]' : 'text-primary'}`}>{atRate.toFixed(2)}%</span>
                                                            </p>
                                                        </div>
                                                    );
                                                })()}

                                                <div className="flex flex-col gap-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[12px] font-bold text-primary/70 tracking-normal">예금 금리(세전)</span>
                                                        <div className="relative flex items-center gap-1.5">
                                                            <input
                                                                type="text"
                                                                inputMode="decimal"
                                                                value={depositRateInput}
                                                                onChange={(e) => {
                                                                    const val = e.target.value.replace(/[^\d.]/g, '');
                                                                    setDepositRateInput(val);
                                                                    const num = parseFloat(val);
                                                                    if (!isNaN(num) && num >= 0 && num <= 100) {
                                                                        setDepositRate(num);
                                                                    }
                                                                }}
                                                                onBlur={() => {
                                                                    // 포커스를 벗어나면 포맷팅 적용
                                                                    setDepositRateInput(depositRate.toFixed(1));
                                                                }}
                                                                className={`w-[58px] bg-white rounded-lg px-2 py-1.5 text-[14px] font-bold text-center focus:outline-none tabular-nums transition-all shadow-sm ${
                                                                    calculationMode === 'amount'
                                                                        ? 'border border-primary/20 text-primary/80 focus:border-primary/50'
                                                                        : 'border border-[#7D6855]/20 text-[#7D6855]/80 focus:border-[#7D6855]/50'
                                                                }`}
                                                            />
                                                            <span className="text-[11px] font-bold text-primary/20">%</span>
                                                        </div>
                                                    </div>

                                                    {/* Tax Info Sub-box (Premium Style) */}
                                                    <div className="p-3 bg-primary/[0.02] rounded-xl border border-primary/[0.03] space-y-1">
                                                        <p className="text-[10px] text-primary/40 font-bold leading-none">
                                                            • 세금 15.4% (소득세 14% + 지방세 1.4%) 반영
                                                        </p>
                                                        <p className="text-[11px] text-primary/60 font-bold">
                                                            • 실질 세후 이자율: <span className={`transition-colors duration-500 ${calculationMode === 'target' ? 'text-[#7D6855]' : 'text-primary'}`}>{(depositRate * (1 - 0.154)).toFixed(2)}%</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* 3. CONTENT AREA */}
                        <div className="flex-1 px-3 sm:px-6 pb-8 overflow-y-auto custom-scrollbar">
                            {/* Mobile Controls */}
                            <div className="lg:hidden mb-4 px-2 pt-2">
                                {/* Mobile Title - Hidden when desktop title is visible (sm+) */}
                                <div className="text-center mb-4 sm:hidden">
                                    <h2 className="text-[16px] font-bold text-primary tracking-tight">상품 구조 안내</h2>
                                    <p className="text-[11px] text-primary/60 font-bold tracking-tight mt-0.5">조건별 수익을 실시간으로 비교합니다.</p>
                                </div>

                                {/* Mobile Calculation Mode */}
                                <div className="flex justify-center gap-6 mb-4">
                                    <button
                                        onClick={() => setCalculationMode('amount')}
                                        className="relative"
                                    >
                                        <span className={`text-[14px] transition-all duration-500 tracking-tight ${calculationMode === 'amount' ? 'font-bold text-primary' : 'font-bold text-primary/20'}`}>
                                            투자금 기준
                                        </span>
                                        {calculationMode === 'amount' && (
                                            <motion.div
                                                layoutId="calcModeMobilePremiumBar"
                                                className="absolute -bottom-1 left-0 right-0 h-[2px] bg-primary rounded-full"
                                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                            />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setCalculationMode('target')}
                                        className="relative"
                                    >
                                        <span className={`text-[14px] transition-all duration-500 tracking-tight ${calculationMode === 'target' ? 'font-bold text-[#7D6855]' : 'font-bold text-primary/20'}`}>
                                            수익 기준
                                        </span>
                                        {calculationMode === 'target' && (
                                            <motion.div
                                                layoutId="calcModeMobilePremiumBar"
                                                className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#7D6855] rounded-full"
                                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                            />
                                        )}
                                    </button>
                                </div>

                                {/* Mobile Amount Input */}
                                <div className="bg-white/60 rounded-2xl p-4 mb-3 border border-primary/5">
                                    <div className="relative flex items-baseline justify-center">
                                        <input
                                            type="text"
                                            value={inputValue}
                                            onChange={handleInput}
                                            className="w-full bg-transparent border-none p-0 text-[22px] font-bold text-primary text-center focus:outline-none tabular-nums placeholder:text-primary/20 placeholder:text-[16px] placeholder:font-bold"
                                            placeholder="직접 입력"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-bold text-primary/20">원</span>
                                    </div>
                                    {selectedAmount > 0 && (
                                        <p className={`text-[11px] font-bold tracking-tighter text-center mt-1 ${calculationMode === 'amount' ? 'text-primary/60' : 'text-[#7D6855]'}`}>
                                            {numberToKorean(selectedAmount)}원
                                        </p>
                                    )}
                                    {/* Mobile Presets */}
                                    <div className="flex gap-1 mt-3">
                                        {currentPresets.map(p => (
                                            <button
                                                key={p.v}
                                                onClick={() => {
                                                    setSelectedAmount(p.v);
                                                    setInputValue(p.v.toLocaleString('ko-KR'));
                                                    setInputError('');
                                                }}
                                                className={`flex-1 py-1.5 rounded-md text-[10px] transition-all duration-300 border font-bold ${selectedAmount === p.v
                                                    ? 'bg-white text-primary border-primary/10 shadow-sm'
                                                    : 'bg-transparent text-primary/30 border-transparent hover:bg-primary/5'
                                                    }`}
                                            >
                                                {p.l}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Mobile Investor Type */}
                                <InvestorTypeSelector
                                    selectedType={selectedType}
                                    onSelect={setSelectedType}
                                    size="sm"
                                />

                                {/* Mobile Recommendation */}
                                <AnimatePresence>
                                    {selectedAmount > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            className="mt-3 p-3 rounded-xl bg-white border border-primary/5 shadow-sm"
                                        >
                                            <div className="flex items-start gap-2">
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 border ${calculationMode === 'amount' ? 'bg-primary/[0.04] border-primary/[0.03]' : 'bg-[#7D6855]/[0.04] border-[#7D6855]/[0.03]'}`}>
                                                    💡
                                                </div>
                                                <p className="text-[11px] font-bold text-primary/60 leading-relaxed">
                                                    동일 자산 규모의 고객님들은 주로{' '}
                                                    <span className={`font-bold underline underline-offset-2 ${calculationMode === 'amount' ? 'text-primary' : 'text-[#7D6855]'}`}>
                                                        {isRecommendedLoan ? '대부법인' : isRecommendedGeneral ? '일반법인' : '개인'}
                                                    </span>을 선호하십니다.
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Mobile Comparison Settings */}
                                <div className="mt-3 bg-white/60 rounded-2xl border border-primary/5 overflow-hidden">
                                    <details className="group">
                                        <summary className="flex items-center justify-between p-3 cursor-pointer list-none">
                                            <div className="flex items-center gap-1.5">
                                                <svg className="w-3.5 h-3.5 text-primary/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <span className="text-[11px] font-bold text-primary/60">비교 기준 설정</span>
                                            </div>
                                            <svg
                                                className="w-4 h-4 text-primary/30 transition-transform group-open:rotate-180"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </summary>
                                        <div className="px-3 pb-3 space-y-3 border-t border-primary/5">
                                            {/* Baseline Type & Product */}
                                            <div className="pt-3">
                                                <p className="text-[10px] font-bold text-primary/50 mb-2">기준 대비 비교</p>
                                                <div className="flex gap-2">
                                                    <select
                                                        value={baselineType}
                                                        onChange={(e) => setBaselineType(e.target.value)}
                                                        className="flex-1 bg-white rounded-lg px-2 py-2 text-[11px] font-bold border border-primary/10 text-primary/80 focus:outline-none focus:border-primary/30"
                                                    >
                                                        {INVESTOR_TYPES.map(t => (
                                                            <option key={t.code} value={t.code}>{t.name}</option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value={baselineProduct}
                                                        onChange={(e) => setBaselineProduct(e.target.value)}
                                                        className="flex-1 bg-white rounded-lg px-2 py-2 text-[11px] font-bold border border-primary/10 text-primary/80 focus:outline-none focus:border-primary/30"
                                                    >
                                                        {PRODUCTS.map(p => (
                                                            <option key={p.code} value={p.code}>{p.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                {(() => {
                                                    const bType = INVESTOR_TYPES.find(t => t.code === baselineType);
                                                    const bProd = PRODUCTS.find(p => p.code === baselineProduct);
                                                    if (!bType || !bProd) return null;
                                                    const atRate = bProd.rateNum * (1 - bType.tax) * 100;
                                                    return (
                                                        <p className="text-[9px] text-primary/40 font-bold mt-1.5">
                                                            세후 수익률: {atRate.toFixed(2)}% ({bType.taxDisplay}{bType.tax > 0 ? ' 반영' : ''})
                                                        </p>
                                                    );
                                                })()}
                                            </div>

                                            {/* Deposit Rate */}
                                            <div className="pt-2 border-t border-primary/5">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-[10px] font-bold text-primary/50">예금 금리 (세전)</p>
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="text"
                                                            inputMode="decimal"
                                                            value={depositRateInput}
                                                            onChange={(e) => {
                                                                const val = e.target.value.replace(/[^\d.]/g, '');
                                                                setDepositRateInput(val);
                                                                const num = parseFloat(val);
                                                                if (!isNaN(num) && num >= 0 && num <= 100) {
                                                                    setDepositRate(num);
                                                                }
                                                            }}
                                                            onBlur={() => {
                                                                setDepositRateInput(depositRate.toFixed(1));
                                                            }}
                                                            className="w-14 bg-white rounded-lg px-2 py-1.5 text-[12px] font-bold text-center border border-primary/10 text-primary/80 focus:outline-none focus:border-primary/30"
                                                        />
                                                        <span className="text-[10px] font-bold text-primary/30">%</span>
                                                    </div>
                                                </div>
                                                <p className="text-[9px] text-primary/40 font-bold mt-1.5">
                                                    세후 이자율: {(depositRate * (1 - 0.154)).toFixed(2)}% (세금 15.4% 반영)
                                                </p>
                                            </div>
                                        </div>
                                    </details>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6 max-w-[1400px] mx-auto auto-rows-fr p-2 sm:p-4">
                                {PRODUCTS.map(product => {
                                    let result = null;
                                    let requiredAmount = 0;

                                    if (selectedType) {
                                        if (calculationMode === 'target') {
                                            requiredAmount = calculateRequiredAmount(selectedAmount, product.code, selectedType);
                                            result = calculate(requiredAmount, product.code, selectedType);
                                        } else {
                                            result = calculate(selectedAmount, product.code, selectedType);
                                        }
                                    }

                                    if (!result) result = { monthly: 0, annual: 0 };

                                    const isRecommended = product.code === 'year2';

                                    let additionalAnnual = 0;
                                    let additionalMonthly = 0;
                                    let additionalSaving = 0;

                                    if (selectedType) {
                                        if (calculationMode === 'amount') {
                                            additionalAnnual = (baselineResult as any)?.annual ? result.annual - (baselineResult as any).annual : 0;
                                            additionalMonthly = (baselineResult as any)?.monthly ? result.monthly - (baselineResult as any).monthly : 0;
                                        } else {
                                            const baselineReq = (baselineResult as any)?.requiredAmount || 0;
                                            additionalSaving = baselineReq > 0 ? baselineReq - requiredAmount : 0;
                                        }
                                    }

                                    const investorType = INVESTOR_TYPES.find(t => t.code === selectedType);

                                    return (
                                        <ProductCard
                                            key={product.code}
                                            product={product}
                                            isRecommended={isRecommended}
                                            calculationMode={calculationMode}
                                            requiredAmount={requiredAmount}
                                            result={result}
                                            additionalAnnual={additionalAnnual}
                                            additionalMonthly={additionalMonthly}
                                            additionalSaving={additionalSaving}
                                            selectedAmount={selectedAmount}
                                            depositRate={depositRate}
                                            investorTax={investorType?.tax}
                                            onDoubleClick={() => handleProductDoubleClick(product.code)}
                                        />
                                    );
                                })}
                            </div>

                            {/* Tax Footnote */}
                            <div className="max-w-[1400px] mx-auto px-2 sm:px-4 mt-3 sm:mt-4 space-y-0.5 sm:space-y-1">
                                <p className="text-[10px] sm:text-[11px] text-primary/30 font-bold leading-relaxed">• 수익률은 세전 기준입니다.</p>
                                <p className="text-[10px] sm:text-[11px] text-primary/30 font-bold leading-relaxed">• 모든 수익금은 선택하신 투자자 구분의 세율이 반영된 세후 실질 수익입니다.</p>
                            </div>

                            {/* Footer */}
                            <div className="text-center py-8 sm:py-12 mt-4 sm:mt-8 opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <p className="text-[10px] sm:text-[11px] text-primary/70 font-normal">
                                    © 2026 SOOP PARTNERS. All Rights Reserved.
                                </p>
                            </div>
                        </div>
                    </div>

                </motion.div>
            )}
        </AnimatePresence>

        {/* Amount Input Modal - Outside motion.div for proper fixed positioning */}
        <AmountInputModal
            show={showAmountModal}
            productName={selectedProductForPortfolio ? PRODUCTS.find(p => p.code === selectedProductForPortfolio)?.name || '' : ''}
            onClose={() => {
                setShowAmountModal(false);
                setSelectedProductForPortfolio(null);
            }}
            onSubmit={handleAmountSubmit}
        />

        {/* Portfolio Modal - Outside motion.div for proper fixed positioning */}
        <PortfolioModal
            show={showPortfolioModal}
            items={portfolioItems}
            investorType={selectedType}
            onClose={() => setShowPortfolioModal(false)}
            onRemove={handleRemovePortfolioItem}
            onAdd={(item) => setPortfolioItems([...portfolioItems, item])}
            onClearAll={() => setPortfolioItems([])}
        />
    </>
    );
}
