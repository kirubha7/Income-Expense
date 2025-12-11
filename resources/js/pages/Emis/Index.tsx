import EmiController from '@/actions/App/Http/Controllers/EmiController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import ConfirmDialog from '@/components/confirm-dialog';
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
        title: 'EMIs',
        href: EmiController.index().url,
    },
];

interface Emi {
    id: number;
    name: string;
    lender_name: string;
    principal_amount: string;
    interest_rate: string;
    tenure_months: number;
    emi_amount: string;
    start_date: string;
    end_date: string;
    status: string;
    notes?: string;
    paid_tenure?: number;
    pending_tenure?: number;
}

interface PaginatedEmis {
    data: Emi[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    last_page: number;
}

export default function Index({
    emis,
}: {
    emis: PaginatedEmis;
}) {
    const { flash } = usePage().props as any;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [emiToDelete, setEmiToDelete] = useState<number | null>(null);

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

    const getStatusBadgeColor = (status: string): string => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'completed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            case 'closed':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
    };

    const handleDeleteClick = (id: number) => {
        setEmiToDelete(id);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (emiToDelete) {
            router.delete(EmiController.destroy(emiToDelete).url, {
                onSuccess: () => {
                    toast.success('EMI deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete EMI');
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="EMIs" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            EMI Management
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Manage your Equated Monthly Installments
                        </p>
                    </div>
                    <Link href={EmiController.create().url}>
                        <Button size="lg">Add New EMI</Button>
                    </Link>
                </div>

                {emis.data.length === 0 ? (
                    <Card>
                        <CardContent className="py-16 text-center">
                            <div className="mx-auto max-w-sm space-y-4">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No EMIs found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Create your first EMI to get started tracking
                                    your monthly installments.
                                </p>
                                <Link href={EmiController.create().url}>
                                    <Button size="lg" className="mt-4">
                                        Add New EMI
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {emis.data.map((emi) => (
                                <Card key={emi.id} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <CardTitle className="text-lg truncate">
                                                    {emi.name}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {emi.lender_name}
                                                </CardDescription>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusBadgeColor(emi.status)}`}
                                            >
                                                {emi.status}
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">
                                                    Principal
                                                </p>
                                                <p className="text-base font-semibold">
                                                    {formatCurrency(
                                                        emi.principal_amount,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">
                                                    EMI Amount
                                                </p>
                                                <p className="text-base font-semibold text-primary">
                                                    {formatCurrency(emi.emi_amount)}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">
                                                    Interest Rate
                                                </p>
                                                <p className="text-base font-semibold">
                                                    {emi.interest_rate}% p.a.
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">
                                                    Tenure
                                                </p>
                                                <p className="text-base font-semibold">
                                                    {emi.tenure_months} months
                                                </p>
                                            </div>
                                        </div>

                                        <div className="border-t pt-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground">
                                                        Start Date
                                                    </p>
                                                    <p className="text-sm font-medium">
                                                        {formatDate(emi.start_date)}
                                                    </p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground">
                                                        End Date
                                                    </p>
                                                    <p className="text-sm font-medium">
                                                        {formatDate(emi.end_date)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t pt-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground">
                                                        Paid Tenure
                                                    </p>
                                                    <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                                                        {emi.paid_tenure ?? 0} months
                                                    </p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground">
                                                        Pending Tenure
                                                    </p>
                                                    <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                                                        {emi.pending_tenure ?? emi.tenure_months} months
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {emi.notes && (
                                            <div className="border-t pt-4">
                                                <p className="text-xs text-muted-foreground mb-1">
                                                    Notes
                                                </p>
                                                <p className="text-sm text-foreground line-clamp-2">
                                                    {emi.notes}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex gap-2 border-t pt-4">
                                            <Link
                                                href={EmiController.show(emi.id).url}
                                                className="flex-1"
                                            >
                                                <Button
                                                    variant="default"
                                                    className="w-full"
                                                >
                                                    View & Add Payment
                                                </Button>
                                            </Link>
                                            <Link
                                                href={EmiController.edit(emi.id).url}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title="Edit EMI"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                    </svg>
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() =>
                                                    handleDeleteClick(emi.id)
                                                }
                                                title="Delete EMI"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M3 6h18" />
                                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                                </svg>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {emis.last_page > 1 && (
                            <div className="flex items-center justify-center gap-2 pt-4">
                                {emis.links.map((link, index) => (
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
                title="Delete EMI"
                description="Are you sure you want to delete this EMI? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </AppLayout>
    );
}

