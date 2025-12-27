<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('candidates', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('include_in_roster')->nullable();
            $table->string('availability')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->date('last_contact')->nullable();
            $table->string('area')->nullable();
            $table->text('industry')->nullable();
       
            // $table->string('class')->nullable();
            $table->decimal('hourly_rate', 8, 2)->default(0);
            $table->boolean('independent_contractor')->default(false);
            $table->boolean('opted_out_kiwisaver')->default(false);
            $table->boolean('moj')->default(false);
            $table->boolean('drug_screening')->default(false);
            $table->text('notes')->nullable();
            $table->text('candidate_image')->nullable();
             $table->string('drivers_license')->nullable();
            $table->string('current_placement')->nullable();
            $table->string('item_type')->nullable();
            $table->string('path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidates');
    }
};
