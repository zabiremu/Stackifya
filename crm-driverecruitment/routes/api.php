<?php

use App\Http\Controllers\CandidateController;
use App\Http\Controllers\CandidateIndustryController;
use App\Http\Controllers\CandidateRoleController;
use App\Http\Controllers\CandidateClassController;
use App\Http\Controllers\CandidateAreaController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\QuickResponseController;
use App\Http\Controllers\FormController;
use App\Http\Controllers\FormSectionController;
use App\Http\Controllers\IndustryRoleController;
use App\Http\Controllers\JobPostController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileFormController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WebhookController;
use App\Http\Controllers\SmsController;
use App\Http\Controllers\EmailController;
use App\Http\Controllers\CalendarEventController;
use App\Http\Controllers\EventCategoryController;
use App\Http\Controllers\EventExternalOrganizerController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;
use PhpOffice\PhpSpreadsheet\IOFactory;
use App\Http\Controllers\Admin\UserApprovalController;
use App\Http\Controllers\FormLinkController;
use App\Http\Controllers\Integrations\TradeMeController;
use App\Http\Controllers\ShopifyController;

// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

Route::group(['prefix' => 'authentication'], function () {
    Route::post('register', [UserController::class, 'register']);
    Route::post('login', [UserController::class, 'login']);

    Route::post('reset-password', [UserController::class, 'resetPassword']);
    Route::post('resend-link', [UserController::class, 'sendResetLink']);
    Route::post('resend-email-verification', [UserController::class, 'resendVerificationEmail']);
    Route::get('verification-status', [UserController::class, 'checkVerificationStatus']);

    Route::middleware(['auth:sanctum'])->group(function () {
        Route::post('logout', [UserController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum'])->get('/me', function (Request $request) {
    $user = $request->user();

    return [
        'id'          => $user->id,
        'name'        => $user->name,
        'email'       => $user->email,
        'phone'       => $user->phone,
        'avatar'      => $user->avatar,
        'is_admin'    => (bool) $user->is_admin
            || in_array(strtolower($user->email), array_map('strtolower', config('admin.emails', []))),
        'is_approved' => (bool) $user->is_approved,
    ];
});

Route::middleware(['auth:sanctum'])->get('/get-user-data', function (Request $request) {
    $user = $request->user();

    return response()->json(['data'=>$user]);
});

Route::middleware(['auth:sanctum'])->post('/me', [UserController::class, 'updateMe']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/form/send-email-link', [FormLinkController::class, 'sendEmailLink']);
    Route::post('/form/send-sms-link',   [FormLinkController::class, 'sendSmsLink']); // placeholder
});

// ─── Trade Me API (requires Sanctum) ─────────────────────────
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/integrations/trademe/status', [TradeMeController::class, 'status'])
        ->name('trademe.status');

    // was: Route::post('/integrations/trademe/connect-url', ...)
    Route::match(['GET','POST'], '/integrations/trademe/connect-url', [TradeMeController::class, 'connectUrl'])
        ->name('trademe.connect-url');

    Route::post('/integrations/trademe/jobs/{job}/publish', [TradeMeController::class, 'publishPosition'])
        ->name('trademe.jobs.publish');
});


Route::middleware(['auth:sanctum', 'approved'])->group(function () {

    // Job posts
    Route::prefix('job-post')->group(function () {
        Route::get('/stats', [JobPostController::class, 'stats']);
        Route::get('/', [JobPostController::class, 'index']);
        Route::get('/{id}', [JobPostController::class, 'show']);
        Route::post('/', [JobPostController::class, 'store']);
        Route::put('/{id}', [JobPostController::class, 'update']);
        Route::post('/{id}/action', [JobPostController::class, 'repostOrComplete']);
        Route::delete('/{id}', [JobPostController::class, 'destroy']);
    });

    // Forms
Route::prefix('form')->group(function () {
    Route::post('/create', [FormController::class, 'createForm']);
    Route::get('/get-all-form', [FormController::class, 'getAllForm']);
    Route::get('/get-all-submission', [FormController::class, 'getAllSubmission']);

    // ✅ NEW: unseen contracts inbox
    Route::get('/unseen-count', [FormController::class, 'unseenCount']);
    Route::get('/unseen', [FormController::class, 'unseenList']);
    Route::patch('/submission/{id}/seen', [FormController::class, 'markSeen']);

    Route::delete('/{id}', [FormController::class, 'destroy']);
});



    // Form Sections CRUD
    Route::prefix('form-sections')->group(function () {
        Route::get('/', [FormSectionController::class, 'index']);
        Route::post('/', [FormSectionController::class, 'store']);
        Route::get('/{id}', [FormSectionController::class, 'show']);
        Route::put('/{id}', [FormSectionController::class, 'update']);
        Route::delete('/{id}', [FormSectionController::class, 'destroy']);
    });

    // New candidate profile forms
Route::prefix('new-candidate-profile')->group(function () {
    // List
    Route::post('/create', [ProfileFormController::class, 'createForm']);
    Route::get('/get-all-form', [ProfileFormController::class, 'getAllForm']);
    Route::get('/get-all-submission', [ProfileFormController::class, 'getAllSubmission']);

    // ✅ NEW: unseen profiles inbox
    Route::get('/unseen-count', [ProfileFormController::class, 'unseenCount']);
    Route::get('/unseen', [ProfileFormController::class, 'unseenList']);
    Route::patch('/submission/{id}/seen', [ProfileFormController::class, 'markSeen']);

    // Schema
    Route::get('/get-default-schema', [ProfileFormController::class, 'schemaForSections']);

    // By ID
    Route::get('/{id}', [ProfileFormController::class, 'show']);
    Route::get('/submission/{id}', [ProfileFormController::class, 'showSubmission']);

    // Update schema
    Route::put('/{id}/schema', [ProfileFormController::class, 'updateFormSchema']);

    // Update submission - POST with _method=PUT for multipart/form-data support
    Route::post('/submission/{id}', [ProfileFormController::class, 'updateSubmission']);
    Route::get('/delete/{id}', [ProfileFormController::class, 'destory']);
});
    // Clients
    Route::prefix('client')->group(function () {
        Route::get('/stats', [ClientController::class, 'stats']);
        Route::get('/', [ClientController::class, 'index']);
        Route::post('/', [ClientController::class, 'store']);
        Route::get('/{id}', [ClientController::class, 'show']);
        Route::put('/{id}', [ClientController::class, 'update']);
        Route::delete('/{id}', [ClientController::class, 'destroy']);
        Route::post('/import-bulk', [ClientController::class, 'bulkImportStore']);
        Route::get('/all', [ClientController::class, 'getAllData']);
    });

    // Role / lookups
    Route::prefix('role-client')->group(function () {
        Route::get('/', [RoleController::class, 'index']);
        Route::post('/', [RoleController::class, 'store']);
    });

    Route::prefix('client-industry-list')->group(function () {
        Route::get('/', [CandidateIndustryController::class, 'index']);
        Route::post('/', [CandidateIndustryController::class, 'store']);
    });

    Route::prefix('candidate-class-list')->group(function () {
        Route::get('/', [CandidateClassController::class, 'index']);
        Route::post('/', [CandidateClassController::class, 'store']);
    });

    Route::prefix('candidate-area-list')->group(function () {
        Route::get('/', [CandidateAreaController::class, 'index']);
        Route::post('/', [CandidateAreaController::class, 'store']);
    });


    Route::prefix('candidate-role-list')->group(function () {
        Route::get('/', [CandidateRoleController::class, 'index']);
        Route::post('/', [CandidateRoleController::class, 'store']);
    });

    Route::prefix('industry-role-list')->group(function () {
        Route::get('/', [IndustryRoleController::class, 'index']);
        Route::post('/', [IndustryRoleController::class, 'store']);
    });

    // Candidates
    Route::prefix('candidate')->group(function () {
        Route::get('/follow-up-notify', [NotificationController::class, 'index']);
        Route::post('/follow-up-notifications/{id}/read', [NotificationController::class, 'markRead']);
        Route::get('/stats', [CandidateController::class, 'stats']);
        Route::get('/', [CandidateController::class, 'index']);
        Route::post('/', [CandidateController::class, 'store']);
        Route::post('/update/{id}', [CandidateController::class, 'update']);
        Route::delete('/{id}', [CandidateController::class, 'destroy']);
        Route::post('/import-bulk', [CandidateController::class, 'bulkImportStore']);
        Route::get('/{id}', [CandidateController::class, 'show']);
    });

    // Calendar Events
    Route::prefix('calendar')->group(function () {
        Route::get('/events/stats', [CalendarEventController::class, 'stats']);
        Route::get('/events', [CalendarEventController::class, 'index']);
        Route::post('/events', [CalendarEventController::class, 'store']);
        Route::get('/events/{id}', [CalendarEventController::class, 'show']);
        Route::put('/events/{id}', [CalendarEventController::class, 'update']);
        Route::delete('/events/{id}', [CalendarEventController::class, 'destroy']);

        Route::get('/categories', [EventCategoryController::class, 'index']);
        Route::post('/categories', [EventCategoryController::class, 'store']);
        Route::get('/categories/{id}', [EventCategoryController::class, 'show']);
        Route::put('/categories/{id}', [EventCategoryController::class, 'update']);
        Route::delete('/categories/{id}', [EventCategoryController::class, 'destroy']);

        Route::get('/events/{event}/external-organizers', [EventExternalOrganizerController::class, 'index']);
        Route::post('/events/{event}/external-organizers', [EventExternalOrganizerController::class, 'store']);
        Route::delete('/events/{event}/external-organizers/{id}', [EventExternalOrganizerController::class, 'destroy']);
    });

    // SMS Routes
    Route::prefix('sms')->group(function () {
        Route::get('/candidates', [SmsController::class, 'getCandidates']);
        Route::post('/send', [SmsController::class, 'send']);
        Route::post('/portal-url', [SmsController::class, 'getPortalUrl']);
    });

    // Email Routes
    Route::prefix('email')->group(function () {
        Route::get('/candidates', [EmailController::class, 'getCandidates']);
        Route::post('/send', [EmailController::class, 'send']);
        Route::post('/portal-url', [EmailController::class, 'getPortalUrl']);
    });

    // --- Admin-only user approvals (uses Gate 'manage-users') ---
    Route::middleware('can:manage-users')
        ->prefix('admin/users')
        ->group(function () {
            Route::get('pending',  [UserApprovalController::class, 'pending']);
            Route::get('approved', [UserApprovalController::class, 'approved']);  // <— this was missing
            Route::post('{user}/approve', [UserApprovalController::class, 'approve']);
            Route::post('{user}/revoke',  [UserApprovalController::class, 'revoke']);
            Route::delete('{user}',       [UserApprovalController::class, 'destroy']);
        });

});

// Public endpoints that shouldn’t require login
Route::post('/form-submission', [FormController::class, 'createFormSubmission']);
Route::get('/get-form-detail', [FormController::class, 'formDetail']);

Route::post('/profile-submission', [ProfileFormController::class, 'createFormSubmission']);
Route::get('/get-profile-detail', [ProfileFormController::class, 'formDetail']);
Route::get('/get-profile-detail/{id}', [ProfileFormController::class, 'formDetail']);

// CORS-friendly schema endpoint for frontend
Route::get('/new-candidate-profile/get-default-schema', [ProfileFormController::class, 'schemaForSections']);
Route::options('/new-candidate-profile/get-default-schema', function () {
    return response('', 204)
        ->header('Access-Control-Allow-Origin', '*')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Accept')
        ->header('Access-Control-Allow-Methods', 'GET, OPTIONS');
});

Route::delete('/new-candidate-profile/schema/{section}', [ProfileFormController::class, 'deleteSectionPreset']);
Route::options('/new-candidate-profile/schema/{section}', function () {
    return response('', 204)
        ->header('Access-Control-Allow-Origin', '*')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Accept')
        ->header('Access-Control-Allow-Methods', 'DELETE, PUT, OPTIONS');
});

Route::put('/new-candidate-profile/schema/{section}', [ProfileFormController::class, 'updateSectionPreset']);
// (OPTIONS handled above)

Route::get('/new-candidate-profile/presets', [ProfileFormController::class, 'presetList']);
Route::get('/new-candidate-profile/presets/{slug}', [ProfileFormController::class, 'presetDetail']);

// Email verification endpoints
Route::get('/email/verify/{id}/{hash}', [UserController::class, 'verifyEmail'])
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');

Route::post('/email/verification-notification', [UserController::class, 'resendVerificationEmail'])
    ->middleware(['auth:sanctum', 'throttle:6,1'])
    ->name('verification.send');


// Route::post('/generate-candidate-sql', function (Request $request) {
//     if (!$request->hasFile('file')) {
//         return response()->json(['error' => 'Missing file'], 422);
//     }

//     $file = $request->file('file');
//     $spreadsheet = IOFactory::load($file->getPathname());
//     $sheet = $spreadsheet->getSheetByName('query (4)') ?? $spreadsheet->getActiveSheet();
//     $data = $sheet->toArray(null, true, true, true);

//     $headers = array_map('trim', $data[1]);
//     unset($data[1]);

//     $industryMap = DB::table('candidate_industry_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
//     $roleMap = DB::table('candidate_role_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();

//     $candidateSql = [];
//     $pivotIndustrySql = [];
//     $pivotRoleSql = [];

//     $requiredBooleanFields = ['independent_contractor', 'opted_out_kiwisaver', 'moj', 'drug_screening'];
//     $yesNoMap = ['YES' => '1', 'NO' => '0'];
//     $nonNullableColumns = ['hourly_rate'];

//     // First: Reset auto-increment if needed (optional)
//     $candidateSql[] = "ALTER TABLE candidates AUTO_INCREMENT = 1;";

//     // Set initial timestamp (current time)
//     $baseTimestamp = time();
//     $daysToAdd = 0;

//     // Generate candidate inserts
//     foreach ($data as $index => $row) {
//         $assoc = array_combine(array_values($headers), array_values($row));
//         $columns = [];
//         $values = [];

//         // Add created_at and updated_at to columns
//         $columns[] = '`created_at`';
//         $columns[] = '`updated_at`';

//         // Create timestamp that increments by 1 day for each record
//         $currentTimestamp = $baseTimestamp + ($daysToAdd * 86400);
//         $mysqlDate = date('Y-m-d H:i:s', $currentTimestamp);
//         $values[] = "'$mysqlDate'";
//         $values[] = "'$mysqlDate'";

//         $daysToAdd++;

//         foreach ($assoc as $key => $val) {
//             $col = strtolower(str_replace([' ', '$', '?'], ['_', '', ''], $key));

//             if (in_array($col, ['roles', 'industry'])) continue;

//             $upper = strtoupper(trim((string) $val));
//             if (isset($yesNoMap[$upper])) {
//                 $val = $yesNoMap[$upper];
//             }

//             if (in_array($col, $requiredBooleanFields) && ($val === null || $val === '')) {
//                 $val = '0';
//             }

//             if (in_array($col, $nonNullableColumns) && ($val === null || $val === '')) {
//                 $val = '0';
//             }

//             if ($col === 'hourly_rate' && !is_numeric($val)) {
//                 $val = '0';
//             }

//             $columns[] = "`$col`";
//             $values[] = $val === null || $val === '' ? 'NULL' : "'" . str_replace("'", "''", $val) . "'";
//         }

//         $candidateSql[] = "INSERT INTO candidates (" . implode(', ', $columns) . ") VALUES (" . implode(', ', $values) . ");";
//     }

//     // Rest of your code remains the same...
//     // Generate pivot inserts using LAST_INSERT_ID() approach
//     foreach ($data as $index => $row) {
//         $assoc = array_combine(array_values($headers), array_values($row));
//         $candidateOffset = $index;

//         // PIVOT: Industries
//         if (!empty($assoc['industry'])) {
//             $industries = preg_split('/[#;,]+/', $assoc['industry']);
//             foreach ($industries as $industry) {
//                 $name = strtoupper(trim($industry));
//                 if (isset($industryMap[$name])) {
//                     $pivotIndustrySql[] = "INSERT INTO pivot_candidate_industries (candidate_id, industry_list_id) VALUES ((SELECT id FROM candidates ORDER BY id ASC LIMIT 1 OFFSET {$candidateOffset}), {$industryMap[$name]});";
//                 }
//             }
//         }

//         // PIVOT: Roles
//         if (!empty($assoc['Roles'])) {
//             $roles = preg_split('/[#;,]+/', $assoc['Roles']);
//             foreach ($roles as $role) {
//                 $name = strtoupper(trim($role));
//                 if (isset($roleMap[$name])) {
//                     $pivotRoleSql[] = "INSERT INTO pivot_candidate_roles (candidate_id, role_list_id) VALUES ((SELECT id FROM candidates ORDER BY id ASC LIMIT 1 OFFSET {$candidateOffset}), {$roleMap[$name]});";
//                 }
//             }
//         }
//     }

//     // Save files
//     Storage::put('public/candidate_insert.sql', implode("\n", $candidateSql));
//     Storage::put('public/pivot_candidate_industries.sql', implode("\n", $pivotIndustrySql));
//     Storage::put('public/pivot_candidate_roles.sql', implode("\n", $pivotRoleSql));

//     return response()->json([
//         'message' => 'SQL scripts generated.',
//         'candidate_sql' => asset('storage/candidate_insert.sql'),
//         'pivot_industry_sql' => asset('storage/pivot_candidate_industries.sql'),
//         'pivot_role_sql' => asset('storage/pivot_candidate_roles.sql'),
//     ]);
// });


// Route::post('/generate-client-sql', function (Request $request) {
//     if (!$request->hasFile('file')) {
//         return response()->json(['error' => 'Missing file'], 422);
//     }

//     $file = $request->file('file');
//     $spreadsheet = IOFactory::load($file->getPathname());
//     $sheet = $spreadsheet->getActiveSheet();
//     $data = $sheet->toArray(null, true, true, true);

//     $headers = array_map('trim', $data[1]);
//     unset($data[1]);

//     $industryMap = DB::table('candidate_industry_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
//     $roleMap = DB::table('client_role_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();

//     $clientSql = [];
//     $pivotIndustrySql = [];
//     $pivotRoleSql = [];

//     $clientSql[] = "ALTER TABLE clients AUTO_INCREMENT = 1;";

//     // Set initial timestamp (current time)
//     $baseTimestamp = time();
//     $daysToAdd = 0;

//     foreach ($data as $index => $row) {
//         $assoc = array_combine(array_values($headers), array_values($row));
//         $columns = [];
//         $values = [];

//         // Add created_at and updated_at to columns
//         $columns[] = '`created_at`';
//         $columns[] = '`updated_at`';

//         // Create timestamp that increments by 1 day for each record
//         $currentTimestamp = $baseTimestamp + ($daysToAdd * 86400);
//         $mysqlDate = date('Y-m-d H:i:s', $currentTimestamp);
//         $values[] = "'$mysqlDate'";
//         $values[] = "'$mysqlDate'";

//         $daysToAdd++;

//         foreach ($assoc as $key => $val) {
//             $col = strtolower(str_replace([' ', '$', '?'], ['_', '', ''], $key));

//             if (in_array($col, ['industry', 'roles'])) continue;

//             $columns[] = "`$col`";
//             $values[] = $val === null || $val === '' ? 'NULL' : "'" . str_replace("'", "''", $val) . "'";
//         }

//         $clientSql[] = "INSERT INTO clients (" . implode(', ', $columns) . ") VALUES (" . implode(', ', $values) . ");";
//     }

//     foreach ($data as $index => $row) {
//         $assoc = array_combine(array_values($headers), array_values($row));
//         $clientOffset = $index;

//         // Industry pivot
//         if (!empty($assoc['industry'])) {
//             $industries = preg_split('/[#;,]+/', $assoc['industry']);
//             foreach ($industries as $industry) {
//                 $name = strtoupper(trim($industry));
//                 if (isset($industryMap[$name])) {
//                     $pivotIndustrySql[] = "INSERT INTO pivot_client_industries (client_id, industry_list_id) VALUES ((SELECT id FROM clients ORDER BY id ASC LIMIT 1 OFFSET {$clientOffset}), {$industryMap[$name]});";
//                 }
//             }
//         }

//         // Role pivot
//         if (!empty($assoc['roles'])) {
//             $roles = preg_split('/[#;,]+/', $assoc['roles']);
//             foreach ($roles as $role) {
//                 $name = strtoupper(trim($role));
//                 if (isset($roleMap[$name])) {
//                     $pivotRoleSql[] = "INSERT INTO pivot_client_roles (client_id, role_list_id) VALUES ((SELECT id FROM clients ORDER BY id ASC LIMIT 1 OFFSET {$clientOffset}), {$roleMap[$name]});";
//                 }
//             }
//         }
//     }

//     Storage::put('public/client_insert.sql', implode("\n", $clientSql));
//     Storage::put('public/pivot_client_industries.sql', implode("\n", $pivotIndustrySql));
//     Storage::put('public/pivot_client_roles.sql', implode("\n", $pivotRoleSql));

//     return response()->json([
//         'message' => 'Client SQL scripts generated.',
//         'client_sql' => asset('storage/client_insert.sql'),
//         'pivot_industry_sql' => asset('storage/pivot_client_industries.sql'),
//         'pivot_role_sql' => asset('storage/pivot_client_roles.sql'),
//     ]);
// });


Route::get('/shopify', [ShopifyController::class, 'index']);

Route::get('/quick-responses', [QuickResponseController::class, 'index']);
Route::post('/quick-responses', [QuickResponseController::class, 'store']);


 Route::get('/delete-area', [CandidateAreaController::class, 'deleteArea']);
Route::get('/delete-role', [CandidateRoleController::class, 'deleteRole']);
Route::get('/delete-industry', [CandidateIndustryController::class, 'deleteIndustry']);
Route::get('/delete-class', [CandidateClassController::class, 'deleteClass']);
