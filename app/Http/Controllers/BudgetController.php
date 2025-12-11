<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBudgetRequest;
use App\Http\Requests\UpdateBudgetRequest;
use App\Models\Budget;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BudgetController extends Controller
{
    /**
     * Display a listing of the budgets.
     */
    public function index(Request $request): Response
    {
        $month = $request->input('month', now()->month);
        $year = $request->input('year', now()->year);

        $budgets = $request->user()
            ->budgets()
            ->where('year', $year)
            ->where('month', $month)
            ->latest()
            ->get();

        // Get all categories that have budgets
        $categories = $budgets->pluck('category')->unique();

        // Calculate spent amounts for each category
        $spentAmounts = [];
        foreach ($categories as $category) {
            $spentAmounts[$category] = $request->user()
                ->expenses()
                ->where('category', $category)
                ->whereYear('expense_date', $year)
                ->whereMonth('expense_date', $month)
                ->sum('amount');
        }

        return Inertia::render('Budgets/Index', [
            'budgets' => $budgets,
            'spentAmounts' => $spentAmounts,
            'currentMonth' => (int) $month,
            'currentYear' => (int) $year,
        ]);
    }

    /**
     * Show the form for creating a new budget.
     */
    public function create(): Response
    {
        return Inertia::render('Budgets/Create');
    }

    /**
     * Store a newly created budget in storage.
     */
    public function store(StoreBudgetRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;
        $data['amount'] = (float) $data['amount'];
        $data['month'] = (int) $data['month'];
        $data['year'] = (int) $data['year'];

        Budget::create($data);

        return to_route('budgets.index');
    }

    /**
     * Show the form for editing the specified budget.
     */
    public function edit(Request $request, Budget $budget): Response
    {
        // Ensure the budget belongs to the authenticated user
        if ($budget->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Budgets/Edit', [
            'budget' => $budget,
        ]);
    }

    /**
     * Update the specified budget in storage.
     */
    public function update(UpdateBudgetRequest $request, Budget $budget): RedirectResponse
    {
        // Ensure the budget belongs to the authenticated user
        if ($budget->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validated();
        $data['amount'] = (float) $data['amount'];
        $data['month'] = (int) $data['month'];
        $data['year'] = (int) $data['year'];

        $budget->update($data);

        return to_route('budgets.index');
    }

    /**
     * Display the specified budget with payment history.
     */
    public function show(Request $request, Budget $budget): Response
    {
        // Ensure the budget belongs to the authenticated user
        if ($budget->user_id !== $request->user()->id) {
            abort(403);
        }

        // Get expenses (payment history) for this budget
        $expenses = $budget->expenses()
            ->latest('expense_date')
            ->paginate(15);

        return Inertia::render('Budgets/Show', [
            'budget' => $budget,
            'expenses' => $expenses,
        ]);
    }

    /**
     * Remove the specified budget from storage.
     */
    public function destroy(Request $request, Budget $budget): RedirectResponse
    {
        // Ensure the budget belongs to the authenticated user
        if ($budget->user_id !== $request->user()->id) {
            abort(403);
        }

        $budget->delete();

        return to_route('budgets.index');
    }
}
