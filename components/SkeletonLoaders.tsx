'use client';

import React from 'react';

/**
 * 💀 SKELETON LOADERS
 * Componentes de carga visual que reemplazan los spinners genéricos.
 * Mejoran el perceived performance y la UX B2B enterprise.
 */

// ─── Base Skeleton Pulse ────────────────────────────────────

interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
    return (
        <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`} />
    );
}

// ─── Card Skeleton (para meetings, checklists, etc.) ────────

export function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
            <div className="flex items-start gap-4">
                <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <div className="flex gap-4">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-28" />
                    </div>
                    <div className="flex gap-4 pt-1">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full flex-shrink-0" />
            </div>
        </div>
    );
}

// ─── Stats Grid Skeleton ────────────────────────────────────

export function SkeletonStatsGrid({ count = 4 }: { count?: number }) {
    return (
        <div className={`grid grid-cols-2 lg:grid-cols-${count} gap-4`}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
                    <Skeleton className="w-11 h-11 rounded-xl mb-3" />
                    <Skeleton className="h-7 w-16 mb-2" />
                    <Skeleton className="h-3 w-24" />
                </div>
            ))}
        </div>
    );
}

// ─── Course Card Skeleton ───────────────────────────────────

export function SkeletonCourseCard() {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
            {/* Header area */}
            <div className="p-6 pb-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded-lg" />
                        <Skeleton className="h-4 w-16 rounded-full" />
                    </div>
                    <Skeleton className="h-5 w-20 rounded-full" />
                </div>
            </div>
            {/* Body */}
            <div className="px-6 pb-5 space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-3/4" />
                <div className="flex gap-3 pt-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-12" />
                </div>
                {/* Progress bar */}
                <div className="pt-2">
                    <div className="flex justify-between mb-1">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-8" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                </div>
                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <Skeleton className="w-6 h-6 rounded-full" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-3 w-12" />
                </div>
            </div>
        </div>
    );
}

// ─── Table Skeleton ─────────────────────────────────────────

export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-slate-50 px-5 py-3 flex gap-4 border-b border-slate-200/60">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={i} className="h-4 flex-1" />
                ))}
            </div>
            {/* Rows */}
            {Array.from({ length: rows }).map((_, row) => (
                <div key={row} className="px-5 py-4 flex gap-4 border-b border-slate-100 last:border-0">
                    {Array.from({ length: cols }).map((_, col) => (
                        <Skeleton key={col} className="h-3 flex-1" />
                    ))}
                </div>
            ))}
        </div>
    );
}

// ─── Page Loading (full module skeleton) ────────────────────

export function SkeletonPage() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <Skeleton className="h-11 w-40 rounded-xl" />
            </div>

            {/* Stats */}
            <SkeletonStatsGrid />

            {/* Cards */}
            <div className="space-y-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
            </div>
        </div>
    );
}
