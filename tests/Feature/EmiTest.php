<?php

use App\Models\Emi;
use App\Models\User;

test('guests cannot access EMI index', function () {
    $this->get(route('emis.index'))->assertRedirect(route('login'));
});

test('authenticated users can view their EMIs', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    Emi::factory()->count(3)->create(['user_id' => $user->id]);
    Emi::factory()->count(2)->create(); // Other user's EMIs

    $response = $this->get(route('emis.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Emis/Index')
        ->has('emis.data', 3)
    );
});

test('authenticated users can view the create EMI page', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('emis.create'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Emis/Create')
    );
});

test('authenticated users can create an EMI', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emiData = [
        'name' => 'Home Loan',
        'lender_name' => 'HDFC Bank',
        'principal_amount' => 5000000,
        'interest_rate' => 8.5,
        'tenure_months' => 240,
        'start_date' => '2024-01-01',
        'status' => 'active',
        'notes' => 'Test notes',
    ];

    $response = $this->post(route('emis.store'), $emiData);

    $response->assertRedirect(route('emis.index'));

    $this->assertDatabaseHas('emis', [
        'user_id' => $user->id,
        'name' => 'Home Loan',
        'lender_name' => 'HDFC Bank',
        'principal_amount' => 5000000,
        'interest_rate' => 8.5,
        'tenure_months' => 240,
        'status' => 'active',
    ]);

    $emi = Emi::where('user_id', $user->id)->first();
    expect($emi->emi_amount)->toBeGreaterThan(0);
    // 240 months = 20 years, so end date should be 2044-01-01
    expect($emi->end_date->format('Y-m-d'))->toBe('2044-01-01');
});

test('EMI amount is calculated correctly', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emiData = [
        'name' => 'Test Loan',
        'lender_name' => 'Test Bank',
        'principal_amount' => 1000000,
        'interest_rate' => 10,
        'tenure_months' => 120,
        'start_date' => '2024-01-01',
        'status' => 'active',
    ];

    $this->post(route('emis.store'), $emiData);

    $emi = Emi::where('user_id', $user->id)->first();
    // EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
    // P = 1000000, r = 10/12/100 = 0.008333, n = 120
    // Expected EMI should be around 13215
    expect($emi->emi_amount)->toBeGreaterThan(13000);
    expect($emi->emi_amount)->toBeLessThan(13300);
});

test('end date is calculated correctly based on start date and tenure', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emiData = [
        'name' => 'Test Loan',
        'lender_name' => 'Test Bank',
        'principal_amount' => 1000000,
        'interest_rate' => 10,
        'tenure_months' => 12,
        'start_date' => '2024-01-15',
        'status' => 'active',
    ];

    $this->post(route('emis.store'), $emiData);

    $emi = Emi::where('user_id', $user->id)->first();
    expect($emi->end_date->format('Y-m-d'))->toBe('2025-01-15');
});

test('validation fails when required fields are missing', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('emis.store'), []);

    $response->assertSessionHasErrors(['name', 'lender_name', 'principal_amount', 'interest_rate', 'tenure_months', 'start_date', 'status']);
});

test('validation fails when principal amount is negative', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('emis.store'), [
        'name' => 'Test',
        'lender_name' => 'Bank',
        'principal_amount' => -1000,
        'interest_rate' => 10,
        'tenure_months' => 12,
        'start_date' => '2024-01-01',
        'status' => 'active',
    ]);

    $response->assertSessionHasErrors(['principal_amount']);
});

test('validation fails when interest rate is out of range', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('emis.store'), [
        'name' => 'Test',
        'lender_name' => 'Bank',
        'principal_amount' => 1000000,
        'interest_rate' => 150,
        'tenure_months' => 12,
        'start_date' => '2024-01-01',
        'status' => 'active',
    ]);

    $response->assertSessionHasErrors(['interest_rate']);
});

