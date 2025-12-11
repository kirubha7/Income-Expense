import IncomeController from '@/actions/App/Http/Controllers/IncomeController';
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
        title: 'Incomes',
        href: IncomeController.index().url,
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

interface PaginatedIncomes {
    data: Income[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    last_page: number;
}

export default function Index({
    incomes,
}: {
    incomes: PaginatedIncomes;
}) {
    const { flash } = usePage().props as any;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [incomeToDelete, setIncomeToDelete] = useState<number | null>(null);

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

    const handleDeleteClick = (id: number) => {
        setIncomeToDelete(id);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (incomeToDelete) {
            router.delete(IncomeController.destroy(incomeToDelete).url, {
                onSuccess: () => {
                    toast.success('Income deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete income');
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Incomes" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Incomes
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Track your income sources
                        </p>
                    </div>
                    <Link href={IncomeController.create().url}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Income
                        </Button>
                    </Link>
                </div>

                {incomes.data.length === 0 ? (
                    <Card>
                        <CardContent className="py-12">
                            <div className="text-center">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No income recorded yet
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Create your first income entry to start
                                    tracking your earnings.
                                </p>
                                <Link href={IncomeController.create().url}>
                                    <Button className="mt-4" variant="outline">
                                        Add First Income
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {incomes.data.map((income) => (
                                <Card
                                    key={income.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <CardTitle className="text-lg">
                                                    {income.source}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {formatDate(income.income_date)}
                                                </CardDescription>
                                            </div>
                                            {income.is_recurring && (
                                                <span className="shrink-0 rounded-full px-3 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                    Recurring
                                                </span>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-xs text-muted-foreground">
                                                Amount
                                            </p>
                                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                {formatCurrency(income.amount)}
                                            </p>
                                        </div>

                                        {income.is_recurring && (
                                            <div className="border-t pt-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground">
                                                        Frequency:
                                                    </span>
                                                    <span className="text-xs font-medium capitalize">
                                                        {income.recurring_frequency}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {income.notes && (
                                            <div className="border-t pt-4">
                                                <p className="text-xs text-muted-foreground mb-1">
                                                    Notes
                                                </p>
                                                <p className="text-sm line-clamp-2">
                                                    {income.notes}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex gap-2 border-t pt-4">
                                            <Link
                                                href={IncomeController.show(income.id).url}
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
                                                href={IncomeController.edit(income.id).url}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title="Edit Income"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() =>
                                                    handleDeleteClick(income.id)
                                                }
                                                title="Delete Income"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {incomes.last_page > 1 && (
                            <div className="flex items-center justify-center gap-2 pt-4">
                                {incomes.links.map((link, index) => (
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
                title="Delete Income"
                description="Are you sure you want to delete this income? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </AppLayout>
    );
}

