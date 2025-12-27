<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Optional: remove the dummy user in real environments
        // User::factory(10)->create();

        // Seed admin flags/approvals
        $this->call([
            AdminUsersSeeder::class,
            FormSectionSeeder::class,
            CreateProfileSettingsSeeder::class,
        ]);
    }

}
