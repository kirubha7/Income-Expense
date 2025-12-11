<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        $user = $request->user();
        
        // Get month/year from query params, default to current month
        $month = $request->input('month', now()->month);
        $year = $request->input('year', now()->year);
        
        $totalEmis = $user->emis()->count();
        $activeEmis = $user->emis()->where('status', 'active')->count();
        $totalMonthlyEmi = $user->emis()
            ->where('status', 'active')
            ->sum('emi_amount');
        $totalPrincipal = $user->emis()
            ->where('status', 'active')
            ->sum('principal_amount');
        
        // Expense statistics - filtered by selected month/year
        $selectedMonthStart = \Carbon\Carbon::create($year, $month, 1)->startOfMonth();
        $selectedMonthEnd = \Carbon\Carbon::create($year, $month, 1)->endOfMonth();
        
        $currentMonthExpenses = $user->expenses()
            ->whereBetween('expense_date', [$selectedMonthStart, $selectedMonthEnd])
            ->sum('amount');
        
        $recurringExpenses = $user->expenses()
            ->where('is_recurring', true)
            ->where('recurring_frequency', 'monthly')
            ->sum('amount');
        
        $totalExpenses = $user->expenses()->sum('amount');
        
        // Total monthly outflow (EMI + Expenses)
        $totalMonthlyOutflow = $totalMonthlyEmi + $currentMonthExpenses;
        
        // Income statistics - filtered by selected month/year
        $currentMonthIncome = $user->incomes()
            ->whereBetween('income_date', [$selectedMonthStart, $selectedMonthEnd])
            ->sum('amount');
        
        $totalIncome = $user->incomes()->sum('amount');
        
        return Inertia::render('dashboard', [
            'stats' => [
                'total_emis' => $totalEmis,
                'active_emis' => $activeEmis,
                'total_monthly_emi' => round($totalMonthlyEmi, 2),
                'total_principal' => round($totalPrincipal, 2),
                'current_month_expenses' => round($currentMonthExpenses, 2),
                'recurring_expenses' => round($recurringExpenses, 2),
                'total_expenses' => round($totalExpenses, 2),
                'total_monthly_outflow' => round($totalMonthlyOutflow, 2),
                'current_month_income' => round($currentMonthIncome, 2),
                'total_income' => round($totalIncome, 2),
            ],
            'selectedMonth' => (int) $month,
            'selectedYear' => (int) $year,
        ]);
    })->name('dashboard');

    Route::resource('emis', \App\Http\Controllers\EmiController::class);
    
    Route::resource('emis.payments', \App\Http\Controllers\EmiPaymentController::class)
        ->except(['index'])
        ->shallow();
    
    Route::resource('expenses', \App\Http\Controllers\ExpenseController::class);
    
    Route::resource('budgets', \App\Http\Controllers\BudgetController::class);
    
    Route::resource('incomes', \App\Http\Controllers\IncomeController::class);
});

require __DIR__.'/settings.php';
