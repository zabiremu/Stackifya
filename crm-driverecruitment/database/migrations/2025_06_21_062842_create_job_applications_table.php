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
            Schema::create('job_applications', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('job_id');
            $table->unsignedBigInteger('candidate_id');
            $table->text('cover_letter')->nullable();
            $table->enum('status', [
                'applied', 
                'shortlisted', 
                'interviewed', 
                'offered', 
                'hired', 
                'rejected'
            ])->default('applied');
            $table->timestamp('applied_at')->useCurrent();
            $table->timestamp('updated_at')->nullable();
            
            // Foreign key constraints
            $table->foreign('job_id')
                ->references('id')
                ->on('jobs')
                ->onDelete('cascade');
            
            $table->foreign('candidate_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_applications');
    }
};
