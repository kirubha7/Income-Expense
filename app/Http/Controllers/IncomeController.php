<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIncomeRequest;
use App\Http\Requests\UpdateIncomeRequest;
use App\Models\Income;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IncomeController extends Controller
{
    /**
     * Display a listing of the incomes.
     */
    public function index(Request $request): Response
    {
        $month = $request->input('month', now()->month);
        $year = $request->input('year', now()->year);

        $selectedMonthStart = \Carbon\Carbon::create($year, $month, 1)->startOfMonth();
        $selectedMonthEnd = \Carbon\Carbon::create($year, $month, 1)->endOfMonth();

        $incomes = $request->user()
            ->incomes()
            ->whereBetween('income_date', [$selectedMonthStart, $selectedMonthEnd])
            ->latest('income_date')
            ->paginate(15);

        return Inertia::render('Incomes/Index', [
            'incomes' => $incomes,
            'selectedMonth' => (int) $month,
            'selectedYear' => (int) $year,
        ]);
    }

    /**
     * Show the form for creating a new income.
     */
    public function create(): Response
    {
        return Inertia::render('Incomes/Create');
    }

    /**
     * Store a newly created income in storage.
     */
    public function store(StoreIncomeRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;
        $data['amount'] = (float) $data['amount'];
        $data['is_recurring'] = $request->has('is_recurring') ? (bool) $request->input('is_recurring') : false;

        Income::create($data);

        return to_route('incomes.index');
    }

    /**
     * Display the specified income.
     */
    public function show(Request $request, Income $income): Response
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Incomes/Show', [
            'income' => $income,
        ]);
    }

    /**
     * Show the form for editing the specified income.
     */
    public function edit(Request $request, Income $income): Response
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Incomes/Edit', [
            'income' => $income,
        ]);
    }

    /**
     * Update the specified income in storage.
     */
    public function update(UpdateIncomeRequest $request, Income $income): RedirectResponse
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validated();
        $data['amount'] = (float) $data['amount'];
        $data['is_recurring'] = $request->has('is_recurring') ? (bool) $request->input('is_recurring') : false;

        $income->update($data);

        return to_route('incomes.index');
    }

    /**
     * Remove the specified income from storage.
     */
    public function destroy(Request $request, Income $income): RedirectResponse
    {
        // Ensure the income belongs to the authenticated user
        if ($income->user_id !== $request->user()->id) {
            abort(403);
        }

        $income->delete();

        return to_route('incomes.index');
    }
}
