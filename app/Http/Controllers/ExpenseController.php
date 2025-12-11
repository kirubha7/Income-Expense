<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExpenseRequest;
use App\Http\Requests\UpdateExpenseRequest;
use App\Models\Expense;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * Display a listing of the expenses.
     */
    public function index(Request $request): Response
    {
        $month = $request->input('month', now()->month);
        $year = $request->input('year', now()->year);

        $selectedMonthStart = \Carbon\Carbon::create($year, $month, 1)->startOfMonth();
        $selectedMonthEnd = \Carbon\Carbon::create($year, $month, 1)->endOfMonth();

        $expenses = $request->user()
            ->expenses()
            ->whereBetween('expense_date', [$selectedMonthStart, $selectedMonthEnd])
            ->latest('expense_date')
            ->paginate(15);

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'selectedMonth' => (int) $month,
            'selectedYear' => (int) $year,
        ]);
    }

    /**
     * Show the form for creating a new expense.
     */
    public function create(): Response
    {
        return Inertia::render('Expenses/Create');
    }

    /**
     * Store a newly created expense in storage.
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;
        $data['amount'] = (float) $data['amount'];
        $data['is_recurring'] = $request->has('is_recurring') ? (bool) $request->input('is_recurring') : false;

        Expense::create($data);

        return to_route('expenses.index');
    }

    /**
     * Display the specified expense.
     */
    public function show(Request $request, Expense $expense): Response
    {
        // Ensure the expense belongs to the authenticated user
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Expenses/Show', [
            'expense' => $expense,
        ]);
    }

    /**
     * Show the form for editing the specified expense.
     */
    public function edit(Request $request, Expense $expense): Response
    {
        // Ensure the expense belongs to the authenticated user
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Expenses/Edit', [
            'expense' => $expense,
        ]);
    }

    /**
     * Update the specified expense in storage.
     */
    public function update(UpdateExpenseRequest $request, Expense $expense): RedirectResponse
    {
        // Ensure the expense belongs to the authenticated user
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validated();
        $data['amount'] = (float) $data['amount'];
        $data['is_recurring'] = $request->has('is_recurring') ? (bool) $request->input('is_recurring') : false;

        $expense->update($data);

        return to_route('expenses.index');
    }

    /**
     * Remove the specified expense from storage.
     */
    public function destroy(Request $request, Expense $expense): RedirectResponse
    {
        // Ensure the expense belongs to the authenticated user
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        $expense->delete();

        return to_route('expenses.index');
    }
}
