import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';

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
        title: 'Expenses',
        href: ExpenseController.index().url,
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

export default function Index({
    expenses,
}: {
    expenses: PaginatedExpenses;
}) {
    const { flash } = usePage().props as any;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<number | null>(null);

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
            month: 'short',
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

    const handleDeleteClick = (id: number) => {
        setExpenseToDelete(id);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (expenseToDelete) {
            router.delete(ExpenseController.destroy(expenseToDelete).url, {
                onSuccess: () => {
                    toast.success('Expense deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete expense');
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Expenses" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Expenses
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Manage your monthly and daily expenses
                        </p>
                    </div>
                    <Link href={ExpenseController.create().url}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Expense
                        </Button>
                    </Link>
                </div>

                {expenses.data.length === 0 ? (
                    <Card>
                        <CardContent className="py-12">
                            <div className="text-center">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No expenses recorded yet
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Create your first expense to start tracking
                                    your spending.
                                </p>
                                <Link href={ExpenseController.create().url}>
                                    <Button className="mt-4" variant="outline">
                                        Add First Expense
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {expenses.data.map((expense) => (
                                <Card
                                    key={expense.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <CardTitle className="text-lg">
                                                    {expense.name}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {formatDate(expense.expense_date)}
                                                </CardDescription>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getCategoryColor(expense.category)}`}
                                            >
                                                {formatCategory(expense.category)}
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-xs text-muted-foreground">
                                                Amount
                                            </p>
                                            <p className="text-2xl font-bold text-primary">
                                                {formatCurrency(expense.amount)}
                                            </p>
                                        </div>

                                        {expense.is_recurring && (
                                            <div className="border-t pt-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground">
                                                        Recurring:
                                                    </span>
                                                    <span className="text-xs font-medium capitalize">
                                                        {expense.recurring_frequency}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {expense.notes && (
                                            <div className="border-t pt-4">
                                                <p className="text-xs text-muted-foreground mb-1">
                                                    Notes
                                                </p>
                                                <p className="text-sm line-clamp-2">
                                                    {expense.notes}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex gap-2 border-t pt-4">
                                            <Link
                                                href={ExpenseController.show(expense.id).url}
                                                className="flex-1"
                                            >
                                                <Button
                                                    variant="default"
                                                    className="w-full"
                                                >
                                                    View Details
                                                </Button>
                                            </Link>
                                            <Link
                                                href={ExpenseController.edit(expense.id).url}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title="Edit Expense"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() =>
                                                    handleDeleteClick(expense.id)
                                                }
                                                title="Delete Expense"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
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
                    </>
                )}
            </div>

            <ConfirmDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDeleteConfirm}
                title="Delete Expense"
                description="Are you sure you want to delete this expense? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </AppLayout>
    );
}

