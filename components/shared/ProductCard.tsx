import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PRODUCT_DESCRIPTIONS, DEPOSIT_RATE, DEPOSIT_TAX } from '../../lib/constants';

interface ProductCardProps {
    product: {
        code: string;
        name: string;
        rate: string;
        rateNum: number;
    };
    isRecommended: boolean;
    calculationMode: 'amount' | 'target';
    requiredAmount: number;
    result: {
        monthly: number;
        annual: number;
    };
    additionalAnnual: number;
    additionalMonthly: number;
    additionalSaving: number;
    selectedAmount: number;
    depositRate?: number;
    investorTax?: number;
    onDoubleClick?: () => void;
}

export default function ProductCard({
    product,
    isRecommended,
    calculationMode,
    requiredAmount,
    result,
    additionalAnnual,
    additionalMonthly,
    additionalSaving,
    selectedAmount,
    depositRate = DEPOSIT_RATE * 100,
    investorTax,
    onDoubleClick
}: ProductCardProps) {
    // 세후 수익률 계산
    const afterTaxRate = investorTax !== undefined
        ? (product.rateNum * (1 - investorTax) * 100).toFixed(2)
        : null;
    const [comparisonMode, setComparisonMode] = useState<'abc' | 'deposit'>('abc');

    // Calculate capital difference for target mode:
    // How much would be needed in a bank to get the same monthly income?
    const depositAfterTaxRate = (depositRate / 100) * (1 - DEPOSIT_TAX);
    const bankRequiredAmount = (result.monthly * 12) / depositAfterTaxRate;
    const capitalDifference = requiredAmount - bankRequiredAmount; // SOOP - Bank (always negative, meaning SOOP needs less)
    const displayDifference = Math.round(capitalDifference); // Precise to the won

    // For amount mode: compare earnings vs deposit
    const depositMonthlyIncome = calculationMode === 'amount'
        ? (selectedAmount * depositAfterTaxRate) / 12
        : 0;
    const depositAnnualIncome = depositMonthlyIncome * 12;
    const additionalMonthlyVsDeposit = Math.max(0, result.monthly - depositMonthlyIncome);
    const additionalAnnualVsDeposit = Math.max(0, result.annual - depositAnnualIncome);

    return (
        <div
            onDoubleClick={onDoubleClick}
            className={`rounded-[20px] sm:rounded-[24px] p-4 sm:p-6 flex flex-col border transition-all duration-700 transform hover:-translate-y-1 hover:shadow-2xl cursor-pointer ${isRecommended
                ? (calculationMode === 'amount'
                    ? 'bg-[#EEF5F2] border-primary/20 shadow-xl shadow-primary/10 z-10 scale-[1.01]'
                    : 'bg-[#F2EDE4] border-[#7D6855]/20 shadow-xl shadow-[#7D6855]/10 z-10 scale-[1.01]')
                : 'bg-white border-primary/10 hover:border-primary/20 hover:shadow-lg shadow-sm shadow-primary/5'
                }`}
        >
            {/* Card Header */}
            <div className="mb-3 sm:mb-4 border-b border-primary/5 pb-3 sm:pb-4 flex-shrink-0">
                <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                            <h4 className={`font-bold tracking-tight truncate ${isRecommended ? 'text-[15px] sm:text-[18px] text-primary' : 'text-[14px] sm:text-[16px] text-primary/80'}`}>{product.name}</h4>
                            {isRecommended && (
                                <span className={`shrink-0 text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md font-black uppercase tracking-wider border shadow-sm ${
                                    calculationMode === 'amount'
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                        : 'bg-amber-50 text-amber-600 border-amber-200'
                                }`}>
                                    최고 수익
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] sm:text-[13px] font-bold text-primary/60 leading-snug line-clamp-2">
                            {PRODUCT_DESCRIPTIONS[product.code]}
                        </p>
                    </div>
                    <div className="text-right pl-2 shrink-0">
                        <p className={`font-bold tabular-nums tracking-tighter leading-tight transition-colors duration-700 ${isRecommended ? (calculationMode === 'amount' ? 'text-primary' : 'text-[#7D6855]') : 'text-primary/90'}`}>
                            <span className="text-[20px] sm:text-[24px]">{product.rate}%</span>
                        </p>
                        {afterTaxRate && (
                            <p className="text-[10px] sm:text-[12px] font-bold text-primary/40 tabular-nums mt-0.5">
                                (세후 {afterTaxRate}%)
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Value Body */}
            <div className="flex-1 flex flex-col justify-start pt-1">
                <div className="mb-3 sm:mb-4">
                    <p className="text-[11px] sm:text-[13px] text-primary/60 font-bold tracking-normal mb-1.5 sm:mb-2 ml-0.5">
                        {calculationMode === 'target' ? '필요 투자자본' : '월 수익'}
                    </p>
                    <p className={`font-bold tabular-nums tracking-tighter leading-none text-[24px] sm:text-[32px] transition-colors duration-700 ${calculationMode === 'amount' ? 'text-primary' : 'text-[#7D6855]'}`}>
                        {(calculationMode === 'target' ? requiredAmount : result.monthly).toLocaleString('ko-KR')}
                        <span className={`font-bold ml-1.5 sm:ml-2 text-[12px] sm:text-[16px] transition-colors duration-700 ${calculationMode === 'amount' ? 'text-primary/40' : 'text-[#7D6855]/40'}`}>원</span>
                    </p>
                </div>

                <div className="mb-3 sm:mb-4">
                    <p className="text-[10px] sm:text-[11px] text-primary/60 font-bold tracking-normal mb-1.5 sm:mb-2 ml-0.5">
                        연간 수익
                    </p>
                    <p className={`text-[15px] sm:text-[18px] font-bold tabular-nums tracking-tight transition-colors duration-700 ${calculationMode === 'amount' ? 'text-primary/90' : 'text-[#7D6855]/90'}`}>
                        {result.annual.toLocaleString('ko-KR')}
                        <span className={`text-[11px] sm:text-[13px] font-bold ml-1 sm:ml-1.5 transition-colors duration-700 ${calculationMode === 'amount' ? 'text-primary/40' : 'text-[#7D6855]/40'}`}>원</span>
                    </p>
                </div>
            </div>

            {/* Comparison Footer - Refined Benefit Zone */}
            <div className={`mt-auto -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 sm:py-4 rounded-b-[20px] sm:rounded-b-[24px] transition-all duration-700 ${calculationMode === 'amount' ? 'bg-primary/5 border-t border-primary/5' : 'bg-[#7D6855]/5 border-t border-[#7D6855]/5'}`}>
                <div className="flex flex-col gap-2 sm:gap-3">
                    {/* Comparison Mode Tabs - Pill Style */}
                    <div className="relative inline-flex rounded-lg p-0.5 bg-primary/5 border border-primary/10 self-start">
                        <motion.div
                            className={`absolute top-0.5 bottom-0.5 rounded-md bg-white border shadow-sm ${calculationMode === 'amount' ? 'border-primary/10' : 'border-[#7D6855]/20'}`}
                            animate={{
                                left: comparisonMode === 'abc' ? '2px' : '50%',
                                width: 'calc(50% - 2px)'
                            }}
                            transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                        />
                        <button
                            onClick={() => setComparisonMode('abc')}
                            className={`relative z-10 px-3 sm:px-4 py-1 text-[10px] sm:text-[11px] font-bold transition-colors duration-200 ${comparisonMode === 'abc' ? 'text-primary' : 'text-primary/30'
                                }`}
                        >
                            기준 대비
                        </button>
                        <button
                            onClick={() => setComparisonMode('deposit')}
                            className={`relative z-10 px-3 sm:px-4 py-1 text-[10px] sm:text-[11px] font-bold transition-colors duration-200 ${comparisonMode === 'deposit' ? 'text-primary' : 'text-primary/30'
                                }`}
                        >
                            예금 대비
                        </button>
                    </div>

                    {/* Comparison Content */}
                    <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                        {comparisonMode === 'abc' ? (
                            // ABC+개인 대비
                            calculationMode === 'target' ? (
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-[14px] sm:text-[16px] font-bold text-[#7D6855] tabular-nums">
                                        {additionalSaving !== 0 ? Math.abs(additionalSaving).toLocaleString('ko-KR') : '-'}
                                    </span>
                                    {additionalSaving !== 0 && (
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">
                                            {additionalSaving > 0 ? '원 절약' : '원 추가 필요'}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-baseline gap-0.5 sm:gap-1">
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">월</span>
                                        <span className={`text-[13px] sm:text-[16px] font-bold text-primary tabular-nums`}>
                                            {additionalMonthly > 0 ? `+${additionalMonthly.toLocaleString('ko-KR')}` : additionalMonthly < 0 ? additionalMonthly.toLocaleString('ko-KR') : '-'}
                                        </span>
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold">원</span>
                                    </div>
                                    <div className="w-px h-3 bg-primary/10 mx-0.5 sm:mx-1"></div>
                                    <div className="flex items-baseline gap-0.5 sm:gap-1">
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">연</span>
                                        <span className={`text-[13px] sm:text-[16px] font-bold text-primary tabular-nums`}>
                                            {additionalAnnual > 0 ? `+${additionalAnnual.toLocaleString('ko-KR')}` : additionalAnnual < 0 ? additionalAnnual.toLocaleString('ko-KR') : '-'}
                                        </span>
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold">원</span>
                                    </div>
                                </>
                            )
                        ) : (
                            // 예금 대비
                            calculationMode === 'target' ? (
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-[14px] sm:text-[16px] font-bold text-[#7D6855] tabular-nums">
                                        {displayDifference !== 0 ? Math.abs(displayDifference).toLocaleString('ko-KR') : '-'}
                                    </span>
                                    {displayDifference !== 0 && (
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">
                                            {displayDifference < 0 ? '원 절약' : '원 추가 필요'}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-baseline gap-0.5 sm:gap-1">
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">월</span>
                                        <span className="text-[13px] sm:text-[16px] font-bold text-primary tabular-nums">
                                            {additionalMonthlyVsDeposit > 0 ? `+${additionalMonthlyVsDeposit.toLocaleString('ko-KR')}` : '-'}
                                        </span>
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold">원</span>
                                    </div>
                                    <div className="w-px h-3 bg-primary/10 mx-0.5 sm:mx-1"></div>
                                    <div className="flex items-baseline gap-0.5 sm:gap-1">
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold uppercase">연</span>
                                        <span className="text-[13px] sm:text-[16px] font-bold text-primary tabular-nums">
                                            {additionalAnnualVsDeposit > 0 ? `+${additionalAnnualVsDeposit.toLocaleString('ko-KR')}` : '-'}
                                        </span>
                                        <span className="text-[10px] sm:text-[11px] text-primary/40 font-bold">원</span>
                                    </div>
                                </>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
