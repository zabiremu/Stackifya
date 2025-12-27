<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('job_posts', function (Blueprint $t) {
            $has = fn(string $col) => Schema::hasColumn('job_posts', $col);

            if (!$has('company_name'))   { $t->string('company_name')->nullable()->after('title'); }
            if (!$has('category_id'))    { $t->unsignedInteger('category_id')->nullable()->index()->after('company_name'); }
            if (!$has('district_id'))    { $t->unsignedInteger('district_id')->nullable()->index()->after('category_id'); }

            if (!$has('pay_type'))       { $t->string('pay_type')->nullable()->after('district_id'); }
            if (!$has('salary_min'))     { $t->decimal('salary_min', 10, 2)->nullable()->after('pay_type'); }
            if (!$has('salary_max'))     { $t->decimal('salary_max', 10, 2)->nullable()->after('salary_min'); }

            if (!$has('employment_type'))    { $t->string('employment_type')->nullable()->after('salary_max'); }
            if (!$has('employment_duration')){ $t->string('employment_duration')->nullable()->after('employment_type'); }

            if (!$has('is_entry_level')) { $t->boolean('is_entry_level')->nullable()->after('employment_duration'); }
            if (!$has('is_remote'))      { $t->boolean('is_remote')->nullable()->after('is_entry_level'); }

            if (!$has('summary'))        { $t->string('summary', 255)->nullable()->after('is_remote'); }
            if (!$has('benefits'))       { $t->text('benefits')->nullable()->after('summary'); }

            if (!$has('contact_name'))   { $t->string('contact_name')->nullable()->after('benefits'); }
            if (!$has('contact_email'))  { $t->string('contact_email')->nullable()->after('contact_name'); }
            if (!$has('application_url')){ $t->string('application_url')->nullable()->after('contact_email'); }

            if (!$has('trademe_position_id')) { $t->unsignedBigInteger('trademe_position_id')->nullable()->index()->after('application_url'); }
            if (!$has('trademe_listing_id'))  { $t->unsignedBigInteger('trademe_listing_id')->nullable()->index()->after('trademe_position_id'); }
        });
    }

    public function down(): void
    {
        Schema::table('job_posts', function (Blueprint $t) {
            $drop = fn(string $col) => Schema::hasColumn('job_posts', $col) && $t->dropColumn($col);

            $drop('trademe_listing_id');
            $drop('trademe_position_id');
            $drop('application_url');
            $drop('contact_email');
            $drop('contact_name');
            $drop('benefits');
            $drop('summary');
            $drop('is_remote');
            $drop('is_entry_level');
            $drop('employment_duration');
            $drop('employment_type');
            $drop('salary_max');
            $drop('salary_min');
            $drop('pay_type');
            $drop('district_id');
            $drop('category_id');
            $drop('company_name');
        });
    }
};
