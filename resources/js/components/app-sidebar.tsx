import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
} from '@/components/ui/sidebar';
import EmiController from '@/actions/App/Http/Controllers/EmiController';
import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import BudgetController from '@/actions/App/Http/Controllers/BudgetController';
import IncomeController from '@/actions/App/Http/Controllers/IncomeController';
import { dashboard } from '@/routes';
import { type NavItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import { CreditCard, LayoutGrid, Receipt, Target, TrendingUp, Calendar } from 'lucide-react';
import { useMonthFilter } from '@/hooks/use-month-filter';
import AppLogo from './app-logo';

const getMainNavItems = (month: number, year: number): NavItem[] => {
    const monthYearParams = `?month=${month}&year=${year}`;
    
    return [
        {
            title: 'Dashboard',
            href: `${dashboard().url}${monthYearParams}`,
            icon: LayoutGrid,
        },
        {
            title: 'EMI',
            href: EmiController.index().url,
            icon: CreditCard,
        },
        {
            title: 'Expenses',
            href: `${ExpenseController.index().url}${monthYearParams}`,
            icon: Receipt,
        },
        {
            title: 'Budgets',
            href: `${BudgetController.index().url}${monthYearParams}`,
            icon: Target,
        },
        {
            title: 'Income',
            href: `${IncomeController.index().url}${monthYearParams}`,
            icon: TrendingUp,
        },
    ];
};

const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export function AppSidebar() {
    const { monthFilter, updateMonthFilter } = useMonthFilter();

    const handleMonthChange = (month: number) => {
        updateMonthFilter(month, monthFilter.year);
        // Reload current page with new month filter
        const currentUrl = window.location.pathname;
        router.get(currentUrl, {
            month,
            year: monthFilter.year,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleYearChange = (year: number) => {
        updateMonthFilter(monthFilter.month, year);
        // Reload current page with new year filter
        const currentUrl = window.location.pathname;
        router.get(currentUrl, {
            month: monthFilter.month,
            year,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={`${dashboard().url}?month=${monthFilter.month}&year=${monthFilter.year}`} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={getMainNavItems(monthFilter.month, monthFilter.year)} />
                
                <div className="px-3 py-2 border-t">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-sidebar-foreground/70">
                            <Calendar className="h-4 w-4" />
                            <span>Month Filter</span>
                        </div>
                        <div className="space-y-2 px-2">
                            <select
                                value={monthFilter.month}
                                onChange={(e) => handleMonthChange(Number(e.target.value))}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {monthNames.map((month, index) => (
                                    <option key={index + 1} value={index + 1}>
                                        {month}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                value={monthFilter.year}
                                onChange={(e) => handleYearChange(Number(e.target.value))}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                min="2020"
                                max="2100"
                            />
                        </div>
                    </div>
                </div>
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
