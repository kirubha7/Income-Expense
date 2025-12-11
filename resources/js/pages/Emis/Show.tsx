import EmiController from '@/actions/App/Http/Controllers/EmiController';
import { create as createPayment, edit as editPayment, destroy as destroyPayment } from '@/actions/App/Http/Controllers/EmiPaymentController';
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
        title: 'EMIs',
        href: EmiController.index().url,
    },
    {
        title: 'View',
        href: '#',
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
}

interface EmiPayment {
    id: number;
    payment_date: string;
    emi_amount: string;
    extra_amount: string;
    fine_amount: string;
    total_amount: string;
    payment_method: string;
    notes?: string;
}

interface PaginatedPayments {
    data: EmiPayment[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    last_page: number;
}

export default function Show({
    emi,
    payments,
}: {
    emi: Emi;
    payments: PaginatedPayments;
}) {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`EMI: ${emi.name}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{emi.name}</h1>
                        <p className="text-muted-foreground">
                            EMI Details
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={createPayment({ emi: emi.id }).url}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Payment
                            </Button>
                        </Link>
                        <Link href={EmiController.edit(emi.id).url}>
                            <Button variant="outline">Edit EMI</Button>
                        </Link>
                        <Link href={EmiController.index().url}>
                            <Button variant="outline">Back to List</Button>
                        </Link>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle>{emi.name}</CardTitle>
                                <CardDescription>
                                    {emi.lender_name}
                                </CardDescription>
                            </div>
                            <span
                                className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusBadgeColor(emi.status)}`}
                            >
                                {emi.status}
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Principal Amount
                                </p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(emi.principal_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Monthly EMI
                                </p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(emi.emi_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Interest Rate
                                </p>
                                <p className="text-xl font-semibold">
                                    {emi.interest_rate}% per annum
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Tenure
                                </p>
                                <p className="text-xl font-semibold">
                                    {emi.tenure_months} months
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Start Date
                                </p>
                                <p className="text-lg font-semibold">
                                    {formatDate(emi.start_date)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    End Date
                                </p>
                                <p className="text-lg font-semibold">
                                    {formatDate(emi.end_date)}
                                </p>
                            </div>
                        </div>

                        {emi.notes && (
                            <div className="border-t pt-6">
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Notes
                                </p>
                                <p className="text-sm">{emi.notes}</p>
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
                                    Track your EMI and extra payments
                                </CardDescription>
                            </div>
                            <Link href={createPayment({ emi: emi.id }).url}>
                                <Button size="sm">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Payment
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {payments.data.length === 0 ? (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    No payments recorded yet.
                                </p>
                                <Link href={createPayment({ emi: emi.id }).url}>
                                    <Button className="mt-4" variant="outline">
                                        Add First Payment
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
                                                    EMI Amount
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Extra Amount
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Fine Amount
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Total
                                                </th>
                                                <th className="px-4 py-3 text-left text-sm font-medium">
                                                    Method
                                                </th>
                                                <th className="px-4 py-3 text-right text-sm font-medium">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {payments.data.map((payment) => (
                                                <tr
                                                    key={payment.id}
                                                    className="border-b"
                                                >
                                                    <td className="px-4 py-3 text-sm">
                                                        {formatDate(
                                                            payment.payment_date,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm font-medium">
                                                        {formatCurrency(
                                                            payment.emi_amount,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-green-600 dark:text-green-400">
                                                        {Number(
                                                            payment.extra_amount,
                                                        ) > 0
                                                            ? formatCurrency(
                                                                  payment.extra_amount,
                                                              )
                                                            : '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-orange-600 dark:text-orange-400">
                                                        {Number(
                                                            payment.fine_amount || 0,
                                                        ) > 0
                                                            ? formatCurrency(
                                                                  payment.fine_amount,
                                                              )
                                                            : '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm font-semibold">
                                                        {formatCurrency(
                                                            payment.total_amount,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <span
                                                            className={`rounded-full px-2 py-1 text-xs font-medium ${
                                                                payment.payment_method ===
                                                                'autopay'
                                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                            }`}
                                                        >
                                                            {payment.payment_method.charAt(0).toUpperCase() +
                                                                payment.payment_method.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Link
                                                                href={editPayment(payment.id).url}
                                                            >
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0"
                                                                    title="Edit Payment"
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                                                onClick={() => {
                                                                    setPaymentToDelete(payment.id);
                                                                    setDeleteDialogOpen(true);
                                                                }}
                                                                title="Delete Payment"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {payments.last_page > 1 && (
                                    <div className="flex items-center justify-center gap-2 pt-4">
                                        {payments.links.map((link, index) => (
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

            <ConfirmDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={() => {
                    if (paymentToDelete) {
                        router.delete(destroyPayment(paymentToDelete).url, {
                            onSuccess: () => {
                                toast.success('Payment deleted successfully');
                            },
                            onError: () => {
                                toast.error('Failed to delete payment');
                            },
                        });
                    }
                }}
                title="Delete Payment"
                description="Are you sure you want to delete this payment? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </AppLayout>
    );
}

