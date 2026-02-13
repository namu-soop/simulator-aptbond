import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: 'SOOP PARTNERS | 시뮬레이터',
    description: '주식회사 숲파트너스가 제공하는 데이터 기반 투자 시뮬레이션 서비스입니다.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="ko">
            <body>
                {children}
            </body>
        </html>
    )
}
