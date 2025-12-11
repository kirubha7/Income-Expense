import BudgetController from '@/actions/App/Http/Controllers/BudgetController';
import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Budgets',
        href: BudgetController.index().url,
    },
    {
        title: 'View',
        href: '#',
    },
];

interface Budget {
    id: number;
    category: string;
    amount: string;
    month: number;
    year: number;
    notes?: string;
    spent_amount?: number;
    remaining_amount?: number;
    is_over_budget?: boolean;
    percentage_spent?: number;
}

interface Expense {
    id: number;
    name: string;
    amount: string;
    expense_date: string;
    notes?: string;
}

interface PaginatedExpenses {
    data: Expense[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    last_page: number;
}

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

export default function Show({
    budget,
    expenses,
}: {
    budget: Budget;
    expenses: PaginatedExpenses;
}) {
    const { flash } = usePage().props as any;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const formatCurrency = (amount: string | number): string => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(Number(amount));
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatCategory = (category: string): string => {
        return category
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const getCategoryColor = (category: string): string => {
        const colors: Record<string, string> = {
            electricity: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
            petrol: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
            grocery: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        };
        return (
            colors[category] ||
            'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Budget: ${formatCategory(budget.category)}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            {formatCategory(budget.category)} Budget
                        </h1>
                        <p className="text-muted-foreground">
                            {monthNames[budget.month - 1]} {budget.year}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={ExpenseController.create().url}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Expense
                            </Button>
                        </Link>
                        <Link href={BudgetController.index().url}>
                            <Button variant="outline">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to List
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle>{formatCategory(budget.category)}</CardTitle>
                                <CardDescription>
                                    {monthNames[budget.month - 1]} {budget.year}
                                </CardDescription>
                            </div>
                            <span
                                className={`rounded-full px-3 py-1 text-sm font-medium ${getCategoryColor(budget.category)}`}
                            >
                                Budget
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Budget Amount
                                </p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(budget.amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Spent Amount
                                </p>
                                <p className="text-2xl font-bold text-primary">
                                    {formatCurrency(budget.spent_amount || 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    {budget.is_over_budget ? 'Over Budget' : 'Remaining'}
                                </p>
                                <p
                                    className={`text-2xl font-bold ${
                                        budget.is_over_budget
                                            ? 'text-red-600 dark:text-red-400'
                                            : 'text-green-600 dark:text-green-400'
                                    }`}
                                >
                                    {budget.is_over_budget ? '+' : ''}
                                    {formatCurrency(Math.abs(budget.remaining_amount || 0))}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Percentage Spent
                                </p>
                                <p className="text-2xl font-bold">
                                    {budget.percentage_spent?.toFixed(1) || 0}%
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">Progress</span>
                                <span className="font-medium">
                                    {budget.percentage_spent?.toFixed(1) || 0}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                                <div
                                    className={`h-3 rounded-full transition-all ${
                                        budget.is_over_budget
                                            ? 'bg-red-500'
                                            : (budget.percentage_spent || 0) >= 100
                                              ? 'bg-yellow-500'
                                              : 'bg-green-500'
                                    }`}
                                    style={{
                                        width: `${Math.min(budget.percentage_spent || 0, 100)}%`,
                                    }}
                                />
                            </div>
                        </div>

                        {budget.notes && (
                            <div className="border-t pt-4">
                                <p className="text-sm text-muted-foreground mb-1">
                                    Notes
                                </p>
                                <p className="text-sm">{budget.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Payment History</CardTitle>
                                <CardDescription>
                                    Expenses for {formatCategory(budget.category)} in{' '}
                                    {monthNames[budget.month - 1]} {budget.year}
                                </CardDescription>
                            </div>
                            <Link href={ExpenseController.create().url}>
                                <Button size="sm">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Expense
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {expenses.data.length === 0 ? (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    No expenses recorded for this budget yet.
                                </p>
                                <Link href={ExpenseController.create().url}>
                                    <Button className="mt-4" variant="outline">
                                        Add First Expense
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Date
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Name
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Amount
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Notes
                                                </th>
                                                <th className="px-4 py-3 text-right text-sm font-medium">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {expenses.data.map((expense) => (
                                                <tr
                                                    key={expense.id}
                                                    className="border-b"
                                                >
                                                    <td className="px-4 py-3 text-sm">
                                                        {formatDate(expense.expense_date)}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm font-medium">
                                                        {expense.name}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm font-semibold">
                                                        {formatCurrency(expense.amount)}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-muted-foreground">
                                                        {expense.notes || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Link
                                                                href={ExpenseController.show(expense.id).url}
                                                            >
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0"
                                                                    title="View Expense"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {expenses.last_page > 1 && (
                                    <div className="flex items-center justify-center gap-2 pt-4">
                                        {expenses.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                                                } ${!link.url ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
                                            >
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

