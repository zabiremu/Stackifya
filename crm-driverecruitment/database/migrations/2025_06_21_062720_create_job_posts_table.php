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
            Schema::create('job_posts', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('title');
            $table->text('description');
            $table->text('requirements');
            $table->text('responsibilities');
            $table->enum('job_type', ['full_time', 'part_time', 'contract', 'temporary', 'internship']);
            $table->string('location');
            $table->decimal('salary_min', 10, 2)->nullable();
            $table->decimal('salary_max', 10, 2)->nullable();
            $table->string('salary_currency', 3)->default('USD');
            $table->enum('salary_type', ['hourly', 'weekly', 'monthly', 'yearly'])->nullable();
            $table->boolean('is_remote')->default(false);
            $table->enum('experience_level', ['entry', 'mid', 'senior', 'executive'])->nullable();
            $table->enum('education_level', ['high_school', 'associate', 'bachelor', 'master', 'phd'])->nullable();
            $table->unsignedBigInteger('department_id')->nullable();
            $table->unsignedBigInteger('hiring_manager_id')->nullable();
            $table->unsignedBigInteger('recruiter_id')->nullable();
            $table->enum('status', ['draft', 'published', 'closed', 'archived'])->default('draft');
            $table->date('application_deadline')->nullable();
            $table->boolean('posted_to_facebook')->default(false);
            $table->boolean('posted_to_trademe')->default(false);
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('hiring_manager_id')
                ->references('id')
                ->on('users')
                ->onDelete('set null');

            $table->foreign('recruiter_id')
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
        Schema::dropIfExists('job_posts');
    }
};
