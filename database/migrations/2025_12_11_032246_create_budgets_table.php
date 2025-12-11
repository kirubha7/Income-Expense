<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('category'); // electricity, petrol, grocery, etc.
            $table->decimal('amount', 15, 2);
            $table->integer('month'); // 1-12
            $table->integer('year'); // e.g., 2025
            $table->text('notes')->nullable();
            $table->timestamps();

            // Ensure one budget per category per month per user
            $table->unique(['user_id', 'category', 'month', 'year']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
