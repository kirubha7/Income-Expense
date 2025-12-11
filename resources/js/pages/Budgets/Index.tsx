import BudgetController from '@/actions/App/Http/Controllers/BudgetController';
import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';

import ConfirmDialog from '@/components/confirm-dialog';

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
];

interface Budget {
    id: number;
    category: string;
    amount: string;
    month: number;
    year: number;
    notes?: string;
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

export default function Index({
    budgets,
    spentAmounts,
    currentMonth,
    currentYear,
}: {
    budgets: Budget[];
    spentAmounts: Record<string, number>;
    currentMonth: number;
    currentYear: number;
}) {
    const { flash } = usePage().props as any;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [budgetToDelete, setBudgetToDelete] = useState<number | null>(null);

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

    const getBudgetStatus = (budget: Budget): {
        status: 'under' | 'over' | 'on';
        percentage: number;
        remaining: number;
    } => {
        const spent = spentAmounts[budget.category] || 0;
        const budgetAmount = Number(budget.amount);
        const percentage = (spent / budgetAmount) * 100;
        const remaining = budgetAmount - spent;

        if (spent > budgetAmount) {
            return { status: 'over', percentage, remaining: -remaining };
        } else if (spent === budgetAmount) {
            return { status: 'on', percentage, remaining: 0 };
        } else {
            return { status: 'under', percentage, remaining };
        }
    };

    const handleDeleteClick = (id: number) => {
        setBudgetToDelete(id);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (budgetToDelete) {
            router.delete(BudgetController.destroy(budgetToDelete).url, {
                onSuccess: () => {
                    toast.success('Budget deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete budget');
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Budgets" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Budgets
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Track your spending against budgets
                        </p>
                    </div>
                    <Link href={BudgetController.create().url}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Budget
                        </Button>
                    </Link>
                </div>


                {budgets.length === 0 ? (
                    <Card>
                        <CardContent className="py-12">
                            <div className="text-center">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No budgets set for this month
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Create a budget to track your spending for
                                    categories like electricity, petrol, grocery,
                                    etc.
                                </p>
                                <Link href={BudgetController.create().url}>
                                    <Button className="mt-4" variant="outline">
                                        Add First Budget
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {budgets.map((budget) => {
                            const status = getBudgetStatus(budget);
                            return (
                                <Card
                                    key={budget.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <CardTitle className="text-lg">
                                                    {formatCategory(budget.category)}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {monthNames[currentMonth - 1]}{' '}
                                                    {currentYear}
                                                </CardDescription>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getCategoryColor(budget.category)}`}
                                            >
                                                Budget
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <p className="text-xs text-muted-foreground">
                                                    Budget Amount
                                                </p>
                                                <p className="text-sm font-semibold">
                                                    {formatCurrency(budget.amount)}
                                                </p>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <p className="text-xs text-muted-foreground">
                                                    Spent
                                                </p>
                                                <p className="text-sm font-semibold">
                                                    {formatCurrency(
                                                        spentAmounts[
                                                            budget.category
                                                        ] || 0,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <p className="text-xs text-muted-foreground">
                                                    {status.status === 'over'
                                                        ? 'Over Budget'
                                                        : 'Remaining'}
                                                </p>
                                                <p
                                                    className={`text-sm font-semibold ${
                                                        status.status === 'over'
                                                            ? 'text-red-600 dark:text-red-400'
                                                            : 'text-green-600 dark:text-green-400'
                                                    }`}
                                                >
                                                    {status.status === 'over'
                                                        ? '+'
                                                        : ''}
                                                    {formatCurrency(
                                                        Math.abs(status.remaining),
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">
                                                    Progress
                                                </span>
                                                <span className="font-medium">
                                                    {status.percentage.toFixed(1)}%
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full transition-all ${
                                                        status.status === 'over'
                                                            ? 'bg-red-500'
                                                            : status.status ===
                                                              'on'
                                                              ? 'bg-yellow-500'
                                                              : 'bg-green-500'
                                                    }`}
                                                    style={{
                                                        width: `${Math.min(status.percentage, 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {budget.notes && (
                                            <div className="border-t pt-4">
                                                <p className="text-xs text-muted-foreground mb-1">
                                                    Notes
                                                </p>
                                                <p className="text-sm line-clamp-2">
                                                    {budget.notes}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex gap-2 border-t pt-4">
                                            <Link
                                                href={BudgetController.show(budget.id).url}
                                                className="flex-1"
                                            >
                                                <Button
                                                    variant="default"
                                                    className="w-full"
                                                >
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View History
                                                </Button>
                                            </Link>
                                            <Link
                                                href={BudgetController.edit(budget.id).url}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title="Edit Budget"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() =>
                                                    handleDeleteClick(budget.id)
                                                }
                                                title="Delete Budget"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDeleteConfirm}
                title="Delete Budget"
                description="Are you sure you want to delete this budget? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </AppLayout>
    );
}

