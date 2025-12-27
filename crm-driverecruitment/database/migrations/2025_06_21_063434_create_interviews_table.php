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
        Schema::create('interviews', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('application_id');
            $table->unsignedBigInteger('interviewer_id');
            $table->dateTime('scheduled_at');
            $table->dateTime('end_at');
            $table->enum('interview_type', ['phone', 'video', 'in_person']);
            $table->string('location')->nullable();
            $table->string('video_link')->nullable();
            $table->enum('status', [
                'scheduled',
                'completed',
                'cancelled',
                'rescheduled'
            ])->default('scheduled');
            $table->text('notes')->nullable();
            $table->text('feedback')->nullable();
            $table->unsignedTinyInteger('feedback_score')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('application_id')
                ->references('id')
                ->on('job_applications')
                ->onDelete('cascade');

            $table->foreign('interviewer_id')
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
        Schema::dropIfExists('interviews');
    }
};
