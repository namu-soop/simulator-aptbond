import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { numberToKorean } from '../../lib/utils';

interface AmountInputScreenProps {
    inputValue: string;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onConfirm: () => void;
    isValid: boolean;
}

export default function AmountInputScreen({
    inputValue,
    onInputChange,
    onKeyPress,
    onKeyDown,
    onConfirm,
    isValid
}: AmountInputScreenProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="fixed inset-0 bg-primary-light flex flex-col items-center justify-center z-10 px-4 sm:px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-3xl relative"
            >
                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="text-[16px] sm:text-[18px] md:text-[20px] text-primary font-bold mb-8 sm:mb-10 md:mb-12 text-center tracking-tight"
                >
                    운용 자산 규모를 알려주세요
                </motion.h1>

                {/* Main Input Area */}
                <div className="mb-10 sm:mb-12 md:mb-16">
                    <motion.div
                        className="flex justify-center mb-4 sm:mb-6"
                        onClick={() => inputRef.current?.focus()}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                    >
                        <div className="relative w-full max-w-[650px] group">
                            <input
                                ref={inputRef}
                                type="text"
                                value={inputValue}
                                onChange={onInputChange}
                                onKeyPress={onKeyPress}
                                onKeyDown={onKeyDown}
                                placeholder="0"
                                autoComplete="off"
                                className="font-bold text-primary bg-transparent outline-none border-none ring-0 focus:outline-none focus:ring-0 focus:border-none tabular-nums tracking-tight caret-primary placeholder:text-primary/10 text-center w-full transition-all duration-300 text-[40px] sm:text-[56px] md:text-[80px]"
                                style={{
                                    textShadow: inputValue ? '0 10px 30px rgba(5, 60, 60, 0.05)' : 'none'
                                }}
                                autoFocus
                            />
                            {/* Focus Underline Effect */}
                            <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] sm:h-[3px] bg-primary/20 rounded-full transition-all duration-500 ${inputValue ? 'w-full opacity-100' : 'w-0 opacity-0'}`} />
                        </div>
                    </motion.div>

                    {/* Korean Text Helper */}
                    <div className="text-center h-[24px]">
                        {inputValue && (
                            <motion.p
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-[14px] sm:text-[16px] md:text-[20px] text-primary/70 font-medium inline-block bg-white/50 px-3 sm:px-4 py-1 rounded-full backdrop-blur-sm"
                            >
                                {numberToKorean(parseInt(inputValue.replace(/,/g, '')))}
                            </motion.p>
                        )}
                    </div>
                </div>

                {/* CTA Button */}
                <motion.div
                    className="text-center px-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                >
                    <button
                        onClick={onConfirm}
                        disabled={!isValid}
                        className={`
                            w-full sm:w-auto px-8 sm:px-12 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-[15px] sm:text-[17px] font-bold tracking-wide transition-all duration-300
                            ${isValid
                                ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 hover:bg-primary-hover ring-2 ring-primary ring-offset-2 ring-offset-[#F8F9F8]'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }
                        `}
                    >
                        시뮬레이션 시작하기
                    </button>
                </motion.div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
                className="absolute bottom-6 sm:bottom-10 text-[10px] sm:text-[11px] text-primary/30 font-normal"
            >
                © 2026 SOOP PARTNERS. All Rights Reserved.
            </motion.div>
        </div>
    );
}
