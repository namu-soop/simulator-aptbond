'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { calculateResultData } from '../lib/calculations';
import Logo from '../components/shared/Logo';
import AmountInputScreen from '../components/screens/AmountInputScreen';
import SelectionScreen from '../components/screens/SelectionScreen';
import ResultScreen from '../components/screens/ResultScreen';
import ProductInfoOverlay from '../components/screens/ProductInfoOverlay';
import EditOverlay from '../components/screens/EditOverlay';
import ConsultationOverlay from '../components/screens/ConsultationOverlay';

export default function Home() {
    // === State Management ===
    const [amount, setAmount] = useState('');
    const [inputValue, setInputValue] = useState('');
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

    const [showTypeSelector, setShowTypeSelector] = useState(false);
    const [showProductSelector, setShowProductSelector] = useState(false);

    const [showResult, setShowResult] = useState(false);
    const [showEditOverlay, setShowEditOverlay] = useState(false);
    const [isUpdateMode, setIsUpdateMode] = useState(false);
    const [showConsultation, setShowConsultation] = useState(false);

    const [showLogo, setShowLogo] = useState(true);
    const lastScrollY = useRef(0);
    const [showProductInfo, setShowProductInfo] = useState(false);
    const prevDigits = useRef('');

    // === History API for Browser Back Button ===
    const isNavigatingBack = useRef(false);

    // Get current screen name
    const getCurrentScreen = useCallback(() => {
        if (showConsultation) return 'consultation';
        if (showEditOverlay) return 'edit';
        if (showProductInfo) return 'productInfo';
        if (showResult) return 'result';
        if (amount) return 'selection';
        return 'input';
    }, [showConsultation, showEditOverlay, showProductInfo, showResult, amount]);

    // Push history state when screen changes
    useEffect(() => {
        if (isNavigatingBack.current) {
            isNavigatingBack.current = false;
            return;
        }

        const screen = getCurrentScreen();
        const currentState = window.history.state?.screen;

        if (currentState !== screen) {
            window.history.pushState({ screen }, '', '');
        }
    }, [getCurrentScreen]);

    // Handle browser back button
    useEffect(() => {
        const handlePopState = (event: PopStateEvent) => {
            isNavigatingBack.current = true;
            const targetScreen = event.state?.screen || 'input';

            // Navigate to target screen by closing/opening appropriate states
            switch (targetScreen) {
                case 'input':
                    setAmount('');
                    setInputValue('');
                    setSelectedType(null);
                    setSelectedProduct(null);
                    setShowTypeSelector(false);
                    setShowProductSelector(false);
                    setShowResult(false);
                    setShowEditOverlay(false);
                    setShowProductInfo(false);
                    setShowConsultation(false);
                    break;
                case 'selection':
                    setShowResult(false);
                    setShowEditOverlay(false);
                    setShowProductInfo(false);
                    setShowConsultation(false);
                    break;
                case 'result':
                    setShowEditOverlay(false);
                    setShowProductInfo(false);
                    setShowConsultation(false);
                    break;
                case 'productInfo':
                    setShowEditOverlay(false);
                    setShowConsultation(false);
                    break;
                case 'edit':
                    setShowConsultation(false);
                    break;
            }
        };

        window.addEventListener('popstate', handlePopState);

        // Initialize history state on mount
        if (!window.history.state?.screen) {
            window.history.replaceState({ screen: 'input' }, '', '');
        }

        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // === Handlers ===

    const handleCustomInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const cursorPos = input.selectionStart || 0;
        const currentValue = input.value;

        // 숫자만 추출
        const digitsOnly = currentValue.replace(/[^\d]/g, '');

        // 한글/영문만 입력된 경우 (숫자가 변경되지 않음) - 이전 값 유지
        if (digitsOnly === prevDigits.current && digitsOnly !== '') {
            return;
        }

        // 유효성 체크
        if (digitsOnly.length > 12) return;
        if (digitsOnly && parseInt(digitsOnly) >= 100000000000) return;

        // 포맷팅
        const formatted = digitsOnly ? parseInt(digitsOnly).toLocaleString('ko-KR') : '';

        // 현재 값에서 커서 위치까지의 숫자 개수만 센다
        const digitsBeforeCursor = currentValue.substring(0, cursorPos).replace(/[^\d]/g, '').length;

        // 포맷팅된 값에서 같은 개수의 숫자 위치 찾기
        let digitCount = 0;
        let newCursorPos = formatted.length;

        for (let i = 0; i < formatted.length; i++) {
            if (/\d/.test(formatted[i])) {
                if (digitCount === digitsBeforeCursor) {
                    newCursorPos = i;
                    break;
                }
                digitCount++;
            }
        }

        prevDigits.current = digitsOnly;
        setInputValue(formatted);

        // 상태 업데이트 후 커서 위치 설정
        setTimeout(() => {
            input.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    }, []);

    const confirmAndNavigate = useCallback(() => {
        if (!inputValue) return;
        const numValue = parseInt(inputValue.replace(/,/g, ''));
        if (!isNaN(numValue) && numValue > 0) {
            setAmount(numValue.toString());
            // Reset selectors for fresh flow
            setShowTypeSelector(false);
            setShowProductSelector(false);
            setTimeout(() => setShowTypeSelector(true), 400);
        }
    }, [inputValue]);

    const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            confirmAndNavigate();
        }
    }, [confirmAndNavigate]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        // 숫자 키와 제어 키(Backspace, Delete, Tab, Arrow keys 등)만 허용
        const key = e.key;
        const isNumber = /^[0-9]$/.test(key);
        const isControlKey = [
            'Backspace',
            'Delete',
            'Tab',
            'ArrowLeft',
            'ArrowRight',
            'ArrowUp',
            'ArrowDown',
            'Home',
            'End',
            'Enter'
        ].includes(key);
        
        if (!isNumber && !isControlKey && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
        }
    }, []);

    const handleTypeSelect = useCallback((code: string) => {
        setSelectedType(code);
        setTimeout(() => setShowProductSelector(true), 300);
    }, []);

    const handleProductSelect = useCallback((code: string) => {
        setSelectedProduct(code);
    }, []);

    const handleLogoClick = useCallback(() => {
        setAmount('');
        setInputValue('');
        setSelectedType(null);
        setSelectedProduct(null);
        setShowTypeSelector(false);
        setShowProductSelector(false);
        setShowProductInfo(false);
        setShowResult(false);
        setShowEditOverlay(false);
        setIsUpdateMode(false);
        setShowConsultation(false);
    }, []);

    const handleApplyEdit = useCallback((newAmount: string, newType: string, newProduct: string) => {
        setAmount(newAmount);
        setSelectedType(newType);
        setSelectedProduct(newProduct);
        setIsUpdateMode(true);
        // We don't setShowResult(false) here to avoid unmounting and full re-animation
    }, []);

    const handleAmountEdit = useCallback(() => {
        if (amount) {
            setInputValue(parseInt(amount).toLocaleString('ko-KR'));
        }
        setTimeout(() => {
            setAmount('');
            setShowTypeSelector(false);
            setShowProductSelector(false);
            setShowResult(false);
        }, 300);
    }, [amount]);

    const handleShowResult = useCallback(() => {
        setIsUpdateMode(false);
        setShowResult(true);
    }, []);

    // Scroll listener for Logo
    useEffect(() => {
        if (showProductInfo) return;
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
                setShowLogo(false);
            } else if (currentScrollY < lastScrollY.current) {
                setShowLogo(true);
            }
            lastScrollY.current = currentScrollY;
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [showProductInfo]);

    const resultData = calculateResultData(amount, selectedProduct, selectedType);

    return (
        <main className="min-h-screen relative bg-primary-light font-sans text-primary">
            <AnimatePresence mode="wait">
                {!amount && (
                    <AmountInputScreen
                        key="input-screen"
                        inputValue={inputValue}
                        onInputChange={handleCustomInput}
                        onKeyPress={handleKeyPress}
                        onKeyDown={handleKeyDown}
                        onConfirm={confirmAndNavigate}
                        isValid={inputValue.length > 0}
                    />
                )}

                {amount && !showResult && (
                    <SelectionScreen
                        key="selection-screen"
                        amount={amount}
                        onAmountEdit={handleAmountEdit}
                        selectedType={selectedType}
                        onTypeSelect={handleTypeSelect}
                        showTypeSelector={showTypeSelector}
                        selectedProduct={selectedProduct}
                        onProductSelect={handleProductSelect}
                        showProductSelector={showProductSelector}
                        onShowResult={handleShowResult}
                    />
                )}

                {showResult && resultData && selectedProduct && (
                    <ResultScreen
                        key="result-screen"
                        resultData={resultData}
                        selectedProductCode={selectedProduct}
                        onReset={handleLogoClick}
                        onEdit={() => {
                            setShowEditOverlay(true);
                        }}
                        onConsult={() => setShowConsultation(true)}
                        isUpdateMode={isUpdateMode}
                    />
                )}
            </AnimatePresence>

            {/* Global Overlays */}
            <Logo onClick={handleLogoClick} show={showLogo} className="z-50" />

            <div className={`fixed top-4 right-4 sm:top-5 sm:right-6 md:top-[46px] md:right-12 z-50 transition-all duration-300 ${showLogo ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-5 pointer-events-none'}`}>
                <button
                    onClick={() => setShowProductInfo(!showProductInfo)}
                    className="text-[11px] sm:text-[12px] text-primary border border-primary/20 bg-white/50 hover:bg-primary hover:text-white hover:border-transparent font-semibold transition-all tracking-[0.02em] px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl backdrop-blur-sm"
                >
                    상품 구조 안내
                </button>
            </div>

            <EditOverlay
                show={showEditOverlay}
                onClose={() => setShowEditOverlay(false)}
                currentAmount={amount}
                currentType={selectedType}
                currentProduct={selectedProduct}
                onApply={handleApplyEdit}
            />

            <ProductInfoOverlay
                show={showProductInfo}
                onClose={() => setShowProductInfo(false)}
            />

            <ConsultationOverlay
                show={showConsultation}
                onClose={() => setShowConsultation(false)}
            />
        </main>
    );
}

