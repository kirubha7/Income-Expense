import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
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
        title: 'Expenses',
        href: ExpenseController.index().url,
    },
    {
        title: 'Create',
        href: ExpenseController.create().url,
    },
];

const expenseCategories = [
    { value: 'rent', label: 'Rent' },
    { value: 'cable_tv', label: 'Cable TV' },
    { value: 'wifi', label: 'WiFi' },
    { value: 'petrol', label: 'Petrol' },
    { value: 'electricity', label: 'Electricity' },
    { value: 'cursor', label: 'Cursor' },
    { value: 'daily', label: 'Daily' },
    { value: 'other', label: 'Other' },
];

export default function Create() {
    const [isRecurring, setIsRecurring] = useState<boolean>(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Expense" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Create New Expense
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Add a new expense entry
                    </p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <Form
                            action={ExpenseController.store().url}
                            method={ExpenseController.store().method}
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
                                                Expense Name
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                placeholder="e.g., House Rent, Internet Bill"
                                                required
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="category">
                                                Category
                                            </Label>
                                            <select
                                                id="category"
                                                name="category"
                                                defaultValue={
                                                    defaults.category || ''
                                                }
                                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                required
                                            >
                                                <option value="">
                                                    Select Category
                                                </option>
                                                {expenseCategories.map(
                                                    (cat) => (
                                                        <option
                                                            key={cat.value}
                                                            value={cat.value}
                                                        >
                                                            {cat.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <InputError
                                                message={errors.category}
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
                                                defaultValue={
                                                    defaults.amount || ''
                                                }
                                                placeholder="0.00"
                                                required
                                            />
                                            <InputError
                                                message={errors.amount}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="expense_date">
                                                Expense Date
                                            </Label>
                                            <Input
                                                id="expense_date"
                                                name="expense_date"
                                                type="date"
                                                defaultValue={
                                                    defaults.expense_date ||
                                                    new Date()
                                                        .toISOString()
                                                        .split('T')[0]
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.expense_date}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="is_recurring"
                                                    name="is_recurring"
                                                    value="1"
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
                                                    Recurring Expense
                                                </Label>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Check if this expense repeats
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
                                                defaultValue={
                                                    defaults.notes || ''
                                                }
                                                className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="Additional notes about this expense..."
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
                                                ? 'Creating...'
                                                : 'Create Expense'}
                                        </Button>

                                        <Link href={ExpenseController.index().url}>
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
                                                Expense created successfully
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

