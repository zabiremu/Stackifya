<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('trademe_tokens')) {
            // Already created previously; mark as effectively done
            return;
        }

        Schema::create('trademe_tokens', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('oauth_token');
            $table->string('oauth_token_secret');
            $table->boolean('is_sandbox')->default(true);
            $table->string('account_username')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('trademe_tokens')) {
            Schema::dropIfExists('trademe_tokens');
        }
    }
};
