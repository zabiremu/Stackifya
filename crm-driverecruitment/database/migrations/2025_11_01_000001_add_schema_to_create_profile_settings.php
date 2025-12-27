<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('create_profile_settings')
            && !Schema::hasColumn('create_profile_settings', 'schema')) {
            Schema::table('create_profile_settings', function (Blueprint $table) {
                // JSON in MySQL 5.7+/8.0+. If older, change to longText()
                $table->json('schema')->nullable()->after('sections');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('create_profile_settings')
            && Schema::hasColumn('create_profile_settings', 'schema')) {
            Schema::table('create_profile_settings', function (Blueprint $table) {
                $table->dropColumn('schema');
            });
        }
    }
};
