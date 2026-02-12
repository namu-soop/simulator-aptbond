import React from 'react';
import { motion } from 'framer-motion';
import { INVESTOR_TYPES } from '../../lib/constants';

interface InvestorTypeSelectorProps {
    selectedType: string;
    onSelect: (type: string) => void;
    size?: 'sm' | 'md';
    showTaxTooltip?: boolean;
}

export default function InvestorTypeSelector({
    selectedType,
    onSelect,
    size = 'md',
    showTaxTooltip = false
}: InvestorTypeSelectorProps) {
    const isSm = size === 'sm';

    return (
        <div className={`relative flex bg-primary/[0.02] border border-primary/5 ${
            isSm ? 'p-1 rounded-[14px]' : 'p-1.5 rounded-[20px]'
        }`}>
            {selectedType && (
                <motion.div
                    layoutId={`investorTypePill-${size}`}
                    className={`absolute shadow-sm bg-white border border-primary/5 ${
                        isSm ? 'inset-y-1 rounded-[10px]' : 'inset-y-1.5 rounded-[15px]'
                    }`}
                    initial={{ opacity: 0 }}
                    animate={{
                        opacity: 1,
                        left: selectedType === 'individual' ? '4px' : selectedType === 'general_corp' ? '33.33%' : '66.66%',
                        width: 'calc(33.33% - 4px)'
                    }}
                    transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                />
            )}
            {INVESTOR_TYPES.map(t => {
                const isSelected = selectedType === t.code;
                const showTooltip = showTaxTooltip && t.taxDisplay.includes('22%');

                return (
                    <button
                        key={t.code}
                        onClick={() => onSelect(t.code)}
                        className={`relative z-10 flex-1 transition-all duration-300 ${
                            isSm ? 'py-2' : 'py-2.5'
                        } ${isSelected ? 'text-primary' : 'text-primary/30 hover:text-primary/50'}`}
                    >
                        <div className="flex flex-col items-center">
                            <span className={`font-bold ${isSm ? 'text-[11px]' : 'text-[13px]'}`}>
                                {t.name}
                            </span>
                            <span className="flex items-center gap-0.5">
                                <span className={`font-extrabold tracking-tighter ${
                                    isSm ? 'text-[9px]' : 'text-[10px]'
                                } ${isSelected ? 'opacity-50' : 'opacity-30'}`}>
                                    {t.taxDisplay}
                                </span>
                                {showTooltip && (
                                    <span className="relative group/tooltip cursor-help">
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className={`${isSelected ? 'opacity-50' : 'opacity-30'}`}>
                                            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2"/>
                                            <text x="12" y="16" textAnchor="middle" fontSize="12" fontWeight="bold">i</text>
                                        </svg>
                                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-[#1a3f3f] text-white text-[10px] font-bold rounded-lg whitespace-nowrap hidden group-hover/tooltip:block pointer-events-none z-50 shadow-xl border border-white/20">
                                            세무처리 방식에 따라 상이<br/>숲 파트너사 기준 <span className="underline underline-offset-2">실효세율 평균 약 5% 수준</span>
                                        </span>
                                    </span>
                                )}
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
