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
        Schema::create('profile_submissions', function (Blueprint $table) {
           $table->id();
            $table->unsignedBigInteger('profile_id');
            $table->foreign('profile_id')
                  ->references('id')
                  ->on('create_profile_settings')
                  ->onDelete('cascade');
            $table->json('payload');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('profile_submissions');
    }
};
