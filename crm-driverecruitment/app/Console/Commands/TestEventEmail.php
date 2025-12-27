<?php

namespace App\Console\Commands;

use App\Models\CalendarEvent;
use App\Models\EventCategory;
use App\Models\Candidate;
use App\Notifications\EventInvitationNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;

class TestEventEmail extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'test:event-email {email}';

    /**
     * The console command description.
     */
    protected $description = 'Test event invitation email by sending to specified email address';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        
        $this->info("Testing event invitation email to: {$email}");
        
        // Create a mock candidate with the test email
        $candidate = new Candidate([
            'name' => 'Test User',
            'email' => $email,
        ]);
        
        // Create a mock event
        $event = new CalendarEvent([
            'id' => 999,
            'title' => 'Test Event - Please Ignore',
            'description' => 'This is a test event invitation email from your CRM system.',
            'start_date' => now()->addDays(3)->format('Y-m-d'),
            'end_date' => now()->addDays(3)->format('Y-m-d'),
            'start_time' => '10:00:00',
            'end_time' => '11:00:00',
            'all_day' => false,
            'location' => 'Test Conference Room',
        ]);
        
        // Create a mock category
        $category = new EventCategory([
            'name' => 'Test Meeting',
            'color' => 'primary',
        ]);
        
        try {
            // Send notification
            Notification::send(
                $candidate,
                new EventInvitationNotification($event, $category, 'Test User', 'candidate')
            );
            
            $this->info("✅ Email sent successfully!");
            $this->info("Check your inbox at: {$email}");
            $this->info("Don't forget to check spam folder if you don't see it.");
            
        } catch (\Exception $e) {
            $this->error("❌ Failed to send email!");
            $this->error("Error: " . $e->getMessage());
            $this->error("\nPlease check:");
            $this->error("1. Mail configuration in .env file");
            $this->error("2. Run: php artisan config:clear");
            $this->error("3. Check storage/logs/laravel.log");
        }
    }
}

