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
                Schema::create('offers', function (Blueprint $table) {
                $table->bigIncrements('id');
                $table->unsignedBigInteger('application_id');
                $table->decimal('offer_salary', 10, 2);
                $table->string('offer_currency', 3)->default('USD');
                $table->enum('offer_type', ['hourly', 'weekly', 'monthly', 'yearly']);
                $table->text('offer_benefits')->nullable();
                $table->date('offer_start_date');
                $table->date('offer_end_date')->nullable();
                $table->enum('offer_status', [
                    'draft',
                    'sent',
                    'accepted',
                    'rejected',
                    'withdrawn'
                ])->default('draft');
                $table->text('offer_notes')->nullable();
                $table->string('offer_document_path')->nullable();
                $table->string('signed_document_path')->nullable();
                $table->timestamp('signed_at')->nullable();
                $table->unsignedBigInteger('created_by');
                $table->unsignedBigInteger('approved_by')->nullable();
                $table->timestamps();

                // Foreign key constraints
                $table->foreign('application_id')
                    ->references('id')
                    ->on('job_applications')
                    ->onDelete('cascade');

                $table->foreign('created_by')
                    ->references('id')
                    ->on('users')
                    ->onDelete('cascade');

                $table->foreign('approved_by')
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
        Schema::dropIfExists('offers');
    }
};
