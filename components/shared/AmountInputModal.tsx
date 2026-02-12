import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { numberToKorean } from '../../lib/utils';

interface AmountInputModalProps {
    show: boolean;
    productName: string;
    onClose: () => void;
    onSubmit: (amount: number) => void;
}

export default function AmountInputModal({ show, productName, onClose, onSubmit }: AmountInputModalProps) {
    const [amountString, setAmountString] = useState('');
    const [amount, setAmount] = useState(0);

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/[^\d]/g, '');
        if (raw) {
            const num = parseInt(raw);
            if (num <= 10000000000) {
                setAmountString(num.toLocaleString('ko-KR'));
                setAmount(num);
            }
        } else {
            setAmountString('');
            setAmount(0);
        }
    };

    const handleSubmit = () => {
        if (amount > 0) {
            onSubmit(amount);
            setAmountString('');
            setAmount(0);
        }
    };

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
                        className="fixed z-[9999] w-full sm:w-[90%] sm:max-w-[400px] bottom-0 sm:bottom-auto sm:top-1/2 left-0 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
                    >
                        <div className="bg-white rounded-t-[24px] sm:rounded-[32px] shadow-2xl p-6 sm:p-8">
                            <h3 className="text-[16px] sm:text-[18px] font-bold text-primary mb-1.5 sm:mb-2 text-center">
                                {productName}
                            </h3>
                            <p className="text-[12px] sm:text-[13px] text-primary/60 font-bold mb-4 sm:mb-6 text-center">
                                투자 금액을 입력하세요
                            </p>

                            {/* Amount Input */}
                            <div className="mb-4 sm:mb-6">
                                <div className="relative group text-center px-2">
                                    <div className="flex items-baseline justify-center gap-1">
                                        <input
                                            type="text"
                                            value={amountString}
                                            onChange={handleInput}
                                            autoFocus
                                            className="w-full bg-transparent border-none p-0 text-[26px] sm:text-[32px] font-bold text-primary text-center focus:outline-none tabular-nums placeholder:text-primary/10"
                                            placeholder="0"
                                        />
                                        <span className="text-[14px] sm:text-[16px] font-bold text-primary/40 shrink-0">원</span>
                                    </div>
                                    <div className="h-1 w-1/3 mx-auto mt-1 bg-gradient-to-r from-transparent via-primary/10 to-transparent block" />

                                    <div className="mt-2 h-5 sm:h-6 flex items-center justify-center">
                                        <AnimatePresence mode="wait">
                                            {amount > 0 ? (
                                                <motion.p
                                                    key={amount}
                                                    initial={{ opacity: 0, y: 3 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -3 }}
                                                    className="text-[12px] sm:text-[14px] font-bold text-primary/60 tracking-tighter"
                                                >
                                                    {numberToKorean(amount)}원
                                                </motion.p>
                                            ) : null}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-2 sm:gap-3">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 rounded-xl sm:rounded-2xl text-[14px] sm:text-[15px] font-bold border-2 border-primary/10 text-primary/60 hover:bg-primary/5 transition-all"
                                >
                                    취소
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={amount === 0}
                                    className="flex-1 py-3 rounded-xl sm:rounded-2xl text-[14px] sm:text-[15px] font-bold bg-primary text-white hover:bg-primary-hover disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    추가
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
