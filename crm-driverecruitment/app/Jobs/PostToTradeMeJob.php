<?php

namespace App\Jobs;

use App\Models\JobPost;
use App\Models\TradeMeToken;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;

class PostToTradeMeJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $jobPostId) {}

    public function handle(): void
    {
        $job = JobPost::find($this->jobPostId);
        if (!$job) return;

        $row = TradeMeToken::where('user_id', $job->recruiter_id)->whereNull('revoked_at')->latest()->first();
        if (!$row) return;

        $apiBase = config('services.trademe.use_sandbox') ? 'https://api.tmsandbox.co.nz' : 'https://api.trademe.co.nz';
        $auth = $this->oauthHeader([
            'oauth_consumer_key'     => config('services.trademe.key'),
            'oauth_token'            => $row->oauth_token,
            'oauth_signature_method' => 'PLAINTEXT',
            'oauth_signature'        => config('services.trademe.secret').'&'.$row->oauth_token_secret,
        ]);

        // Smoke call - replace with real /v1/Selling.json payload
        Http::withHeaders(['Authorization' => $auth])
            ->get($apiBase.'/v1/MyTradeMe/Summary.json');
    }

    private function oauthHeader(array $params): string
    {
        $encoded = collect($params)->map(fn($v,$k)=>rawurlencode($k).'='.rawurlencode($v))->implode(', ');
        return 'OAuth '.$encoded;
    }
}
