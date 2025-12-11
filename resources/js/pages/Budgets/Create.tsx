import BudgetController from '@/actions/App/Http/Controllers/BudgetController';
import { type BreadcrumbItem } from '@/types';
import { Form, Head, Link } from '@inertiajs/react';
import { Transition } from '@headlessui/react';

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
        title: 'Budgets',
        href: BudgetController.index().url,
    },
    {
        title: 'Create',
        href: BudgetController.create().url,
    },
];

const budgetCategories = [
    { value: 'electricity', label: 'Electricity' },
    { value: 'petrol', label: 'Petrol' },
    { value: 'grocery', label: 'Grocery' },
    { value: 'other', label: 'Other' },
];

export default function Create() {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Budget" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Create New Budget
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Set a monthly budget for a category
                    </p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <Form
                            action={BudgetController.store().url}
                            method={BudgetController.store().method}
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
                                                {budgetCategories.map((cat) => (
                                                    <option
                                                        key={cat.value}
                                                        value={cat.value}
                                                    >
                                                        {cat.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError
                                                message={errors.category}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="amount">
                                                Budget Amount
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
                                            <Label htmlFor="month">Month</Label>
                                            <select
                                                id="month"
                                                name="month"
                                                defaultValue={
                                                    defaults.month ||
                                                    currentMonth
                                                }
                                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                                required
                                            >
                                                {Array.from(
                                                    { length: 12 },
                                                    (_, i) => i + 1,
                                                ).map((month) => (
                                                    <option
                                                        key={month}
                                                        value={month}
                                                    >
                                                        {new Date(
                                                            2000,
                                                            month - 1,
                                                            1,
                                                        ).toLocaleDateString(
                                                            'en-US',
                                                            { month: 'long' },
                                                        )}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={errors.month} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="year">Year</Label>
                                            <Input
                                                id="year"
                                                name="year"
                                                type="number"
                                                min="2020"
                                                max="2100"
                                                defaultValue={
                                                    defaults.year || currentYear
                                                }
                                                required
                                            />
                                            <InputError message={errors.year} />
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
                                                placeholder="Additional notes about this budget..."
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
                                                : 'Create Budget'}
                                        </Button>

                                        <Link href={BudgetController.index().url}>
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
                                                Budget created successfully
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

