import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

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
        title: 'Expenses',
        href: ExpenseController.index().url,
    },
    {
        title: 'View',
        href: '#',
    },
];

interface Expense {
    id: number;
    name: string;
    category: string;
    amount: string;
    expense_date: string;
    is_recurring: boolean;
    recurring_frequency: string | null;
    notes?: string;
}

export default function Show({ expense }: { expense: Expense }) {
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

    const getCategoryColor = (category: string): string => {
        const colors: Record<string, string> = {
            rent: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            cable_tv: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
            wifi: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
            petrol: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
            electricity: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
            cursor: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
            daily: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        };
        return (
            colors[category] ||
            'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
        );
    };

    const formatCategory = (category: string): string => {
        return category
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Expense: ${expense.name}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{expense.name}</h1>
                        <p className="text-muted-foreground">
                            Expense Details
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={ExpenseController.edit(expense.id).url}>
                            <Button variant="outline">Edit</Button>
                        </Link>
                        <Link href={ExpenseController.index().url}>
                            <Button variant="outline">Back to List</Button>
                        </Link>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle>{expense.name}</CardTitle>
                                <CardDescription>
                                    {formatDate(expense.expense_date)}
                                </CardDescription>
                            </div>
                            <span
                                className={`rounded-full px-3 py-1 text-sm font-medium ${getCategoryColor(expense.category)}`}
                            >
                                {formatCategory(expense.category)}
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Amount
                                </p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(expense.amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Expense Date
                                </p>
                                <p className="text-lg font-semibold">
                                    {formatDate(expense.expense_date)}
                                </p>
                            </div>
                            {expense.is_recurring && (
                                <>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Recurring
                                        </p>
                                        <p className="text-lg font-semibold">
                                            Yes
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Frequency
                                        </p>
                                        <p className="text-lg font-semibold capitalize">
                                            {expense.recurring_frequency}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {expense.notes && (
                            <div className="border-t pt-6">
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Notes
                                </p>
                                <p className="text-sm">{expense.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

