<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmiRequest;
use App\Http\Requests\UpdateEmiRequest;
use App\Models\{Emi,EmiPayment};
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmiController extends Controller
{
    /**
     * Display a listing of the EMIs.
     */
    public function index(Request $request): Response
    {
        $emis = $request->user()
            ->emis()
            ->latest()
            ->paginate(15);

        return Inertia::render('Emis/Index', [
            'emis' => $emis,
        ]);
    }

    /**
     * Show the form for creating a new EMI.
     */
    public function create(): Response
    {
        return Inertia::render('Emis/Create');
    }

    /**
     * Store a newly created EMI in storage.
     */
    public function store(StoreEmiRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        // Cast numeric values to proper types
        $data['principal_amount'] = (float) $data['principal_amount'];
        $data['interest_rate'] = (float) $data['interest_rate'];
        $data['tenure_months'] = (int) $data['tenure_months'];

        // Calculate EMI amount only if not provided manually
        if (empty($data['emi_amount'])) {
            $data['emi_amount'] = $this->calculateEmi(
                $data['principal_amount'],
                $data['interest_rate'],
                $data['tenure_months']
            );
        } else {
            $data['emi_amount'] = (float) $data['emi_amount'];
        }

        // Calculate end date
        $startDate = Carbon::parse($data['start_date']);
        $data['end_date'] = $startDate->copy()->addMonths($data['tenure_months'])->format('Y-m-d');

        $emi = Emi::create($data);

        // Auto-generate payment entries for past months
        $this->generatePastPayments($emi, $startDate);

        return to_route('emis.index');
    }

    /**
     * Display the specified EMI.
     */
    public function show(Request $request, Emi $emi): Response
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $payments = $emi->payments()
            ->latest('payment_date')
            ->paginate(10);

        return Inertia::render('Emis/Show', [
            'emi' => $emi,
            'payments' => $payments,
        ]);
    }

    /**
     * Show the form for editing the specified EMI.
     */
    public function edit(Request $request, Emi $emi): Response
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('Emis/Edit', [
            'emi' => $emi,
        ]);
    }

    /**
     * Update the specified EMI in storage.
     */
    public function update(UpdateEmiRequest $request, Emi $emi): RedirectResponse
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validated();

        // Cast numeric values to proper types
        $data['principal_amount'] = (float) $data['principal_amount'];
        $data['interest_rate'] = (float) $data['interest_rate'];
        $data['tenure_months'] = (int) $data['tenure_months'];

        // Use manual EMI amount if provided, otherwise calculate or keep existing
        if (isset($data['emi_amount']) && $data['emi_amount'] !== '' && $data['emi_amount'] !== null) {
            $data['emi_amount'] = (float) $data['emi_amount'];
        } elseif (
            $emi->principal_amount != $data['principal_amount'] ||
            $emi->interest_rate != $data['interest_rate'] ||
            $emi->tenure_months != $data['tenure_months']
        ) {
            // Recalculate EMI amount if principal, interest rate, or tenure changed
            $data['emi_amount'] = $this->calculateEmi(
                $data['principal_amount'],
                $data['interest_rate'],
                $data['tenure_months']
            );
        } else {
            // Keep existing EMI amount if nothing changed and no new value provided
            $data['emi_amount'] = $emi->emi_amount;
        }

        // Recalculate end date if start date or tenure changed
        if ($emi->start_date->format('Y-m-d') != $data['start_date'] || $emi->tenure_months != $data['tenure_months']) {
            $startDate = Carbon::parse($data['start_date']);
            $data['end_date'] = $startDate->copy()->addMonths($data['tenure_months'])->format('Y-m-d');
        }

        $emi->update($data);

        return to_route('emis.index');
    }

    /**
     * Remove the specified EMI from storage.
     */
    public function destroy(Request $request, Emi $emi): RedirectResponse
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $emi->delete();

        return to_route('emis.index');
    }

    /**
     * Generate payment entries for past months from start date to current month.
     */
    private function generatePastPayments(Emi $emi, Carbon $startDate): void
    {
        $today = Carbon::today();

        // Don't generate if start date is in the future
        if ($startDate->isFuture()) {
            return;
        }

        $paymentDay = $startDate->day;
        $currentDate = $startDate->copy();

        // Generate payments for each month from start date to current month
        while ($currentDate->lte($today)) {
            // Create payment date using the same day of month as start date
            $paymentDate = $currentDate->copy()->day($paymentDay);

            // If the payment day doesn't exist in the month (e.g., Feb 30), use the last day
            if ($paymentDate->month !== $currentDate->month) {
                $paymentDate = $currentDate->copy()->endOfMonth();
            }

            // Only create payment if the payment date has passed (not in the future)
            if ($paymentDate->lte($today)) {
                // Check if payment already exists for this date to prevent duplicates
                $existingPayment = EmiPayment::where('emi_id', $emi->id)
                    ->where('payment_date', $paymentDate->format('Y-m-d'))
                    ->exists();

                if (! $existingPayment) {
                    EmiPayment::create([
                        'emi_id' => $emi->id,
                        'user_id' => $emi->user_id,
                        'payment_date' => $paymentDate->format('Y-m-d'),
                        'emi_amount' => $emi->emi_amount,
                        'extra_amount' => 0,
                        'total_amount' => $emi->emi_amount,
                        'payment_method' => 'autopay', // Default to autopay for auto-generated
                    ]);
                }
            }

            // Move to next month
            $currentDate->addMonth();
        }
    }

    /**
     * Calculate EMI using the formula: P * r * (1+r)^n / ((1+r)^n - 1)
     * Where P = Principal, r = monthly interest rate, n = number of months
     */
    private function calculateEmi(float $principal, float $annualInterestRate, int $tenureMonths): float
    {
        if ($tenureMonths <= 0) {
            return 0;
        }

        $monthlyRate = $annualInterestRate / 12 / 100;

        if ($monthlyRate == 0) {
            return round($principal / $tenureMonths, 2);
        }

        $emi = ($principal * $monthlyRate * pow(1 + $monthlyRate, $tenureMonths)) /
            (pow(1 + $monthlyRate, $tenureMonths) - 1);

        return round($emi, 2);
    }
}
