<?php

namespace App\Jobs;

use App\Services\FacebookPagePoster;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PostToFacebookJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $jobPostId) {}

    public $tries = 3;
    public $backoff = [10, 60, 180];

    public function handle(FacebookPagePoster $poster): void
    {
        $job = DB::table('job_posts')->where('id', $this->jobPostId)->first();
        if (!$job || $job->facebook_post_id) return;

        $caption = trim(
            ($job->title ?? '')."\n\n".
            Str::limit(strip_tags($job->description ?? ''), 600)."\n\n".
            (property_exists($job,'application_link') && $job->application_link ? 'Apply: '.$job->application_link : '')
        );

        $res = null;

        if (!empty($job->facebook_image)) {
            $abs = storage_path('app/public/'.$job->facebook_image);
            if (file_exists($abs)) {
                $res = $poster->postPhotoBinary($abs, $caption);
            } elseif (filter_var($job->facebook_image, FILTER_VALIDATE_URL)) {
                $res = $poster->postPhoto($job->facebook_image, $caption);
            }
        }

        if (!$res) {
            $res = $poster->postToFeed($caption, $job->application_link ?? null);
        }

        DB::table('job_posts')->where('id', $this->jobPostId)->update([
            'facebook_post_id'      => $res['post_id'] ?? ($res['id'] ?? null),
            'posted_to_facebook_at' => now(),
            'updated_at'            => now(),
        ]);
    }
}