test('authenticated users can view their own EMI', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $user->id]);

    $response = $this->get(route('emis.show', $emi));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Emis/Show')
        ->where('emi.id', $emi->id)
    );
});

test('users cannot view other users EMIs', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $otherUser->id]);

    $response = $this->get(route('emis.show', $emi));

    $response->assertForbidden();
});

test('authenticated users can view the edit page for their EMI', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $user->id]);

    $response = $this->get(route('emis.edit', $emi));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Emis/Edit')
        ->where('emi.id', $emi->id)
    );
});

test('users cannot edit other users EMIs', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $otherUser->id]);

    $response = $this->get(route('emis.edit', $emi));

    $response->assertForbidden();
});

test('authenticated users can update their EMI', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create([
        'user_id' => $user->id,
        'name' => 'Old Name',
        'principal_amount' => 1000000,
    ]);

    $updateData = [
        'name' => 'Updated Name',
        'lender_name' => $emi->lender_name,
        'principal_amount' => 2000000,
        'interest_rate' => $emi->interest_rate,
        'tenure_months' => $emi->tenure_months,
        'start_date' => $emi->start_date->format('Y-m-d'),
        'status' => $emi->status,
    ];

    $response = $this->put(route('emis.update', $emi), $updateData);

    $response->assertRedirect(route('emis.index'));

    $this->assertDatabaseHas('emis', [
        'id' => $emi->id,
        'name' => 'Updated Name',
        'principal_amount' => 2000000,
    ]);
});

test('EMI amount is recalculated when principal, interest, or tenure changes', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create([
        'user_id' => $user->id,
        'principal_amount' => 1000000,
        'interest_rate' => 10,
        'tenure_months' => 120,
    ]);

    // Recalculate to get the actual EMI amount
    $monthlyRate = 10 / 12 / 100;
    $oldEmiAmount = ($emi->principal_amount * $monthlyRate * pow(1 + $monthlyRate, $emi->tenure_months)) /
        (pow(1 + $monthlyRate, $emi->tenure_months) - 1);
    $oldEmiAmount = round($oldEmiAmount, 2);

    $updateData = [
        'name' => $emi->name,
        'lender_name' => $emi->lender_name,
        'principal_amount' => 2000000, // Changed - doubled
        'interest_rate' => $emi->interest_rate,
        'tenure_months' => $emi->tenure_months,
        'start_date' => $emi->start_date->format('Y-m-d'),
        'status' => $emi->status,
    ];

    $this->put(route('emis.update', $emi), $updateData);

    $emi->refresh();
    expect($emi->emi_amount)->not->toBe($oldEmiAmount);
    // When principal doubles, EMI should approximately double (within 5% tolerance)
    expect($emi->emi_amount)->toBeGreaterThan($oldEmiAmount * 1.95);
    expect($emi->emi_amount)->toBeLessThan($oldEmiAmount * 2.05);
});

test('users cannot update other users EMIs', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $otherUser->id]);

    $response = $this->put(route('emis.update', $emi), [
        'name' => 'Hacked',
        'lender_name' => $emi->lender_name,
        'principal_amount' => $emi->principal_amount,
        'interest_rate' => $emi->interest_rate,
        'tenure_months' => $emi->tenure_months,
        'start_date' => $emi->start_date->format('Y-m-d'),
        'status' => $emi->status,
    ]);

    $response->assertForbidden();
});

test('authenticated users can delete their EMI', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $user->id]);

    $response = $this->delete(route('emis.destroy', $emi));

    $response->assertRedirect(route('emis.index'));
    $this->assertDatabaseMissing('emis', ['id' => $emi->id]);
});

test('users cannot delete other users EMIs', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $this->actingAs($user);

    $emi = Emi::factory()->create(['user_id' => $otherUser->id]);

    $response = $this->delete(route('emis.destroy', $emi));

    $response->assertForbidden();
    $this->assertDatabaseHas('emis', ['id' => $emi->id]);
});
