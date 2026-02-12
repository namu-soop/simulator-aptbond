export interface ResultData {
    monthly: number;
    annual: number;
    depositAnnual: number;
    depositRate: number;
    extraAnnual: number;
    laborHours: number;
    extraLaborHours: number;
}

export interface InvestorType {
    code: string;
    name: string;
    tax: number;
    taxDisplay: string;
    highlight?: boolean;
}

export interface Product {
    code: string;
    name: string;
    rate: string;
    rateNum: number;
}

