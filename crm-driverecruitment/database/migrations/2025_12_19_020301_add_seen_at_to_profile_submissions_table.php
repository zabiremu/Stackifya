<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('profile_submissions', 'seen_at')) {
            Schema::table('profile_submissions', function (Blueprint $table) {
                $table->timestamp('seen_at')->nullable()->index();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('profile_submissions', 'seen_at')) {
            Schema::table('profile_submissions', function (Blueprint $table) {
                $table->dropColumn('seen_at');
            });
        }
    }
};
