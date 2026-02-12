import React from 'react';
import Image from 'next/image';

interface LogoProps {
    onClick?: () => void;
    show?: boolean;
    className?: string; // For additional styling if needed (e.g. z-index)
}

export default function Logo({ onClick, show = true, className = '' }: LogoProps) {
    return (
        <div
            onClick={onClick}
            className={`fixed top-4 left-4 sm:top-5 sm:left-6 md:top-[28px] md:left-12 cursor-pointer transition-all duration-300 ${className}`}
            style={{
                opacity: show ? 1 : 0,
                transform: show ? 'translateY(0)' : 'translateY(-20px)',
                pointerEvents: show ? 'auto' : 'none',
                zIndex: className.includes('z-') ? undefined : 50
            }}
        >
            <Image
                src="/soop-logo.png"
                alt="SOOP Partners"
                width={420}
                height={72}
                priority
                className="object-contain h-10 sm:h-12 md:h-[72px] w-auto"
            />
        </div>
    );
}
