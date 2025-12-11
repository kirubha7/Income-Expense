import { useState, useEffect, useCallback } from 'react';
import { router } from '@inertiajs/react';

export interface MonthFilter {
    month: number;
    year: number;
}

export function useMonthFilter() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // 1-12
    const currentYear = now.getFullYear();

    const [monthFilter, setMonthFilter] = useState<MonthFilter>(() => {
        const saved = localStorage.getItem('monthFilter');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                return {
                    month: parsed.month || currentMonth,
                    year: parsed.year || currentYear,
                };
            } catch {
                return { month: currentMonth, year: currentYear };
            }
        }
        return { month: currentMonth, year: currentYear };
    });

    const updateMonthFilter = useCallback((month: number, year: number) => {
        const newFilter = { month, year };
        setMonthFilter(newFilter);
        localStorage.setItem('monthFilter', JSON.stringify(newFilter));
    }, []);

    const applyFilterToUrl = useCallback((url: string, additionalParams?: Record<string, any>) => {
        const params = new URLSearchParams();
        params.set('month', monthFilter.month.toString());
        params.set('year', monthFilter.year.toString());
        
        if (additionalParams) {
            Object.entries(additionalParams).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    params.set(key, value.toString());
                }
            });
        }

        const separator = url.includes('?') ? '&' : '?';
        return `${url}${separator}${params.toString()}`;
    }, [monthFilter]);

    return {
        monthFilter,
        updateMonthFilter,
        applyFilterToUrl,
    } as const;
}

