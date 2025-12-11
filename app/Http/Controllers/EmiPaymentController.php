<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmiPaymentRequest;
use App\Http\Requests\UpdateEmiPaymentRequest;
use App\Models\Emi;
use App\Models\EmiPayment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmiPaymentController extends Controller
{
    /**
     * Display a listing of payments for a specific EMI.
     */
    public function index(Request $request, Emi $emi): Response
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $payments = $emi->payments()
            ->latest('payment_date')
            ->paginate(15);

        return Inertia::render('EmiPayments/Index', [
            'emi' => $emi,
            'payments' => $payments,
        ]);
    }

    /**
     * Show the form for creating a new payment.
     */
    public function create(Request $request, Emi $emi): Response
    {
        // Ensure the EMI belongs to the authenticated user
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('EmiPayments/Create', [
            'emi' => $emi,
        ]);
    }

    /**
     * Store a newly created payment.
     */
    public function store(StoreEmiPaymentRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        // Ensure the EMI belongs to the authenticated user
        $emi = Emi::findOrFail($data['emi_id']);
        if ($emi->user_id !== $request->user()->id) {
            abort(403);
        }

        // Cast numeric values
        $data['emi_amount'] = (float) $data['emi_amount'];
        $data['extra_amount'] = (float) ($data['extra_amount'] ?? 0);
        $data['fine_amount'] = (float) ($data['fine_amount'] ?? 0);
        $data['total_amount'] = (float) $data['total_amount'];

        EmiPayment::create($data);

        return to_route('emis.show', $emi->id);
    }

    /**
     * Show the form for editing the specified payment.
     */
    public function edit(Request $request, EmiPayment $payment): Response
    {
        // Ensure the payment belongs to the authenticated user
        if ($payment->user_id !== $request->user()->id) {
            abort(403);
        }

        // Ensure the EMI belongs to the authenticated user as well
        if ($payment->emi->user_id !== $request->user()->id) {
            abort(403);
        }

        return Inertia::render('EmiPayments/Edit', [
            'emi' => $payment->emi,
            'payment' => $payment,
        ]);
    }

    /**
     * Update the specified payment.
     */
    public function update(UpdateEmiPaymentRequest $request, EmiPayment $payment): RedirectResponse
    {
        // Ensure the payment belongs to the authenticated user
        if ($payment->user_id !== $request->user()->id) {
            abort(403);
        }

        // Ensure the EMI belongs to the authenticated user as well
        if ($payment->emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validated();

        // Cast numeric values
        $data['emi_amount'] = (float) $data['emi_amount'];
        $data['extra_amount'] = (float) ($data['extra_amount'] ?? 0);
        $data['fine_amount'] = (float) ($data['fine_amount'] ?? 0);
        $data['total_amount'] = (float) $data['total_amount'];

        $payment->update($data);

        return to_route('emis.show', $payment->emi_id);
    }

    /**
     * Remove the specified payment.
     */
    public function destroy(Request $request, EmiPayment $payment): RedirectResponse
    {
        // Ensure the payment belongs to the authenticated user
        if ($payment->user_id !== $request->user()->id) {
            abort(403);
        }

        // Ensure the EMI belongs to the authenticated user as well
        if ($payment->emi->user_id !== $request->user()->id) {
            abort(403);
        }

        $emiId = $payment->emi_id;
        $payment->delete();

        return to_route('emis.show', $emiId);
    }
}
