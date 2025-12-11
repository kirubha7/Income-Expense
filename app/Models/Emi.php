<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Emi extends Model
{
    /** @use HasFactory<\Database\Factories\EmiFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'name',
        'lender_name',
        'principal_amount',
        'interest_rate',
        'tenure_months',
        'emi_amount',
        'start_date',
        'end_date',
        'status',
        'notes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'principal_amount' => 'decimal:2',
            'interest_rate' => 'decimal:2',
            'emi_amount' => 'decimal:2',
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = [
        'paid_tenure',
        'pending_tenure',
    ];

    /**
     * Get the user that owns the EMI.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the payments for the EMI.
     */
    public function payments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(EmiPayment::class);
    }

    /**
     * Calculate the number of EMIs paid based on start date.
     * This counts months from start date where the payment date has passed.
     */
    public function getPaidTenureAttribute(): int
    {
        $startDate = Carbon::parse($this->start_date);
        $today = Carbon::today();

        // If start date is in the future, return 0
        if ($startDate->isFuture()) {
            return 0;
        }

        $paymentDay = $startDate->day;
        $currentDate = $startDate->copy();
        $paidMonths = 0;

        // Count months from start date where payment date has passed
        while ($currentDate->lte($today) && $paidMonths < $this->tenure_months) {
            // Create payment date using the same day of month as start date
            $paymentDate = $currentDate->copy()->day($paymentDay);

            // If the payment day doesn't exist in the month (e.g., Feb 30), use the last day
            if ($paymentDate->month !== $currentDate->month) {
                $paymentDate = $currentDate->copy()->endOfMonth();
            }

            // Only count if the payment date has passed
            if ($paymentDate->lte($today)) {
                $paidMonths++;
            }

            // Move to next month
            $currentDate->addMonth();
        }

        // Don't exceed total tenure
        return min($paidMonths, $this->tenure_months);
    }

    /**
     * Calculate the number of EMIs pending.
     */
    public function getPendingTenureAttribute(): int
    {
        $pending = $this->tenure_months - $this->paid_tenure;

        return max(0, $pending);
    }
}
