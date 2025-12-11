import IncomeController from '@/actions/App/Http/Controllers/IncomeController';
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
        title: 'Incomes',
        href: IncomeController.index().url,
    },
    {
        title: 'View',
        href: '#',
    },
];

interface Income {
    id: number;
    source: string;
    amount: string;
    income_date: string;
    is_recurring: boolean;
    recurring_frequency: string | null;
    notes?: string;
}

export default function Show({ income }: { income: Income }) {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Income: ${income.source}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{income.source}</h1>
                        <p className="text-muted-foreground">
                            Income Details
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={IncomeController.edit(income.id).url}>
                            <Button variant="outline">Edit</Button>
                        </Link>
                        <Link href={IncomeController.index().url}>
                            <Button variant="outline">Back to List</Button>
                        </Link>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle>{income.source}</CardTitle>
                                <CardDescription>
                                    {formatDate(income.income_date)}
                                </CardDescription>
                            </div>
                            {income.is_recurring && (
                                <span className="rounded-full px-3 py-1 text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                    Recurring
                                </span>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Amount
                                </p>
                                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {formatCurrency(income.amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Income Date
                                </p>
                                <p className="text-lg font-semibold">
                                    {formatDate(income.income_date)}
                                </p>
                            </div>
                            {income.is_recurring && (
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
                                            {income.recurring_frequency}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {income.notes && (
                            <div className="border-t pt-6">
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Notes
                                </p>
                                <p className="text-sm">{income.notes}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

