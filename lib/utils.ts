export function numberToKorean(num: number): string {
    const units = ['', '만', '억', '조'];
    const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

    if (num === 0) return '영';

    const result: string[] = [];
    let unitIndex = 0;

    const chunkToKorean = (value: number) => {
        const thousands = Math.floor(value / 1000);
        const hundreds = Math.floor((value % 1000) / 100);
        const tens = Math.floor((value % 100) / 10);
        const ones = value % 10;

        const tokens: string[] = [];
        if (thousands > 0) tokens.push((thousands === 1 ? '' : digits[thousands]) + '천');
        if (hundreds > 0) tokens.push((hundreds === 1 ? '' : digits[hundreds]) + '백');
        if (tens > 0) tokens.push((tens === 1 ? '' : digits[tens]) + '십');
        if (ones > 0) tokens.push(digits[ones]);
        // 정석 표기: 같은 단위군(천/백/십/일) 안에서는 붙여쓴다.
        return tokens.join('');
    };

    while (num > 0) {
        const part = num % 10000;
        if (part > 0) {
            const partStr = chunkToKorean(part);
            const withUnit = [partStr, units[unitIndex]].filter(Boolean).join('');
            result.unshift(withUnit);
        }
        num = Math.floor(num / 10000);
        unitIndex++;
    }

    // 덩어리(만·억·조) 사이는 띄어쓰기 (한글 맞춤법 제44항)
    return result.join(' ');
}
