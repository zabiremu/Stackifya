<?php



return [
    // Make sure your API routes match this path
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    // Explicitly list methods (include OPTIONS!)
    'allowed_methods' => ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],

    // Wildcard + credentials is invalid → list your origins explicitly
    'allowed_origins' => [
        'https://crm.driverecruitment.co.nz',
        'http://localhost:5173',   // dev
        '*'
    ],

    // or, if you have multiple subdomains you can use a pattern:
    // 'allowed_origins_patterns' => ['#^https://.*\.driverecruitment\.co\.nz$#'],

    'allowed_headers' => ['Authorization','Content-Type','X-Requested-With','Accept','Origin'],
    'exposed_headers' => ['Authorization'],
    'max_age' => 3600,
    'supports_credentials' => true,
];
