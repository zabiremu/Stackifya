<?php

// database/migrations/xxxx_xx_xx_xxxxxx_create_trademe_tokens_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('trademe_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('oauth_token');
            $table->string('oauth_token_secret');
            $table->boolean('is_sandbox')->default(true);
            $table->string('account_username')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('trademe_tokens');
    }
};
