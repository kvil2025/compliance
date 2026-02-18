'use client';

import React from 'react';

interface ElguetaLogoProps {
    variant?: 'dark' | 'orange' | 'white';
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
    showSubtitle?: boolean;
    className?: string;
    animated?: boolean;
}

const sizeMap = {
    sm: { width: 120, height: 40 },
    md: { width: 180, height: 60 },
    lg: { width: 260, height: 86 },
    xl: { width: 360, height: 120 },
    hero: { width: 500, height: 166 },
};

export default function ElguetaLogo({
    variant = 'dark',
    size = 'md',
    showSubtitle = true,
    className = '',
    animated = false,
}: ElguetaLogoProps) {
    const dimensions = sizeMap[size];
    const scale = dimensions.width / 500;

    const colors = {
        dark: { main: '#1B2B4B', dots: '#E8461E', subtitle: '#1B2B4B' },
        orange: { main: '#E8461E', dots: '#E8461E', subtitle: '#E8461E' },
        white: { main: '#FFFFFF', dots: '#E8461E', subtitle: '#FFFFFF' },
    };

    const { main, dots, subtitle } = colors[variant];

    return (
        <svg
            width={dimensions.width}
            height={dimensions.height}
            viewBox="0 0 500 166"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            role="img"
            aria-label="Elgueta Compliance & Legal"
        >
            {/* Three dots */}
            <g className={animated ? 'elgueta-dots' : ''}>
                <circle cx="218" cy="22" r="10" fill={dots}>
                    {animated && (
                        <animate
                            attributeName="opacity"
                            values="0;1;1"
                            dur="1.5s"
                            begin="0.3s"
                            fill="freeze"
                        />
                    )}
                </circle>
                <circle cx="250" cy="22" r="10" fill={dots}>
                    {animated && (
                        <animate
                            attributeName="opacity"
                            values="0;1;1"
                            dur="1.5s"
                            begin="0.5s"
                            fill="freeze"
                        />
                    )}
                </circle>
                <circle cx="282" cy="22" r="10" fill={dots}>
                    {animated && (
                        <animate
                            attributeName="opacity"
                            values="0;1;1"
                            dur="1.5s"
                            begin="0.7s"
                            fill="freeze"
                        />
                    )}
                </circle>
            </g>

            {/* ELGUETA text */}
            <text
                x="250"
                y="95"
                textAnchor="middle"
                fontFamily="'Inter', 'Helvetica Neue', Arial, sans-serif"
                fontWeight="900"
                fontSize="72"
                letterSpacing="6"
                fill={main}
            >
                {animated ? (
                    <>
                        ELGUËTA
                        <animate
                            attributeName="opacity"
                            values="0;1"
                            dur="1s"
                            begin="0s"
                            fill="freeze"
                        />
                    </>
                ) : (
                    'ELGUËTA'
                )}
            </text>

            {/* COMPLIANCE & LEGAL subtitle */}
            {showSubtitle && (
                <text
                    x="250"
                    y="135"
                    textAnchor="middle"
                    fontFamily="'Inter', 'Helvetica Neue', Arial, sans-serif"
                    fontSize="26"
                    letterSpacing="4"
                    fill={subtitle}
                >
                    {animated ? (
                        <>
                            <tspan fontWeight="700">COMPLIANCE</tspan>
                            <tspan fontWeight="300"> &amp; </tspan>
                            <tspan fontWeight="700">LEGAL</tspan>
                            <animate
                                attributeName="opacity"
                                values="0;1"
                                dur="1s"
                                begin="0.8s"
                                fill="freeze"
                            />
                        </>
                    ) : (
                        <>
                            <tspan fontWeight="700">COMPLIANCE</tspan>
                            <tspan fontWeight="300"> &amp; </tspan>
                            <tspan fontWeight="700">LEGAL</tspan>
                        </>
                    )}
                </text>
            )}
        </svg>
    );
}

// Small icon-only version (just the three dots)
export function ElguetaIcon({
    size = 32,
    className = '',
}: {
    size?: number;
    className?: string;
}) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            role="img"
            aria-label="Elgueta"
        >
            <rect width="32" height="32" rx="8" fill="#1B2B4B" />
            <circle cx="10" cy="16" r="3.5" fill="#E8461E" />
            <circle cx="16" cy="10" r="3.5" fill="#E8461E" />
            <circle cx="22" cy="16" r="3.5" fill="#E8461E" />
        </svg>
    );
}

// Compact horizontal logo for sidebar
export function ElguetaLogoCompact({
    variant = 'dark',
    className = '',
}: {
    variant?: 'dark' | 'white';
    className?: string;
}) {
    const main = variant === 'dark' ? '#1B2B4B' : '#FFFFFF';
    const sub = variant === 'dark' ? '#64748B' : '#94A3B8';

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <ElguetaIcon size={36} />
            <div className="flex flex-col">
                <span
                    style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 800,
                        fontSize: '16px',
                        letterSpacing: '1px',
                        color: main,
                        lineHeight: 1.1,
                    }}
                >
                    ELGUËTA
                </span>
                <span
                    style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '9px',
                        letterSpacing: '2px',
                        color: sub,
                        lineHeight: 1.2,
                    }}
                >
                    COMPLIANCE & LEGAL
                </span>
            </div>
        </div>
    );
}
