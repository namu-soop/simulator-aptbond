import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRODUCTS, INVESTOR_TYPES } from '../../lib/constants';
import { calculate } from '../../lib/calculations';
import { numberToKorean } from '../../lib/utils';
import InvestorTypeSelector from './InvestorTypeSelector';

export interface PortfolioItem {
    productCode: string;
    amount: number;
}

interface PortfolioModalProps {
    show: boolean;
    items: PortfolioItem[];
    investorType: string;
    onClose: () => void;
    onRemove: (index: number) => void;
    onAdd?: (item: PortfolioItem) => void;
    onClearAll?: () => void;
}

export default function PortfolioModal({ show, items, investorType: initialInvestorType, onClose, onRemove, onAdd, onClearAll }: PortfolioModalProps) {
    const [selectedInvestorType, setSelectedInvestorType] = useState('individual');

    // Add form state
    const [showAddForm, setShowAddForm] = useState(false);
    const [newProductCode, setNewProductCode] = useState(PRODUCTS[0].code);
    const [newAmountString, setNewAmountString] = useState('');
    const [newAmount, setNewAmount] = useState(0);

    // Reset form state when modal closes
    useEffect(() => {
        if (!show) {
            setShowAddForm(false);
            setNewAmountString('');
            setNewAmount(0);
            setNewProductCode(PRODUCTS[0].code);
        }
    }, [show]);

    const handleAddAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/[^\d]/g, '');
        if (raw) {
            const num = parseInt(raw);
            if (num <= 10000000000) {
                setNewAmountString(num.toLocaleString('ko-KR'));
                setNewAmount(num);
            }
        } else {
            setNewAmountString('');
            setNewAmount(0);
        }
    };

    const handleAddSubmit = () => {
        if (onAdd && newAmount > 0) {
            onAdd({ productCode: newProductCode, amount: newAmount });
            setShowAddForm(false);
            setNewAmountString('');
            setNewAmount(0);
            setNewProductCode(PRODUCTS[0].code);
        }
    };

    const handleAddCancel = () => {
        setShowAddForm(false);
        setNewAmountString('');
        setNewAmount(0);
        setNewProductCode(PRODUCTS[0].code);
    };
    // Calculate totals
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

    const results = items.map(item => ({
        ...item,
        product: PRODUCTS.find(p => p.code === item.productCode)!,
        result: calculate(item.amount, item.productCode, selectedInvestorType)
    }));

    const totalMonthly = results.reduce((sum, r) => sum + (r.result?.monthly ?? 0), 0);
    const totalAnnual = results.reduce((sum, r) => sum + (r.result?.annual ?? 0), 0);

    // Weighted average rate (before tax)
    const weightedRate = results.reduce((sum, r) => {
        const weight = r.amount / totalAmount;
        return sum + (r.product.rateNum * weight * 100);
    }, 0);

    // After tax rate
    const investorTypeInfo = INVESTOR_TYPES.find(t => t.code === selectedInvestorType);
    const investorTypeLabel = investorTypeInfo?.name || '';
    const taxRate = investorTypeInfo?.tax || 0;
    const afterTaxRate = weightedRate * (1 - taxRate);

    return (
        <AnimatePresence>
            {show && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#001A1A]/70 backdrop-blur-md z-[9998]"
                        onClick={onClose}
                        style={{ position: 'fixed' }}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed z-[9999] w-full sm:w-[90%] sm:max-w-[500px] max-h-[90vh] overflow-hidden bottom-0 sm:bottom-auto sm:top-1/2 left-0 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
                    >
                        <div className="bg-white rounded-t-[24px] sm:rounded-[32px] shadow-2xl flex flex-col max-h-[90vh]">
                            {/* Header */}
                            <div className="p-5 sm:p-8 pb-3 sm:pb-4 border-b border-primary/5">
                                <h3 className="text-[18px] sm:text-[20px] font-bold text-primary mb-3 sm:mb-4 text-center">
                                    포트폴리오 계산 결과
                                </h3>

                                {/* Investor Type Selector */}
                                <InvestorTypeSelector
                                    selectedType={selectedInvestorType}
                                    onSelect={setSelectedInvestorType}
                                    size="md"
                                />
                            </div>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-8 pt-4 sm:pt-6 custom-scrollbar">
                                {/* Summary */}
                                <motion.div
                                    key={`${selectedInvestorType}-${totalMonthly}`}
                                    initial={{ opacity: 0.7 }}
                                    animate={{ opacity: 1 }}
                                    className="bg-primary/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6"
                                >
                                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                        <div>
                                            <p className="text-[10px] sm:text-[11px] text-primary/60 font-bold tracking-normal mb-1">
                                                총 투자금
                                            </p>
                                            <p className="text-[16px] sm:text-[20px] font-bold text-primary tabular-nums">
                                                {totalAmount.toLocaleString('ko-KR')}
                                                <span className="text-[10px] sm:text-[12px] ml-1 text-primary/40">원</span>
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] sm:text-[11px] text-primary/60 font-bold tracking-normal mb-1">
                                                가중 평균 수익률
                                            </p>
                                            <motion.p
                                                key={`rate-${weightedRate}-${afterTaxRate}`}
                                                initial={{ scale: 1.02 }}
                                                animate={{ scale: 1 }}
                                                transition={{ duration: 0.3 }}
                                                className="text-[16px] sm:text-[20px] font-bold text-primary tabular-nums"
                                            >
                                                {weightedRate.toFixed(2)}
                                                <span className="text-[10px] sm:text-[12px] ml-0.5 text-primary/60">%</span>
                                                <motion.span
                                                    key={`after-tax-${afterTaxRate}`}
                                                    initial={{ opacity: 0.5 }}
                                                    animate={{ opacity: 1 }}
                                                    transition={{ duration: 0.3 }}
                                                    className="text-[10px] sm:text-[13px] text-primary/40 font-bold ml-1 sm:ml-1.5 block sm:inline"
                                                >
                                                    (세후 {afterTaxRate.toFixed(2)}%)
                                                </motion.span>
                                            </motion.p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] sm:text-[11px] text-primary/60 font-bold tracking-normal mb-1">
                                                총 월 수익
                                            </p>
                                            <motion.p
                                                key={`monthly-${totalMonthly}`}
                                                initial={{ scale: 1.1 }}
                                                animate={{ scale: 1 }}
                                                transition={{ duration: 0.3 }}
                                                className="text-[14px] sm:text-[18px] font-bold text-primary tabular-nums"
                                            >
                                                {totalMonthly.toLocaleString('ko-KR')}
                                                <span className="text-[10px] sm:text-[11px] ml-1 text-primary/40">원</span>
                                            </motion.p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] sm:text-[11px] text-primary/60 font-bold tracking-normal mb-1">
                                                총 연간 수익
                                            </p>
                                            <motion.p
                                                key={`annual-${totalAnnual}`}
                                                initial={{ scale: 1.1 }}
                                                animate={{ scale: 1 }}
                                                transition={{ duration: 0.3 }}
                                                className="text-[14px] sm:text-[18px] font-bold text-primary tabular-nums"
                                            >
                                                {totalAnnual.toLocaleString('ko-KR')}
                                                <span className="text-[10px] sm:text-[11px] ml-1 text-primary/40">원</span>
                                            </motion.p>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Portfolio Items */}
                                <div>
                                    <div className="flex items-center justify-between mb-2 sm:mb-3">
                                        <p className="text-[11px] sm:text-[12px] font-bold text-primary/70 tracking-normal">
                                            구성 내역 <span className="text-primary/40">({items.length})</span>
                                        </p>
                                        {onAdd && !showAddForm && (
                                            <button
                                                onClick={() => setShowAddForm(true)}
                                                className="text-[11px] sm:text-[12px] font-bold text-primary/50 hover:text-primary transition-all flex items-center gap-1"
                                            >
                                                <span className="text-[13px] sm:text-[14px]">+</span> 추가
                                            </button>
                                        )}
                                    </div>

                                    {/* Add Form */}
                                    <AnimatePresence>
                                        {showAddForm && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mb-2 sm:mb-3 overflow-hidden"
                                            >
                                                <div className="bg-primary/5 border border-primary/10 rounded-lg sm:rounded-xl p-3 sm:p-4 space-y-2 sm:space-y-3">
                                                    <div className="flex gap-2">
                                                        <select
                                                            value={newProductCode}
                                                            onChange={(e) => setNewProductCode(e.target.value)}
                                                            className="flex-1 bg-white border border-primary/20 rounded-lg px-3 py-2 text-[12px] sm:text-[13px] font-bold text-primary focus:outline-none focus:border-primary/40"
                                                        >
                                                            {PRODUCTS.map(p => (
                                                                <option key={p.code} value={p.code}>
                                                                    {p.name} ({p.rate}%)
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={newAmountString}
                                                                onChange={handleAddAmountChange}
                                                                placeholder="투자 금액"
                                                                className="w-full bg-white border border-primary/20 rounded-lg px-3 py-2 text-[13px] sm:text-[14px] font-bold text-primary focus:outline-none focus:border-primary/40 tabular-nums"
                                                            />
                                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] sm:text-[12px] text-primary/40 font-bold">원</span>
                                                        </div>
                                                        {newAmount > 0 && (
                                                            <p className="text-[10px] sm:text-[11px] text-primary/50 font-bold mt-1 ml-1">
                                                                {numberToKorean(newAmount)}원
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={handleAddCancel}
                                                            className="flex-1 py-2 rounded-lg text-[12px] sm:text-[13px] font-bold border border-primary/20 text-primary/60 hover:bg-primary/5 transition-all"
                                                        >
                                                            취소
                                                        </button>
                                                        <button
                                                            onClick={handleAddSubmit}
                                                            disabled={newAmount <= 0}
                                                            className="flex-1 py-2 rounded-lg text-[12px] sm:text-[13px] font-bold bg-primary text-white hover:bg-primary-hover transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                                        >
                                                            추가
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="space-y-2 h-[200px] sm:h-[260px] overflow-y-auto custom-scrollbar">
                                        {items.length === 0 ? (
                                            <div className="text-center py-6 sm:py-8 text-primary/40">
                                                <p className="text-[12px] sm:text-[13px] font-bold mb-1">포트폴리오가 비어있습니다</p>
                                                <p className="text-[10px] sm:text-[11px]">상품 카드를 더블클릭하거나 + 추가 버튼을 눌러주세요</p>
                                            </div>
                                        ) : (
                                            results.map((item, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center justify-between bg-white border border-primary/10 rounded-lg sm:rounded-xl p-3 sm:p-4 hover:border-primary/20 transition-all"
                                                >
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-[13px] sm:text-[15px] font-bold text-primary">
                                                                {item.product.name}
                                                            </span>
                                                            <span className="text-[11px] sm:text-[13px] font-bold text-primary/60 tabular-nums">
                                                                {item.product.rate}%
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] sm:text-[13px] font-bold text-primary/60 tabular-nums">
                                                            {item.amount.toLocaleString('ko-KR')}원
                                                            <span className="text-[10px] sm:text-[11px] text-primary/40 ml-2">
                                                                ({((item.amount / totalAmount) * 100).toFixed(1)}%)
                                                            </span>
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => onRemove(index)}
                                                        className="ml-2 sm:ml-3 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-[16px] sm:text-[18px] flex items-center justify-center transition-all"
                                                        title="삭제"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-4 sm:p-8 pt-4 sm:pt-6 border-t border-primary/5">
                                <div className="flex gap-2 sm:gap-3">
                                    {onClearAll && items.length > 0 && (
                                        <button
                                            onClick={onClearAll}
                                            className="w-12 sm:w-14 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[14px] sm:text-[16px] font-bold border border-primary/20 text-primary/60 hover:bg-primary/5 hover:border-primary/30 transition-all flex items-center justify-center"
                                            title="초기화"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="sm:w-[18px] sm:h-[18px]"
                                            >
                                                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                                                <path d="M21 3v5h-5" />
                                                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                                                <path d="M3 21v-5h5" />
                                            </svg>
                                        </button>
                                    )}
                                    <button
                                        onClick={onClose}
                                        className="flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[14px] sm:text-[16px] font-bold bg-primary text-white hover:bg-primary-hover transition-all"
                                    >
                                        닫기
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
