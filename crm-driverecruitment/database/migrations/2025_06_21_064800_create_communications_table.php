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
     Schema::create('communications', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('sender_id');
            $table->unsignedBigInteger('receiver_id');
            $table->string('subject', 255)->nullable();
            $table->text('message');
            $table->enum('communication_type', ['email', 'sms', 'notification']);
            $table->enum('status', ['sent', 'delivered', 'read', 'failed'])->default('sent');
            $table->unsignedBigInteger('related_job_id')->nullable();
            $table->unsignedBigInteger('related_application_id')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('sender_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');

            $table->foreign('receiver_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');

            $table->foreign('related_job_id')
                ->references('id')
                ->on('jobs')
                ->onDelete('set null');

            $table->foreign('related_application_id')
                ->references('id')
                ->on('job_applications')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('communications');
    }
};
