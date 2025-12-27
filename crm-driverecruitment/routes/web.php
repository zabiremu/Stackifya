<?php

use App\Services\FacebookPagePoster;
use App\Http\Controllers\Integrations\TradeMeController;
use Illuminate\Support\Facades\Route;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Http;
use App\Models\TradeMeToken;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/__fb_test', function () {
    $poster = app(FacebookPagePoster::class);
    return $poster->postToFeed(
        'Test post from Drive Recruitment CRM',
        'https://driverecruitment.co.nz/jobs'
    );
});

Route::get('/__fb_whoami', function () {
    $token = config('services.facebook.token') ?? env('FB_PAGE_TOKEN');
    $base  = rtrim(config('services.facebook.graph', env('FB_GRAPH', 'https://graph.facebook.com/v21.0')), '/');
    $res   = (new Client(['timeout' => 15]))
        ->get("{$base}/me", ['query' => ['access_token' => $token, 'fields' => 'id,name']]);
    return json_decode((string) $res->getBody(), true);
});

Route::get('/__fb_scopes', function () {
    // Optional: requires APP_ID|APP_SECRET in .env as FB_APP_ID / FB_APP_SECRET
    $token = config('services.facebook.token') ?? env('FB_PAGE_TOKEN');
    $appId = env('FB_APP_ID');
    $appSecret = env('FB_APP_SECRET');
    if (!$appId || !$appSecret) return ['note' => 'Set FB_APP_ID and FB_APP_SECRET to use this'];
    $base  = rtrim(config('services.facebook.graph', env('FB_GRAPH', 'https://graph.facebook.com/v21.0')), '/');
    $res   = (new Client(['timeout' => 15]))
        ->get("{$base}/debug_token", [
            'query' => [
                'input_token'  => $token,
                'access_token' => $appId.'|'.$appSecret,
            ],
        ]);
    return json_decode((string) $res->getBody(), true);
});

// OAuth endpoints (PUBLIC)
Route::get('/oauth/trademe/connect', [TradeMeController::class, 'connect'])
    ->name('trademe.connect');   // must match the name in connectUrl() and TM portal
Route::get('/oauth/trademe/callback', [TradeMeController::class, 'callback'])
    ->name('trademe.callback');
