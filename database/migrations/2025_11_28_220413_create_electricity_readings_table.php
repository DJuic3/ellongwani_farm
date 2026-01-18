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
        Schema::create('electricity_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('electricity_meter_id')->constrained()->onDelete('cascade');
            $table->date('reading_date');
            $table->decimal('meter_reading', 12, 2); // Current meter reading (kWh)
            $table->decimal('previous_reading', 12, 2)->nullable(); // Previous reading
            $table->decimal('units_consumed', 12, 2)->nullable(); // Calculated: current - previous
            $table->decimal('cost_per_unit', 10, 4)->nullable(); // Cost per kWh
            $table->decimal('total_cost', 15, 2)->nullable();
            $table->decimal('fixed_charges', 10, 2)->default(0); // Fixed monthly charges
            $table->decimal('tax_amount', 10, 2)->default(0);
            $table->decimal('total_bill', 15, 2)->nullable();
            $table->string('currency', 3)->default('USD');
            $table->string('bill_number')->nullable(); // Utility bill number
            $table->date('bill_date')->nullable();
            $table->date('due_date')->nullable();
            $table->enum('payment_status', ['pending', 'paid', 'overdue'])->default('pending');
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'electricity_meter_id', 'reading_date'], 'elec_readings_farm_meter_date_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('electricity_readings');
    }
};
