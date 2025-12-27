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
        if (!Schema::hasColumn('candidates', 'eligibility_to_work_evidence')) {
            Schema::table('candidates', function (Blueprint $table) {
                $table->json('eligibility_to_work_evidence')->nullable()->after('drivers_license');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('candidates', function (Blueprint $table) {
            $table->dropColumn('eligibility_to_work_evidence');
        });
    }
};
