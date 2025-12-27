<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('create_profile_settings_presets')) {
            Schema::create('create_profile_settings_presets', function (Blueprint $table) {
                $table->id();
                $table->string('sections')->nullable();
                $table->json('schema')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('create_profile_settings_presets');
    }
};
