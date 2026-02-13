import React, { useEffect } from 'react';
import { motion, animate } from 'framer-motion';
import { ResultData } from '../../lib/types';
import { PRODUCTS, MIN_WAGE, MONTHLY_MIN_WAGE } from '../../lib/constants';

interface ResultScreenProps {
    resultData: ResultData;
    selectedProductCode: string;
    onReset: () => void;
    onEdit: () => void;
    onConsult: () => void;
    isUpdateMode?: boolean;
}

export default function ResultScreen({
    resultData,
    selectedProductCode,
    onReset,
    onEdit,
    onConsult,
    isUpdateMode = false,
}: ResultScreenProps) {
    const { annual: investmentAnnual, depositAnnual } = resultData;
    const yearsEquivalent = investmentAnnual / depositAnnual;
    const product = PRODUCTS.find(p => p.code === selectedProductCode) || PRODUCTS[0];

    // Labor value calculations
    const hoursEquivalent = Math.round(resultData.annual / MIN_WAGE);
    const monthsEquivalent = (resultData.annual / MONTHLY_MIN_WAGE).toFixed(1);
    const showMonths = parseFloat(monthsEquivalent) >= 10;

    // Better Counter Component with smooth transitions and sync delay
    const Counter = ({ to, delay = 0 }: { to: number; delay?: number }) => {
        const nodeRef = React.useRef<HTMLSpanElement>(null);
        const prevToRef = React.useRef<number>(to);

        useEffect(() => {
            const node = nodeRef.current;
            if (!node) return;

            const fromValue = isUpdateMode ? prevToRef.current : 0;
            const animationDelay = isUpdateMode ? 0 : delay;
            const animationDuration = isUpdateMode ? 0.8 : 2;

            // Start animation
            const controls = animate(fromValue, to, {
                duration: animationDuration,
                ease: [0.16, 1, 0.3, 1], // Custom cubic-bezier
                delay: animationDelay,
                onUpdate: (value: number) => {
                    node.textContent = Math.round(value).toLocaleString('ko-KR');
                }
            });

            prevToRef.current = to;
            return () => controls.stop();
        }, [to, delay, isUpdateMode]);

        return <span ref={nodeRef} className="tabular-nums" />;
    };

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: isUpdateMode ? 0 : 0.8,
                delayChildren: isUpdateMode ? 0 : 0.2
            }
        }
    };

    const itemVariants = {
        hidden: isUpdateMode ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: isUpdateMode ? 0.3 : 0.8,
                ease: "circOut" as const
            }
        }
    };

    const ctaRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isUpdateMode) return;
        // Scroll to bottom buttons after a reasonable delay (after main animations)
        const timer = setTimeout(() => {
            ctaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 3000); // Reduced delay to 3s for faster transition
        return () => clearTimeout(timer);
    }, [isUpdateMode]);

    const depositPct = Math.min((depositAnnual / investmentAnnual) * 100, 100);

    return (
        <motion.div
            className="fixed inset-0 overflow-hidden bg-[#F8F9F8] z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className="w-full h-full overflow-y-auto">
                <motion.div
                    className="min-h-screen pt-16 sm:pt-[72px] pb-10 sm:pb-[54px] flex flex-col items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {/* Content Section */}
                    <div className="flex-1 w-full max-w-[540px] px-6 sm:px-5">
                        {/* 1. Monthly Cash Flow (Hero) */}
                        <motion.div
                            variants={itemVariants}
                            className="bg-primary-card rounded-2xl sm:rounded-3xl mb-8 sm:mb-[38px] overflow-hidden shadow-[0_20px_50px_rgba(5,60,60,0.08)] border border-primary/[0.03]"
                        >
                            <div className="px-6 sm:px-8 py-7 sm:py-8 text-center">
                                <p className="text-[14px] sm:text-[16px] font-bold text-primary/70 mb-2 sm:mb-3 tracking-tight">
                                    월 활용 가능 현금
                                </p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-[32px] sm:text-[40px] md:text-[48px] font-bold text-primary leading-none tracking-tighter">
                                        <Counter to={resultData.monthly} delay={0.5} />
                                    </span>
                                    <span className="text-[14px] sm:text-[18px] md:text-[20px] font-bold text-primary/60 -translate-y-0.5 sm:-translate-y-1">
                                        원
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        {/* 2. Annual Total (Sub Hero) */}
                        <motion.div
                            variants={itemVariants}
                            className="text-center mb-8 sm:mb-[38px]"
                        >
                            <p className="text-[13px] sm:text-[15px] font-medium text-primary/60 mb-2">연간 총 확보 현금</p>
                            <p className="text-[22px] sm:text-[26px] md:text-[28px] font-bold text-primary tabular-nums tracking-tight">
                                <Counter to={investmentAnnual} delay={1.3} />
                                <span className="text-[13px] sm:text-[15px] md:text-[16px] font-bold text-primary/70 ml-1.5">원</span>
                            </p>

                            {/* Insight Bar */}
                            <div className="mt-4 sm:mt-[22px] flex flex-col items-center justify-center gap-1.5">
                                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 bg-primary-light px-3 sm:px-[18px] py-2 sm:py-[7px] rounded-xl sm:rounded-full shadow-sm border border-primary/5">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary hidden sm:block">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    <p className="text-[12px] sm:text-[14px] text-primary font-bold tracking-tight text-center">
                                        {showMonths ? (
                                            <>
                                                연간 <span className="underline decoration-primary/20 underline-offset-4">{hoursEquivalent.toLocaleString()}시간</span>의 노동 가치<span className="hidden sm:inline text-primary/30"> |</span>
                                                <br className="sm:hidden" />
                                                <span className="hidden sm:inline"> </span><span className="underline decoration-primary/20 underline-offset-4">{monthsEquivalent}개월분</span>의 월급을 창출합니다.
                                            </>
                                        ) : (
                                            <span>연간 <span className="underline decoration-primary/20 underline-offset-4">{hoursEquivalent.toLocaleString()}시간</span>의 노동 가치를 창출합니다.</span>
                                        )}
                                    </p>
                                </div>
                                <p className="text-[9px] sm:text-[10px] text-primary/40 font-normal mt-1 text-center">
                                    * 2026년 최저시급 10,320원 | 최저월급 2,156,880원 기준
                                </p>
                            </div>
                        </motion.div>

                        {/* 3. Comparison Chart */}
                        <motion.div
                            variants={itemVariants}
                            className="bg-primary-card rounded-xl sm:rounded-2xl p-5 sm:p-6 md:p-9 mb-8 sm:mb-[43px] shadow-lg shadow-primary/5 border border-primary/5"
                        >
                            <div className="space-y-4 sm:space-y-6">
                                {/* 1. Deposit Bar */}
                                <div>
                                    <div className="flex justify-between text-[12px] sm:text-[14px] md:text-[15px] text-primary/60 mb-2 sm:mb-[9px] font-bold">
                                        <span>은행 예금 (2.0%)</span>
                                        <span className="text-primary/60 tabular-nums">{depositAnnual.toLocaleString('ko-KR')}원</span>
                                    </div>
                                    <div className="h-[36px] sm:h-[40px] md:h-[45px] bg-[#F5F5F5] rounded-lg relative overflow-hidden flex items-center px-3 sm:px-[18px]">
                                        <motion.div
                                            className="absolute top-0 left-0 bottom-0 bg-primary/15 rounded-lg"
                                            initial={isUpdateMode ? false : { width: 0 }}
                                            animate={{ width: `${depositPct}%` }}
                                            transition={{
                                                duration: isUpdateMode ? 1 : 1.5,
                                                ease: "easeOut",
                                                delay: isUpdateMode ? 0 : 2.2
                                            }}
                                        />
                                        <span className="relative z-10 text-[11px] sm:text-[13px] text-primary/60 font-bold tracking-tight">1년 소요</span>
                                    </div>
                                </div>

                                {/* 2. Investment Bar */}
                                <div>
                                    <div className="flex flex-row justify-between items-baseline text-[12px] sm:text-[14px] md:text-[15px] mb-2 sm:mb-[9px]">
                                        <span className="font-black text-primary">
                                            SOOP {product.name.includes('(') ? (
                                                <>
                                                    <span>{product.name.split(' (')[0]}</span>
                                                    <span className="hidden sm:inline"> ({product.name.split(' (')[1]}</span>
                                                </>
                                            ) : product.name} ({(product.rateNum * 100).toFixed(1)}%)
                                        </span>
                                        <span className="text-primary font-black tabular-nums whitespace-nowrap ml-2">{investmentAnnual.toLocaleString('ko-KR')}원</span>
                                    </div>
                                    <div className="h-[36px] sm:h-[40px] md:h-[45px] bg-[#F5F5F5] rounded-lg relative overflow-hidden flex items-center px-3 sm:px-[18px]">
                                        <motion.div
                                            className="absolute top-0 left-0 bottom-0 bg-primary-light rounded-lg"
                                            initial={isUpdateMode ? false : { width: 0 }}
                                            animate={{ width: '100%' }}
                                            transition={{
                                                duration: isUpdateMode ? 1 : 1.8,
                                                ease: "easeOut",
                                                delay: isUpdateMode ? 0 : 2.5
                                            }}
                                        />
                                        <span className="relative z-10 text-[11px] sm:text-[13px] md:text-[14px] text-primary font-bold pl-0.5 sm:pl-1 tracking-tight">
                                            같은 기간, {yearsEquivalent.toFixed(1)}배 더 높은 수익
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-primary/10 text-center">
                                <p className="text-[13px] sm:text-[15px] md:text-[16px] text-primary font-medium leading-relaxed">
                                    단 1년 만에 <span className="font-bold text-[16px] sm:text-[18px] md:text-[20px] text-primary underline decoration-primary/20 underline-offset-4">{yearsEquivalent.toFixed(1)}년치</span> 예금 이자를 달성했습니다.
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            ref={ctaRef}
                            variants={itemVariants}
                            className="text-center px-1 sm:px-4"
                        >
                            <button
                                onClick={onConsult}
                                className="w-full bg-primary text-white py-4 sm:py-5 rounded-xl sm:rounded-2xl text-[15px] sm:text-[17px] font-black shadow-2xl shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-1 transition-all active:scale-[0.98] duration-200 mb-5 sm:mb-6 flex items-center justify-center gap-2 group"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-12 transition-transform sm:w-5 sm:h-5">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                                전문가에게 이 결과로 상담받기
                            </button>

                            <div className="flex flex-col gap-4 sm:gap-4">
                                <button
                                    onClick={onEdit}
                                    className="text-[14px] sm:text-[15px] text-primary bg-white border border-primary/10 hover:border-primary/30 hover:bg-primary/5 transition-all font-bold py-4 sm:py-4 rounded-xl shadow-sm"
                                >
                                    시뮬레이션 조건 수정하기
                                </button>
                                <button
                                    onClick={onReset}
                                    className="text-[13px] sm:text-[14px] text-primary/30 hover:text-primary/60 underline underline-offset-4 decoration-primary/5 transition-all font-medium py-2"
                                >
                                    처음부터 다시 시뮬레이션 하기
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    <div className="w-full text-center pt-6 sm:pt-9 text-primary/30">
                        <p className="text-[10px] sm:text-[11px] font-normal">
                            © 2026 SOOP PARTNERS. All Rights Reserved.
                        </p>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
