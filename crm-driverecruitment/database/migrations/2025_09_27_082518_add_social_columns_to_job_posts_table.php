<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('job_posts', function (Blueprint $t) {
            // --- Facebook tracking ---
            $t->string('facebook_post_id')->nullable()->index();
            $t->timestamp('posted_to_facebook_at')->nullable();

            // --- (Optional) Trade Me tracking; keep if you're doing Trade Me next ---
            $t->string('trademe_listing_id')->nullable()->index();
            $t->timestamp('posted_to_trademe_at')->nullable();
            $t->string('trademe_listing_url')->nullable();
            $t->text('trademe_error')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('job_posts', function (Blueprint $t) {
            $t->dropColumn([
                'facebook_post_id',
                'posted_to_facebook_at',
                'trademe_listing_id',
                'posted_to_trademe_at',
                'trademe_listing_url',
                'trademe_error',
            ]);
        });
    }
};
