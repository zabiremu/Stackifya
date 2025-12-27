<?php
namespace App\Console\Commands;

use App\Models\Candidate;
use App\Models\User;
use App\Notifications\CandidateFollowUpNotification;
use Carbon\Carbon;
use Illuminate\Console\Command;

class SendCandidateFollowUps extends Command
{
    protected $signature = 'candidates:send-follow-ups';
    protected $description = 'Send follow-up reminders to admin users';

   public function handle()
{
    $today = Carbon::today()->toDateString();
    $this->info("Looking for candidates with follow_up_date = $today");

    $candidates = Candidate::whereDate('follow_up_date', $today)->get();

    if ($candidates->isEmpty()) {
        $this->info("No follow-ups for today.");
        return;
    }

    $this->info("Found {$candidates->count()} candidate(s)");

    $admins = User::where('role', 'admin')->get();
    $this->info("Found {$admins->count()} admin(s)");

    foreach ($candidates as $candidate) {
        $this->info("Candidate {$candidate->id}: '{$candidate->follow_up_notes}'");

        foreach ($admins as $admin) {
            $this->info("→ Sending to Admin {$admin->email}");
            $admin->notify(new CandidateFollowUpNotification(
                $candidate->follow_up_notes,
                $candidate->follow_up_date
            ));
        }
    }

    $this->info("Follow-up notifications dispatched.");
}
}
