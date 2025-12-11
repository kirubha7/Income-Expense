<?php

namespace Database\Factories;

use App\Models\Emi;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Emi>
 */
class EmiFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $principalAmount = fake()->randomFloat(2, 50000, 5000000);
        $interestRate = fake()->randomFloat(2, 5, 20);
        $tenureMonths = fake()->numberBetween(12, 360);
        $startDate = fake()->dateTimeBetween('-2 years', 'now');
        $endDate = (clone $startDate)->modify("+{$tenureMonths} months");

        // Calculate EMI using standard formula: P * r * (1+r)^n / ((1+r)^n - 1)
        $monthlyRate = $interestRate / 12 / 100;
        $emiAmount = 0;
        if ($monthlyRate > 0) {
            $emiAmount = ($principalAmount * $monthlyRate * pow(1 + $monthlyRate, $tenureMonths)) /
                (pow(1 + $monthlyRate, $tenureMonths) - 1);
        } else {
            $emiAmount = $principalAmount / $tenureMonths;
        }

        return [
            'user_id' => User::factory(),
            'name' => fake()->randomElement(['Home Loan', 'Car Loan', 'Personal Loan', 'Education Loan', 'Gold Loan']),
            'lender_name' => fake()->company(),
            'principal_amount' => $principalAmount,
            'interest_rate' => $interestRate,
            'tenure_months' => $tenureMonths,
            'emi_amount' => round($emiAmount, 2),
            'start_date' => $startDate,
            'end_date' => $endDate,
            'status' => fake()->randomElement(['active', 'completed', 'closed']),
            'notes' => fake()->optional()->sentence(),
        ];
    }
}
