<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateFormRequest;
use App\Models\CreateFormSetting;
use App\Models\FormSubmission;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Carbon;

class FormController extends Controller
{
    use ApiResponse;

    public function getAllForm(Request $request)
    {
        try {
            $forms = CreateFormSetting::orderBy('created_at')->get();

            return $this->successResponse([
                'forms' => $forms
            ], 'Forms retrieved successfully', 200);

        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve forms: ' . $e->getMessage(), 500);
        }
    }

    public function getAllSubmission(Request $request)
    {
        try {
            $limit  = (int) $request->input('per_page', 15);
            $cursor = $request->input('next_cursor');

            $query = FormSubmission::query()->latest(); // ORDER BY created_at DESC

            if ($request->filled('form_id')) {
                $query->where('form_id', $request->input('form_id'));
            }

            $submissions = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

            return $this->successResponse([
                'submissions' => $submissions->items(),
                'next_cursor' => $submissions->nextCursor()?->encode(),
                'prev_cursor' => $submissions->previousCursor()?->encode(),
                'per_page'    => $limit,
                'has_more'    => $submissions->hasMorePages(),
            ], 'All submissions fetched!', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse([], 'something went wrong', 500);
        }
    }

    /* =========================================
       ✅ NEW: UNSEEN (INBOX) ENDPOINTS
    ==========================================*/

    public function unseenCount(Request $request)
    {
        try {
            $query = FormSubmission::query()->whereNull('seen_at');

            if ($request->filled('form_id')) {
                $query->where('form_id', $request->input('form_id'));
            }

            return $this->successResponse([
                'count' => $query->count(),
            ], 'Unseen contract submissions count', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse([], 'something went wrong', 500);
        }
    }

    public function unseenList(Request $request)
    {
        try {
            $limit  = (int) $request->input('per_page', 50);
            $cursor = $request->input('next_cursor');

            $query = FormSubmission::query()
                ->whereNull('seen_at')
                ->latest(); // newest first

            if ($request->filled('form_id')) {
                $query->where('form_id', $request->input('form_id'));
            }

            $submissions = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

            $items = collect($submissions->items())->map(function ($s) {
                $payload = is_array($s->payload) ? $s->payload : (json_decode((string) $s->payload, true) ?? []);
                return [
                    'id'           => $s->id,
                    'form_id'      => $s->form_id,
                    'submitted_at' => $s->created_at,
                    'name'         => $this->extractNameFromContractPayload($payload),
                ];
            })->values();

            return $this->successResponse([
                'items'       => $items,
                'next_cursor' => $submissions->nextCursor()?->encode(),
                'prev_cursor' => $submissions->previousCursor()?->encode(),
                'per_page'    => $limit,
                'has_more'    => $submissions->hasMorePages(),
            ], 'Unseen contract submissions fetched!', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse([], 'something went wrong', 500);
        }
    }

    public function markSeen($id)
    {
        try {
            $submission = FormSubmission::findOrFail($id);
            $submission->seen_at = Carbon::now();
            $submission->save();

            return $this->successResponse([
                'ok' => true
            ], 'Marked as seen', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse([], 'something went wrong', 500);
        }
    }

    private function extractNameFromContractPayload(array $p): string
    {
        // direct common keys
        foreach (['candidate_name', 'full_name', 'name'] as $k) {
            if (!empty($p[$k]) && is_string($p[$k])) {
                return trim($p[$k]);
            }
        }

        // first/middle/last
        $full = trim(implode(' ', array_filter([
            $p['first_name'] ?? null,
            $p['middle_name'] ?? null,
            $p['last_name'] ?? null,
        ])));
        if ($full !== '') return $full;

        // nested driver_profile (your contract payload often uses this)
        if (!empty($p['driver_profile']) && is_array($p['driver_profile'])) {
            $dp = $p['driver_profile'];

            foreach (['candidate_name', 'full_name', 'name'] as $k) {
                if (!empty($dp[$k]) && is_string($dp[$k])) {
                    return trim($dp[$k]);
                }
            }

            $full2 = trim(implode(' ', array_filter([
                $dp['first_name'] ?? null,
                $dp['middle_name'] ?? null,
                $dp['last_name'] ?? null,
            ])));
            if ($full2 !== '') return $full2;
        }

        return 'Unnamed';
    }

    /* =========================================
       PUBLIC FORM DETAIL (token)
    ==========================================*/

    public function formDetail(Request $request)
    {
        try {
            $setting = $this->validateFormToken($request);

            return $this->successResponse(
                $setting,
                'form setting fetched!',
                200
            );

        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), $e->getCode());
        }
    }

    // Token validation method
    public function validateFormToken(Request $request)
    {
        $token = $request->query('token');

        if (!$token) {
            throw new \Exception('Token is required!', 400);
        }

        $tokenExists = CreateFormSetting::where('unique_link', $token)->first();

        if (!$tokenExists) {
            throw new \Exception('Token is not valid!', 403);
        }

        return $tokenExists ?? null;
    }

    // Create form submission method
    public function createFormSubmission(Request $request)
    {
        $token = $request->query('token');
        $tokenExist = CreateFormSetting::where('unique_link', $token)->first();

        // Check if the token exists, otherwise throw an error
        if (!$tokenExist) {
            return $this->errorResponse([], 'Token is not valid!', 403);
        }

        $payload = $request->input('payload', []);
        if (!is_array($payload)) {
            $payload = json_decode((string) $payload, true) ?? [];
        }

        $disk = 'public';
        $basePath = 'submissions/' . $tokenExist->id;

        $saveBase64 = function (string $data, string $dir, ?string $suggestExt = null) use ($disk, $basePath) {
            if (!str_starts_with($data, 'data:')) return null;
            if (!preg_match('#^data:(.*?);base64,(.*)$#', $data, $m)) return null;
            $mime = $m[1] ?? 'application/octet-stream';
            $bin  = base64_decode($m[2], true);
            if ($bin === false) return null;
            $ext = $suggestExt ?: (explode('/', $mime)[1] ?? 'bin');
            $name = Str::uuid() . '.' . $ext;
            $path = $basePath . '/' . trim($dir, '/') . '/' . $name;
            Storage::disk($disk)->put($path, $bin);
            return $path; // relative path under public disk
        };

        $mapArray = function (&$arr, string $dir) use ($saveBase64) {
            if (!is_array($arr)) return;
            $out = [];
            foreach ($arr as $item) {
                $p = is_string($item) ? $saveBase64($item, $dir) : null;
                if ($p) $out[] = $p;
            }
            $arr = $out;
        };
        $mapOne = function (&$val, string $dir, ?string $ext = null) use ($saveBase64) {
            if (!is_string($val)) return;
            $p = $saveBase64($val, $dir, $ext);
            if ($p) $val = $p;
        };

        if (isset($payload['license_and_qualification']) && is_array($payload['license_and_qualification'])) {
            $sec =& $payload['license_and_qualification'];
            if (isset($sec['licences_upload'])) {
                $mapArray($sec['licences_upload'], 'ic_licences_upload');
            }
            if (isset($sec['insurance_upload'])) {
                $mapArray($sec['insurance_upload'], 'ic_insurance_upload');
            }
        }

        foreach (['independent_contractor','driver_check','tax_code_declaration','pre_employment_check','acceptance_and_signatory'] as $k) {
            if (isset($payload[$k]) && is_array($payload[$k]) && isset($payload[$k]['signature_image'])) {
                $mapOne($payload[$k]['signature_image'], 'signatures', 'png');
            }
        }

        if (isset($payload['driver_profile']['photos'])) {
            if (isset($payload['driver_profile']['photos']['front'])) {
                $mapOne($payload['driver_profile']['photos']['front'], 'driver_license_front', 'jpg');
            }
            if (isset($payload['driver_profile']['photos']['back'])) {
                $mapOne($payload['driver_profile']['photos']['back'], 'driver_license_back', 'jpg');
            }
        }

        $formSubmission = FormSubmission::create([
            'form_id' => $tokenExist->id,
            'payload' => $payload,
        ]);

        return $this->successResponse([
            'submission' => $formSubmission,
        ], 'Submission created', 201);
    }

    // Create form method
    public function createForm(CreateFormRequest $request)
    {
        try {
            $uniqueLink = Str::uuid()->toString();

            $form = CreateFormSetting::create([
                'title' => $request->title,
                'description' => $request->description,
                'sections' => $request->sections ?? [],
                'unique_link' => $uniqueLink,
            ]);

            return $this->successResponse([
                'form' => $form,
            ], 'Form created successfully', 201);

        } catch (\Exception $e) {
            return $this->errorResponse('Failed to create form: ' . $e->getMessage(), 500);
        }
    }

    // Delete form
    public function destroy($id)
    {
        try {
            $form = CreateFormSetting::find($id);
            if (!$form) {
                return $this->errorResponse('Form not found.', 404);
            }

            // Delete related submissions first (if no DB-level cascade)
            FormSubmission::where('form_id', $form->id)->delete();

            $form->delete();

            return $this->successResponse([], 'Form deleted successfully.', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to delete form: ' . $e->getMessage(), 500);
        }
    }
}
