import { PRODUCTS, INVESTOR_TYPES, DEPOSIT_RATE, DEPOSIT_TAX, MIN_WAGE } from './constants';

export const calculate = (amt: number, productCode: string, typeCode: string | null) => {
    if (!typeCode) return null;
    const product = PRODUCTS.find(p => p.code === productCode);
    const type = INVESTOR_TYPES.find(t => t.code === typeCode);
    if (!product || !type) return null;
    const annual = amt * product.rateNum * (1 - type.tax);
    const monthly = annual / 12;
    return {
        monthly: Math.round(monthly),
        annual: Math.round(annual),
    };
};

// 역계산: 목표 월수익 -> 필요 투자금액
export const calculateRequiredAmount = (targetMonthly: number, productCode: string, typeCode: string | null) => {
    if (!typeCode) return 0;
    const product = PRODUCTS.find(p => p.code === productCode);
    const type = INVESTOR_TYPES.find(t => t.code === typeCode);
    if (!product || !type) return 0;

    // 월간 수익 = 투자금액 × 수익률 × (1 - 세율) / 12
    // 투자금액 = 월간 수익 × 12 / (수익률 × (1 - 세율))
    const afterTaxRate = product.rateNum * (1 - type.tax);
    if (afterTaxRate === 0) return 0;

    const requiredAmount = (targetMonthly * 12) / afterTaxRate;
    return Math.ceil(requiredAmount);
};

export const calculateResultData = (amountStr: string, selectedProduct: string | null, selectedType: string | null) => {
    if (!amountStr || selectedProduct === null || selectedType === null) return null;
    const numAmount = parseInt(amountStr);
    const result = calculate(numAmount, selectedProduct, selectedType);
    if (!result) return null;

    const depositAfterTaxRate = DEPOSIT_RATE * (1 - DEPOSIT_TAX);
    const depositAnnual = numAmount * depositAfterTaxRate;
    const extraAnnual = result.annual - depositAnnual;
    return {
        monthly: result.monthly,
        annual: result.annual,
        depositAnnual,
        depositRate: DEPOSIT_RATE,
        extraAnnual,
        laborHours: Math.round(result.annual / MIN_WAGE),
        extraLaborHours: Math.round(extraAnnual / MIN_WAGE)
    };
};

