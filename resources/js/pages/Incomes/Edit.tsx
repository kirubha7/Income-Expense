import IncomeController from '@/actions/App/Http/Controllers/IncomeController';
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
        title: 'Incomes',
        href: IncomeController.index().url,
    },
    {
        title: 'Edit',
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

export default function Edit({ income }: { income: Income }) {
    const [isRecurring, setIsRecurring] = useState<boolean>(
        income.is_recurring || false,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Income" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Edit Income
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Update income information
                    </p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <Form
                            action={IncomeController.update(income.id).url}
                            method={IncomeController.update(income.id).method}
                            className="space-y-6"
                            options={{
                                preserveScroll: true,
                            }}
                            defaults={{
                                source: income.source || '',
                                amount: income.amount || '',
                                income_date: income.income_date
                                    ? income.income_date.split('T')[0]
                                    : new Date()
                                          .toISOString()
                                          .split('T')[0],
                                is_recurring: income.is_recurring || false,
                                recurring_frequency:
                                    income.recurring_frequency || 'monthly',
                                notes: income.notes || '',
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
                                            <Label htmlFor="source">
                                                Income Source
                                            </Label>
                                            <Input
                                                id="source"
                                                name="source"
                                                defaultValue={defaults.source}
                                                placeholder="e.g., Salary, Freelance, Business"
                                                required
                                            />
                                            <InputError
                                                message={errors.source}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="amount">
                                                Amount
                                            </Label>
                                            <Input
                                                id="amount"
                                                name="amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                defaultValue={defaults.amount}
                                                placeholder="0.00"
                                                required
                                            />
                                            <InputError
                                                message={errors.amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="income_date">
                                                Income Date
                                            </Label>
                                            <Input
                                                id="income_date"
                                                name="income_date"
                                                type="date"
                                                defaultValue={defaults.income_date}
                                                required
                                            />
                                            <InputError
                                                message={errors.income_date}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="is_recurring"
                                                    name="is_recurring"
                                                    value="1"
                                                    defaultChecked={
                                                        defaults.is_recurring ||
                                                        false
                                                    }
                                                    checked={isRecurring}
                                                    onChange={(e) =>
                                                        setIsRecurring(
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-gray-300"
                                                />
                                                <Label
                                                    htmlFor="is_recurring"
                                                    className="cursor-pointer"
                                                >
                                                    Recurring Income
                                                </Label>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Check if this income repeats
                                                monthly/weekly/daily
                                            </p>
                                            <InputError
                                                message={errors.is_recurring}
                                            />
                                        </div>

                                        {isRecurring && (
                                            <div className="grid gap-2">
                                                <Label htmlFor="recurring_frequency">
                                                    Recurring Frequency
                                                </Label>
                                                <select
                                                    id="recurring_frequency"
                                                    name="recurring_frequency"
                                                    defaultValue={
                                                        defaults.recurring_frequency ||
                                                        'monthly'
                                                    }
                                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <option value="monthly">
                                                        Monthly
                                                    </option>
                                                    <option value="weekly">
                                                        Weekly
                                                    </option>
                                                    <option value="daily">
                                                        Daily
                                                    </option>
                                                </select>
                                                <InputError
                                                    message={
                                                        errors.recurring_frequency
                                                    }
                                                />
                                            </div>
                                        )}

                                        <div className="grid gap-2 md:col-span-2">
                                            <Label htmlFor="notes">
                                                Notes (Optional)
                                            </Label>
                                            <textarea
                                                id="notes"
                                                name="notes"
                                                defaultValue={defaults.notes}
                                                className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="Additional notes about this income..."
                                                rows={4}
                                            />
                                            <InputError message={errors.notes} />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 pt-4 border-t">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            size="lg"
                                        >
                                            {processing
                                                ? 'Updating...'
                                                : 'Update Income'}
                                        </Button>

                                        <Link href={IncomeController.index().url}>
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
                                                Income updated successfully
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

