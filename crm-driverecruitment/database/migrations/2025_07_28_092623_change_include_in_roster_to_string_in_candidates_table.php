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
            $table->string('include_in_roster')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
          Schema::table('candidates', function (Blueprint $table) {
            $table->boolean('include_in_roster')->default(0)->change(); // or integer, depending on original
        });
    }
};
