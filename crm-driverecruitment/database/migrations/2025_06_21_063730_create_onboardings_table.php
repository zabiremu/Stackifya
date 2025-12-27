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
    Schema::create('onboardings', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('application_id');
            $table->enum('status', [
                'pending',
                'in_progress', 
                'completed',
                'delayed'
            ])->default('pending');
            $table->date('start_date')->nullable();
            $table->date('completion_date')->nullable();
            $table->unsignedBigInteger('assigned_to')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('application_id')
                ->references('id')
                ->on('job_applications')
                ->onDelete('cascade');

            $table->foreign('assigned_to')
                ->references('id')
                ->on('users')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('onboardings');
    }
};
