<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class AdminUsersSeeder extends Seeder
{
    public function run(): void
    {
        $emails = collect(config('admin.emails', []))
            ->map(fn($e) => Str::lower(trim($e)))
            ->unique()
            ->all();

        if (empty($emails)) return;

        User::whereIn('email', $emails)->update([
            'is_admin'    => true,
            'is_approved' => true,
            'approved_at' => now(),
            'approved_by' => null, // system
        ]);
    }
}
