import EmiController from '@/actions/App/Http/Controllers/EmiController';
import { type BreadcrumbItem } from '@/types';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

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
        title: 'Create',
        href: EmiController.create().url,
    },
];

export default function Create() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create EMI" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Create New EMI
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Add a new Equated Monthly Installment
                    </p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <Form
                            action={EmiController.store().url}
                            method={EmiController.store().method}
                            className="space-y-6"
                            options={{
                                preserveScroll: true,
                            }}
                        >
                            {({
                                processing,
                                recentlySuccessful,
                                errors,
                                defaults,
                            }) => (
                                <>
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">
                                                EMI Name
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                placeholder="e.g., Home Loan, Car Loan"
                                                required
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="lender_name">
                                                Lender Name
                                            </Label>
                                            <Input
                                                id="lender_name"
                                                name="lender_name"
                                                defaultValue={
                                                    defaults.lender_name || ''
                                                }
                                                placeholder="e.g., HDFC Bank, SBI"
                                                required
                                            />
                                            <InputError
                                                message={errors.lender_name}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="principal_amount">
                                                Principal Amount
                                            </Label>
                                            <Input
                                                id="principal_amount"
                                                name="principal_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                defaultValue={
                                                    defaults.principal_amount ||
                                                    ''
                                                }
                                                placeholder="0.00"
                                                required
                                            />
                                            <InputError
                                                message={errors.principal_amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="interest_rate">
                                                Annual Interest Rate (%)
                                            </Label>
                                            <Input
                                                id="interest_rate"
                                                name="interest_rate"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                defaultValue={
                                                    defaults.interest_rate || ''
                                                }
                                                placeholder="0.00"
                                                required
                                            />
                                            <InputError
                                                message={errors.interest_rate}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="tenure_months">
                                                Tenure (Months)
                                            </Label>
                                            <Input
                                                id="tenure_months"
                                                name="tenure_months"
                                                type="number"
                                                min="1"
                                                defaultValue={
                                                    defaults.tenure_months || ''
                                                }
                                                placeholder="12"
                                                required
                                            />
                                            <InputError
                                                message={errors.tenure_months}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="emi_amount">
                                                EMI Amount (Optional)
                                            </Label>
                                            <Input
                                                id="emi_amount"
                                                name="emi_amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                defaultValue={
                                                    defaults.emi_amount || ''
                                                }
                                                placeholder="Auto-calculated if empty"
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Leave empty to auto-calculate based on
                                                principal, interest rate, and tenure.
                                                Note: Calculated amount may differ from
                                                actual EMI due to processing fees or
                                                other charges.
                                            </p>
                                            <InputError
                                                message={errors.emi_amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="start_date">
                                                Start Date
                                            </Label>
                                            <Input
                                                id="start_date"
                                                name="start_date"
                                                type="date"
                                                defaultValue={
                                                    defaults.start_date || ''
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.start_date}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="status">Status</Label>
                                            <select
                                                id="status"
                                                name="status"
                                                defaultValue={
                                                    defaults.status || 'active'
                                                }
                                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                required
                                            >
                                                <option value="active">
                                                    Active
                                                </option>
                                                <option value="completed">
                                                    Completed
                                                </option>
                                                <option value="closed">
                                                    Closed
                                                </option>
                                            </select>
                                            <InputError message={errors.status} />
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="notes">
                                            Notes (Optional)
                                        </Label>
                                        <textarea
                                            id="notes"
                                            name="notes"
                                            defaultValue={defaults.notes || ''}
                                            className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                            placeholder="Additional notes..."
                                            rows={4}
                                        />
                                        <InputError message={errors.notes} />
                                    </div>

                                    <div className="flex items-center gap-4 pt-4 border-t">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            size="lg"
                                        >
                                            {processing
                                                ? 'Creating...'
                                                : 'Create EMI'}
                                        </Button>

                                        <Link href={EmiController.index().url}>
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
                                                EMI created successfully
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

