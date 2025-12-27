<?php

namespace App\Providers;

use App\Models\ProfileSubmission;
use App\Observers\ProfileSubmissionObserver;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use App\Models\User;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ProfileSubmission::observe(ProfileSubmissionObserver::class);

        // Admin whitelist from config/admin.php
        $adminEmails = collect(config('admin.emails', []))
            ->map(fn ($e) => Str::lower(trim($e)))
            ->unique()
            ->all();

        // Gate: only admins can manage users
        Gate::define('manage-users', function (User $user) use ($adminEmails) {
            return (bool) $user->is_admin
                || in_array(Str::lower($user->email), $adminEmails, true);
        });
    }
}
