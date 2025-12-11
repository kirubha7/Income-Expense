import EmiController from '@/actions/App/Http/Controllers/EmiController';
import ExpenseController from '@/actions/App/Http/Controllers/ExpenseController';
import IncomeController from '@/actions/App/Http/Controllers/IncomeController';
import { Link } from '@inertiajs/react';
import { CreditCard, DollarSign, FileText, Receipt, TrendingUp } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardStats {
    total_emis: number;
    active_emis: number;
    total_monthly_emi: number;
    total_principal: number;
    current_month_expenses: number;
    recurring_expenses: number;
    total_expenses: number;
    total_monthly_outflow: number;
    current_month_income: number;
    total_income: number;
}

export default function Dashboard({
    stats,
    selectedMonth,
    selectedYear,
}: {
    stats: DashboardStats;
    selectedMonth?: number;
    selectedYear?: number;
}) {
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Dashboard
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Overview of your finances
                            {selectedMonth && selectedYear && (
                                <span className="ml-2 text-xs">
                                    ({new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })})
                                </span>
                            )}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={ExpenseController.create().url}>
                            <Button size="lg" variant="outline">
                                Add Expense
                            </Button>
                        </Link>
                        <Link href={EmiController.create().url}>
                            <Button size="lg">Add New EMI</Button>
                        </Link>
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-semibold mb-4">EMI Statistics</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-6">
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                            <CardTitle className="text-xs font-medium">
                                Total EMIs
                            </CardTitle>
                            <FileText className="h-3 w-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="px-4 pb-2 pt-0.5">
                            <div className="text-lg font-bold">
                                {stats.total_emis}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                All time EMIs
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                            <CardTitle className="text-xs font-medium">
                                Active EMIs
                            </CardTitle>
                            <TrendingUp className="h-3 w-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="px-4 pb-2 pt-0.5">
                            <div className="text-lg font-bold">
                                {stats.active_emis}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Currently active
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                            <CardTitle className="text-xs font-medium">
                                Monthly EMI
                            </CardTitle>
                            <CreditCard className="h-3 w-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="px-4 pb-2 pt-0.5">
                            <div className="text-lg font-bold">
                                {formatCurrency(stats.total_monthly_emi)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Total per month
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                            <CardTitle className="text-xs font-medium">
                                Total Principal
                            </CardTitle>
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="px-4 pb-2 pt-0.5">
                            <div className="text-lg font-bold">
                                {formatCurrency(stats.total_principal)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Active loans
                            </p>
                        </CardContent>
                    </Card>
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-semibold mb-4">Financial Overview</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-6">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    This Month Expenses
                                </CardTitle>
                                <Receipt className="h-3 w-3 text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold">
                                    {formatCurrency(stats.current_month_expenses)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    Current month spending
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    Monthly Recurring
                                </CardTitle>
                                <TrendingUp className="h-3 w-3 text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold">
                                    {formatCurrency(stats.recurring_expenses)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    Recurring monthly expenses
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    Total Expenses
                                </CardTitle>
                                <DollarSign className="h-3 w-3 text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold">
                                    {formatCurrency(stats.total_expenses)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    All time expenses
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="h-full border-2 border-primary">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    Monthly Outflow
                                </CardTitle>
                                <TrendingUp className="h-3 w-3 text-primary" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold text-primary">
                                    {formatCurrency(stats.total_monthly_outflow)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    EMI + Expenses this month
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-semibold mb-4">Income Statistics</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-6">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    This Month Income
                                </CardTitle>
                                <DollarSign className="h-3 w-3 text-green-600" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold text-green-600">
                                    {formatCurrency(stats.current_month_income)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    Current month earnings
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0.5 px-4 pt-2">
                                <CardTitle className="text-xs font-medium">
                                    Total Income
                                </CardTitle>
                                <DollarSign className="h-3 w-3 text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="px-4 pb-2 pt-0.5">
                                <div className="text-lg font-bold">
                                    {formatCurrency(stats.total_income)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                    All time income
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {stats.total_emis === 0 && stats.total_expenses === 0 ? (
                    <Card>
                        <CardContent className="py-16 text-center">
                            <div className="mx-auto max-w-sm space-y-4">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No data yet
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Get started by adding your first EMI or expense
                                    to track your finances.
                                </p>
                                <div className="flex gap-2 justify-center mt-4">
                                    <Link href={EmiController.create().url}>
                                        <Button size="lg" variant="outline">
                                            Add EMI
                                        </Button>
                                    </Link>
                                    <Link href={ExpenseController.create().url}>
                                        <Button size="lg">
                                            Add Expense
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                            <CardDescription>
                                Manage your EMIs efficiently
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-4">
                                <Link href={EmiController.index().url}>
                                    <Button variant="outline">View All EMIs</Button>
                                </Link>
                                <Link href={EmiController.create().url}>
                                    <Button variant="outline">Add New EMI</Button>
                                </Link>
                                <Link href={ExpenseController.index().url}>
                                    <Button variant="outline">View All Expenses</Button>
                                </Link>
                                <Link href={ExpenseController.create().url}>
                                    <Button>Add New Expense</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
