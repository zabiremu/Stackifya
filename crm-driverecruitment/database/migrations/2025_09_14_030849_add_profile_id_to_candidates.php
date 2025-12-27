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
        Schema::table('candidates', function (Blueprint $table) {
                   $table->unsignedBigInteger('profile_submission_id')->nullable()->after('id');
            
 
            $table->foreign('profile_submission_id')
                  ->references('id')
                  ->on('profile_submissions')
                  ->onDelete('set null'); // Changed from 'cascade' to avoid data loss
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('candidates', function (Blueprint $table) {
               $table->dropForeign(['profile_submission_id']);
            $table->dropColumn('profile_submission_id');
        });
    }
};
