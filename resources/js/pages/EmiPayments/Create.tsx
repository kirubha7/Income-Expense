import EmiController from '@/actions/App/Http/Controllers/EmiController';
import { create as createPayment, store as storePayment } from '@/actions/App/Http/Controllers/EmiPaymentController';
import { type BreadcrumbItem } from '@/types';
import { Form, Head, Link } from '@inertiajs/react';
import { Transition } from '@headlessui/react';
import { useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'EMIs',
        href: EmiController.index().url,
    },
    {
        title: 'Add Payment',
        href: '#',
    },
];

interface Emi {
    id: number;
    name: string;
    emi_amount: string;
}

export default function Create({ emi }: { emi: Emi }) {
    const [emiAmount, setEmiAmount] = useState<string>(emi.emi_amount);
    const [extraAmount, setExtraAmount] = useState<string>('');
    const [fineAmount, setFineAmount] = useState<string>('');
    const [totalAmount, setTotalAmount] = useState<string>(emi.emi_amount);

    const formatCurrency = (amount: string | number): string => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(Number(amount));
    };

    const handleEmiAmountChange = (value: string) => {
        setEmiAmount(value);
        const total =
            (Number(value) || 0) +
            (Number(extraAmount) || 0) +
            (Number(fineAmount) || 0);
        setTotalAmount(total.toString());
    };

    const handleExtraAmountChange = (value: string) => {
        setExtraAmount(value);
        const total =
            (Number(emiAmount) || 0) +
            (Number(value) || 0) +
            (Number(fineAmount) || 0);
        setTotalAmount(total.toString());
    };

    const handleFineAmountChange = (value: string) => {
        setFineAmount(value);
        const total =
            (Number(emiAmount) || 0) +
            (Number(extraAmount) || 0) +
            (Number(value) || 0);
        setTotalAmount(total.toString());
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add Payment" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Add Payment
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Record a payment for {emi.name}
                    </p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <Form
                            action={storePayment({ emi: emi.id }).url}
                            method={storePayment({ emi: emi.id }).method}
                            className="space-y-6"
                            options={{
                                preserveScroll: true,
                            }}
                            defaults={{
                                emi_id: emi.id,
                                emi_amount: emi.emi_amount,
                                extra_amount: '',
                                total_amount: emi.emi_amount,
                                payment_method: 'manual',
                                payment_date: new Date().toISOString().split('T')[0],
                            }}
                        >
                            {({
                                processing,
                                recentlySuccessful,
                                errors,
                                defaults,
                            }) => (
                                <>
                                    <input
                                        type="hidden"
                                        name="emi_id"
                                        value={emi.id}
                                    />

                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="payment_date">
                                                Payment Date
                                            </Label>
                                            <Input
                                                id="payment_date"
                                                name="payment_date"
                                                type="date"
                                                defaultValue={
                                                    defaults.payment_date ||
                                                    new Date()
                                                        .toISOString()
                                                        .split('T')[0]
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.payment_date}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="payment_method">
                                                Payment Method
                                            </Label>
                                            <select
                                                id="payment_method"
                                                name="payment_method"
                                                defaultValue={
                                                    defaults.payment_method ||
                                                    'manual'
                                                }
                                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                required
                                            >
                                                <option value="manual">
                                                    Manual
                                                </option>
                                                <option value="autopay">
                                                    Autopay
                                                </option>
                                            </select>
                                            <InputError
                                                message={errors.payment_method}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="emi_amount">
                                                EMI Amount
                                            </Label>
                                            <Input
                                                id="emi_amount"
                                                name="emi_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={emiAmount}
                                                placeholder="0.00"
                                                required
                                                onChange={(e) =>
                                                    handleEmiAmountChange(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Regular EMI amount
                                            </p>
                                            <InputError
                                                message={errors.emi_amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="extra_amount">
                                                Extra Amount (Optional)
                                            </Label>
                                            <Input
                                                id="extra_amount"
                                                name="extra_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={extraAmount}
                                                placeholder="0.00"
                                                onChange={(e) =>
                                                    handleExtraAmountChange(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Additional payment amount
                                            </p>
                                            <InputError
                                                message={errors.extra_amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="fine_amount">
                                                Fine Amount (Optional)
                                            </Label>
                                            <Input
                                                id="fine_amount"
                                                name="fine_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={fineAmount}
                                                placeholder="0.00"
                                                onChange={(e) =>
                                                    handleFineAmountChange(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Fine/penalty for missed autopay
                                            </p>
                                            <InputError
                                                message={errors.fine_amount}
                                            />
                                        </div>

                                        <div className="grid gap-2 md:col-span-2">
                                            <Label htmlFor="total_amount">
                                                Total Amount
                                            </Label>
                                            <Input
                                                id="total_amount"
                                                name="total_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={totalAmount}
                                                readOnly
                                                className="bg-muted font-semibold"
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                EMI Amount + Extra Amount
                                            </p>
                                            <InputError
                                                message={errors.total_amount}
                                            />
                                        </div>

                                            <div className="grid gap-2 md:col-span-2">
                                                <Label htmlFor="notes">
                                                    Notes (Optional)
                                                </Label>
                                                <textarea
                                                    id="notes"
                                                    name="notes"
                                                    defaultValue={
                                                        defaults.notes || ''
                                                    }
                                                    className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                    placeholder="Additional notes about this payment..."
                                                    rows={4}
                                                />
                                                <InputError
                                                    message={errors.notes}
                                                />
                                            </div>

                                            <div className="grid gap-2 md:col-span-2">
                                                <Label htmlFor="notes">
                                                    Notes (Optional)
                                                </Label>
                                                <textarea
                                                    id="notes"
                                                    name="notes"
                                                    defaultValue={
                                                        defaults.notes || ''
                                                    }
                                                    className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                    placeholder="Additional notes about this payment..."
                                                    rows={4}
                                                />
                                                <InputError
                                                    message={errors.notes}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 pt-4 border-t">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                size="lg"
                                            >
                                                {processing
                                                    ? 'Saving...'
                                                    : 'Save Payment'}
                                            </Button>

                                            <Link
                                                href={EmiController.show(emi.id).url}
                                            >
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="lg"
                                                >
                                                    Cancel
                                                </Button>
                                            </Link>

                                            <Transition
                                                show={recentlySuccessful}
                                                enter="transition ease-in-out"
                                                enterFrom="opacity-0"
                                                leave="transition ease-in-out"
                                                leaveTo="opacity-0"
                                            >
                                                <p className="text-sm text-green-600 dark:text-green-400">
                                                    Payment saved successfully
                                                </p>
                                            </Transition>
                                        </div>
                                    </>
                                )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

