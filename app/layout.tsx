import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: 'SOOP partners | 투자 시뮬레이터',
    description: '전문 투자 파트너 SOOP partners가 제공하는 데이터 기반 투자 시뮬레이션 서비스입니다.',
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
