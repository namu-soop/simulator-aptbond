export const DEPOSIT_RATE = 0.02;
export const DEPOSIT_TAX = 0.154;
export const MIN_WAGE = 10320;
export const MONTHLY_MIN_WAGE = 2156880; // 2026 Minimum Monthly Wage
export const PRESET_AMOUNTS = [
    { label: '1억', value: 100000000 },
    { label: '5억', value: 500000000 },
    { label: '8억', value: 800000000 },
    { label: '10억', value: 1000000000 },
];

export const INVESTOR_TYPES = [
    { code: 'individual', name: '개인', tax: 0.275, taxDisplay: '원천징수 27.5%' },
    { code: 'general_corp', name: '일반법인', tax: 0.22, taxDisplay: '법인세 22%' },
    { code: 'loan_corp', name: '대부법인', tax: 0, taxDisplay: '세율 0%', highlight: true },
];

export const PRODUCTS = [
    { code: 'abc', name: 'ABC 투자', rate: '8.0', rateNum: 0.08 },
    { code: 'year1', name: '1년 기간형', rate: '8.5', rateNum: 0.085 },
    { code: 'year2', name: '2년 기간형', rate: '9.0', rateNum: 0.09 },
    { code: 'mix_a', name: '혼합 A (기간1 + 기간2)', rate: '8.75', rateNum: 0.0875 },
    { code: 'mix_b', name: '혼합 B (ABC + 기간2)', rate: '8.5', rateNum: 0.085 },
    { code: 'mix_c', name: '혼합 C (ABC + 기간1)', rate: '8.25', rateNum: 0.0825 },
];

export const PRODUCT_DESCRIPTIONS: { [key: string]: string } = {
    'abc': '근질권 설정 기반 안정 구조',
    'year1': '단기 유동성 중심 구조',
    'year2': '프리미엄 최고 수익 중심 구조',
    'mix_a': '기간 분산 기반 구조',
    'mix_b': '안정·고수익 조합 구조',
    'mix_c': '안정·유동성 분산 구조'
};
