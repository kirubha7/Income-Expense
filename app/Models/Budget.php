<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Budget extends Model
{
    /** @use HasFactory<\Database\Factories\BudgetFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'category',
        'amount',
        'month',
        'year',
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
            'amount' => 'decimal:2',
        ];
    }

    /**
     * Get the user that owns the budget.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get expenses for this budget (same category, same month/year).
     */
    public function expenses()
    {
        return $this->hasMany(Expense::class, 'category', 'category')
            ->where('user_id', $this->user_id)
            ->whereYear('expense_date', $this->year)
            ->whereMonth('expense_date', $this->month);
    }

    /**
     * Get the total spent amount for this budget.
     */
    public function getSpentAmountAttribute(): float
    {
        return $this->expenses()->sum('amount');
    }

    /**
     * Get the remaining amount for this budget.
     */
    public function getRemainingAmountAttribute(): float
    {
        return $this->amount - $this->spent_amount;
    }

    /**
     * Check if budget is over.
     */
    public function getIsOverBudgetAttribute(): bool
    {
        return $this->spent_amount > $this->amount;
    }

    /**
     * Get percentage spent.
     */
    public function getPercentageSpentAttribute(): float
    {
        if ($this->amount == 0) {
            return 0;
        }
        return round(($this->spent_amount / $this->amount) * 100, 2);
    }

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = [
        'spent_amount',
        'remaining_amount',
        'is_over_budget',
        'percentage_spent',
    ];
}
