<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'facebook' => [
        // default to v21 graph; trim any trailing slash
        'graph'      => rtrim(env('FB_GRAPH', 'https://graph.facebook.com/v21.0'), '/'),

        // FALLBACKS: paste your real IDs/keys as the second parameter (like SMS)
        'page_id'    => env('FB_PAGE_ID', '177405513817704'),
        'token'      => env('FB_PAGE_TOKEN', 'EAAQjH4xVN0sBPu80pZC63xQLZAZA0BtxH3bnmd30gMv0JB6A0ZAuInN21ByJ8D9H2gf1nx4YZBMNzXW0ZChaNqZCLQYzMmOpjSSJJrRLCS3bHtgaNw46zXMriZAsZCFQJp9wLTTmP1TbN1evnGOyJQ5Y7pqB3ntoljDOIjFS1LQyEMnPZC3fhjm4LkVtW1W6Pu9rd7OPZBT9dKyXLNWaAD6ELTajT36ErU9u6At6SUZD'),
        'app_id'     => env('FB_APP_ID', '1164518312195915'),
        'app_secret' => env('FB_APP_SECRET', 'bb761960723f038121fcbfdaaa0c9394'),
    ],

    'trademe' => (function () {
        // cast sandbox flag reliably
        $sandbox = filter_var(env('TRADEME_SANDBOX', false), FILTER_VALIDATE_BOOLEAN);

        // FALLBACKS: paste your real key/secret; keep scopes sane if env missing
        $key    = env('TRADEME_CONSUMER_KEY', '53B8F9612073744D2798E6645D9046E9');
        $secret = env('TRADEME_CONSUMER_SECRET', '9BD0314CEB7C22EC10BA270480ACCE21');

        $scopesRaw = env('TRADEME_SCOPES', 'MyTradeMeRead,MyTradeMeWrite,ListingRead,ListingWrite');
        $scopes    = array_values(array_filter(array_map('trim', explode(',', (string) $scopesRaw))));

        $api = $sandbox ? 'https://api.tmsandbox.co.nz' : 'https://api.trademe.co.nz';
        $www = $sandbox ? 'https://www.tmsandbox.co.nz' : 'https://www.trademe.co.nz';

        return [
            'use_sandbox'   => $sandbox,
            'key'           => $key,
            'secret'        => $secret,
            'scopes'        => $scopes,

            'jobs_category' => env('TRADEME_JOBS_CATEGORY', '5180'),

            'api' => rtrim($api, '/'),
            'www' => rtrim($www, '/'),
        ];
    })(),

    'smseveryone' => [
        'base' => env('SMS_BASE', 'https://smseveryone.com/api'),
        'user' => env('SMS_USER', 'driverecruitment'),
        'pass' => env('SMS_PASS', 'Drive1!'),
        'from' => env('SMS_FROM', '2310'),
    ],
];
