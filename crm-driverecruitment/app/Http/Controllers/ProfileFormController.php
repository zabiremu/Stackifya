<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateProfileRequest;
use App\Models\CreateProfileSetting;
use App\Models\CreateProfileSettingsPreset;
use App\Models\ProfileSubmission;
use App\Traits\ApiResponse;
use App\Traits\FileUpload;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;

class ProfileFormController extends Controller
{
    use ApiResponse, FileUpload;

    /** Human titles for legacy section ids → used to backfill schema */
    protected array $SECTION_LABELS = [
        'driver_profile'              => 'Driver Profile',
        'warehouse_profile'           => 'Warehouse Profile',
        'traffic_management'          => 'Traffic Management',
        'roller_operator'             => 'Roller Operator Competency',
        'dump_truck'                  => 'Dump Truck Operator Competency',
        'digger_excavator'            => 'Digger / Excavator Operator Competency',
        'construction_competency'     => 'Commercial / Residential Construction Competency',
        'foh_hospitality'             => 'Front of House (Hospitality)',
        'boh_hospitality'             => 'Back of House (Hospitality & Catering)',
        'welder_fabricator'           => 'Welder & Fabricator Competency',
        'cnc_operator'                => 'CNC Machine Operator Competency',
        'drain_layer'                 => 'Drain Layer Labourer',
        'concrete_labour'             => 'Concrete Skilled Labour',
        'cleaner_competency'          => 'Cleaner Competency',
    ];

    /* =========================================
       LISTS
    ==========================================*/
    public function getAllForm(Request $request)
    {
        try {
            $forms = CreateProfileSetting::orderBy('created_at', 'asc')->get();
            return $this->successResponse(['forms' => $forms], 'Forms retrieved successfully', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to retrieve forms: ' . $e->getMessage(), 500);
        }
    }

    public function getAllSubmission(Request $request)
    {
        try {
            $limit  = (int) $request->input('per_page', 15);
            $cursor = $request->input('next_cursor');

            $query = ProfileSubmission::with(['candidate:id,profile_submission_id'])->latest('id');
            if ($request->filled('form_id')) {
                $query->where('profile_id', $request->input('form_id'));
            }
            if ($request->filled('profile_id')) {
                $query->where('profile_id', $request->input('profile_id'));
            }

            $submissions = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

            return $this->successResponse([
                'submissions'  => $submissions->items(),
                'next_cursor'  => $submissions->nextCursor()?->encode(),
                'prev_cursor'  => $submissions->previousCursor()?->encode(),
                'per_page'     => $limit,
                'has_more'     => $submissions->hasMorePages(),
            ], 'All submissions fetched!', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Something went wrong', 500);
        }
    }

    /* =========================================
       ✅ NEW: UNSEEN (INBOX) ENDPOINTS
    ==========================================*/

    public function unseenCount(Request $request)
    {
        try {
            $query = ProfileSubmission::query()->whereNull('seen_at');

            if ($request->filled('form_id')) {
                $query->where('profile_id', $request->input('form_id'));
            }
            if ($request->filled('profile_id')) {
                $query->where('profile_id', $request->input('profile_id'));
            }

            return $this->successResponse([
                'count' => $query->count(),
            ], 'Unseen profile submissions count', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse('Something went wrong', 500);
        }
    }

    public function unseenList(Request $request)
    {
        try {
            $limit  = (int) $request->input('per_page', 50);
            $cursor = $request->input('next_cursor');

            $query = ProfileSubmission::with(['candidate:id,profile_submission_id,name'])
                ->whereNull('seen_at')
                ->latest('id');

            if ($request->filled('form_id')) {
                $query->where('profile_id', $request->input('form_id'));
            }
            if ($request->filled('profile_id')) {
                $query->where('profile_id', $request->input('profile_id'));
            }

            $submissions = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

            $items = collect($submissions->items())->map(function ($s) {
                $p = is_array($s->payload) ? $s->payload : (json_decode((string) $s->payload, true) ?? []);

                $nameFromPayload = trim(implode(' ', array_filter([
                    $p['first_name'] ?? null,
                    $p['middle_name'] ?? null,
                    $p['last_name'] ?? null,
                ])));

                return [
                    'id'           => $s->id,
                    'profile_id'   => $s->profile_id,
                    'submitted_at' => $s->created_at,
                    'name'         => $s->candidate?->name ?: ($nameFromPayload ?: 'Unnamed'),
                ];
            })->values();

            return $this->successResponse([
                'items'       => $items,
                'next_cursor' => $submissions->nextCursor()?->encode(),
                'prev_cursor' => $submissions->previousCursor()?->encode(),
                'per_page'    => $limit,
                'has_more'    => $submissions->hasMorePages(),
            ], 'Unseen profile submissions fetched!', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse('Something went wrong', 500);
        }
    }

    public function markSeen($id)
    {
        try {
            $submission = ProfileSubmission::findOrFail($id);
            $submission->seen_at = Carbon::now();
            $submission->save();

            return $this->successResponse([
                'ok' => true
            ], 'Marked as seen', 200);

        } catch (\Throwable $e) {
            return $this->errorResponse('Something went wrong', 500);
        }
    }

    /* =========================================
       SCHEMA HELPERS
    ==========================================*/
    /** Build a minimal visual-builder schema from legacy sections[] */
    protected function defaultSchemaForSections(array $sections): array
    {
        $out = [];
        foreach ($sections as $secId) {
            $secId = (string) $secId;
            $title = $this->SECTION_LABELS[$secId] ?? ucwords(str_replace('_', ' ', $secId));
            $out[] = [
                'key'    => 'sec_' . $secId,
                'title'  => $title,
                'fields' => [], // start empty; admin can add via builder
            ];
        }
        return $out;
    }

    /** If schema is empty but legacy sections exist, attach backfilled schema. Optionally persist. */
    protected function ensureSchemaBackfilled(CreateProfileSetting $form, bool $persist = false): CreateProfileSetting
    {
        $hasSchema = is_array($form->schema) && !empty($form->schema);
        $hasLegacy = is_array($form->sections) && !empty($form->sections);

        if (!$hasSchema && $hasLegacy) {
            $schema = $this->defaultSchemaForSections($form->sections);
            $form->schema = $schema;
            if ($persist) {
                $form->save();
            }
        }
        return $form;
    }

    /** Flatten schema → list of fields (for file/checkbox detection) */
    protected function flattenSchema(array $schema): array
    {
        $fields = [];
        $walkFields = function (array $fieldsArr) use (&$fields, &$walkFields) {
            foreach ($fieldsArr as $f) {
                $fields[] = $f;
                if (in_array(($f['type'] ?? ''), ['checkbox', 'radio', 'select'], true)) {
                    foreach (($f['options'] ?? []) as $opt) {
                        if (!empty($opt['children']) && is_array($opt['children'])) {
                            $walkFields($opt['children']);
                        }
                    }
                }
            }
        };
        foreach ($schema as $section) {
            if (!empty($section['fields']) && is_array($section['fields'])) {
                $walkFields($section['fields']);
            }
        }
        return $fields;
    }

    protected function schemaKeysByType(array $schema, string $type): array
    {
        $flat = $this->flattenSchema($schema);
        $keys = [];
        foreach ($flat as $f) {
            if (($f['type'] ?? null) === $type && !empty($f['name'])) {
                $keys[] = $f['name'];
            }
        }
        return $keys;
    }

    /* =========================================
       PUBLIC FORM DETAIL (token)
    ==========================================*/
    public function formDetail(Request $request)
    {
        try {
            $setting = $this->validateFormToken($request);
            $setting = $this->ensureSchemaBackfilled($setting, false);
            return $this->successResponse($setting, 'Form setting fetched!', 200);
        } catch (\Throwable $e) {
            $code = is_int($e->getCode()) && $e->getCode() >= 400 ? $e->getCode() : 400;
            return $this->errorResponse($e->getMessage(), $code);
        }
    }

    protected function validateFormToken(Request $request): CreateProfileSetting
    {
        $token = $request->query('token') ?: $request->input('token');
        $id = $request->route('id') ?: ($request->query('id') ?: $request->input('id'));

        if ($token) {
            $form = CreateProfileSetting::where('unique_link', $token)->first();
            if (!$form) {
                throw new \Exception('Token is not valid!', 403);
            }
            return $form;
        }

        if ($id) {
            $form = CreateProfileSetting::find($id);
            if (!$form) {
                throw new \Exception('Form not found', 404);
            }
            return $form;
        }

        throw new \Exception('Token or id is required!', 400);
    }

    /* =========================================
       PUBLIC SUBMISSION
    ==========================================*/
    public function createFormSubmission(Request $request)
    {
        $form = $this->validateFormToken($request);
        $payload = $request->input('payload', []);
        if (!is_array($payload)) $payload = [];

        // Detect file & checkbox fields from schema (after backfill)
        $schema = is_array($form->schema) ? $form->schema : [];
        if (empty($schema) && is_array($form->sections) && !empty($form->sections)) {
            $schema = $this->defaultSchemaForSections($form->sections);
        }

        $fileKeys     = $this->schemaKeysByType($schema, 'file');
        $checkboxKeys = $this->schemaKeysByType($schema, 'checkbox');

        $disk     = 'public';
        $basePath = 'submissions/' . $form->id;

        $saveOne = function (string $key) use ($request, $disk, $basePath) {
            $file = $request->file('payload.' . $key);
            if (!$file) return null;
            return $file->store($basePath . '/' . $key, $disk);
        };
        $saveMany = function (string $key) use ($request, $disk, $basePath) {
            $files = $request->file('payload.' . $key);
            if (!$files || !is_array($files)) return [];
            $out = [];
            foreach ($files as $file) {
                if ($file) $out[] = $file->store($basePath . '/' . $key, $disk);
            }
            return $out;
        };

        foreach ($fileKeys as $k) {
            $isMultiple = false;
            foreach ($this->flattenSchema($schema) as $f) {
                if (($f['name'] ?? '') === $k && !empty($f['multiple'])) {
                    $isMultiple = true;
                    break;
                }
            }
            $payload[$k] = $isMultiple ? $saveMany($k) : $saveOne($k);
        }

        $payload = $this->normalizeCheckboxArrays($payload, $checkboxKeys);

        $submission = DB::transaction(function () use ($form, $payload) {
            return ProfileSubmission::create([
                'profile_id' => $form->id,
                'payload'    => $payload,
            ]);
        });

        return $this->successResponse(['submission' => $submission], 'Submission created', 201);
    }

    protected function normalizeCheckboxArrays(array $payload, array $keys): array
    {
        foreach ($keys as $key) {
            if (!array_key_exists($key, $payload)) continue;

            if (is_array($payload[$key])) {
                $payload[$key] = array_values(array_filter($payload[$key], static fn($v) => $v !== null && $v !== ''));
                continue;
            }

            if (is_string($payload[$key]) || is_numeric($payload[$key])) {
                $payload[$key] = [$payload[$key]];
                continue;
            }

            $payload[$key] = [];
        }
        return $payload;
    }

    /* =========================================
       ADMIN: CREATE / UPDATE / SHOW
    ==========================================*/
    public function createForm(CreateProfileRequest $request)
    {
        try {

            $uniqueLink = Str::uuid()->toString();

            // If schema not provided but sections are, seed schema from sections so builder shows immediately
            $schema = $request->input('schema');
            if (!is_array($schema)) {
                $sections = $request->input('sections', []);
                if (is_array($sections) && !empty($sections)) {
                    $schema = $this->defaultSchemaForSections($sections);
                } else {
                    $schema = null;
                }
            }

            $form = CreateProfileSetting::create([
                'title'       => $request->title,
                'description' => $request->description,
                'sections'    => $request->input('sections', []), // legacy, optional
                'schema'      => $schema ?? null,                  // NEW
                'unique_link' => $uniqueLink,
            ]);

            // Update or create presets for each section
            foreach ($schema as $section) {

                if (isset($section['key'])) {
                    $sectionKey = $section['key'];

                    // Check if preset exists for this section
                    $preset = CreateProfileSettingsPreset::where('sections', $sectionKey)->first();

                    if ($preset) {
                        // Update existing preset
                        $preset->update([
                            'schema' => is_string($section['fields'] ?? null)
                                ? $section['fields']
                                : json_encode($section['fields'] ?? [])
                        ]);
                    } else {
                        // Create new preset
                        CreateProfileSettingsPreset::create([
                            'sections' => $sectionKey,
                            'schema' => is_string($section['fields'] ?? null)
                                ? $section['fields']
                                : json_encode($section['fields'] ?? [])
                        ]);
                    }
                }
            }

            return $this->successResponse(['form' => $form], 'Form created successfully', 201);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to create form: ' . $e->getMessage(), 500);
        }
    }

    public function updateForm(Request $request, int $id)
    {
        try {
            $form = CreateProfileSetting::findOrFail($id);

            $data = [
                'title'       => $request->has('title')       ? $request->input('title')       : $form->title,
                'description' => $request->has('description') ? $request->input('description') : $form->description,
                'sections'    => $request->has('sections')    ? ($request->input('sections') ?? []) : $form->sections,
            ];

            if ($request->has('schema')) {
                $data['schema'] = $request->input('schema') ?? null;
            } elseif (empty($form->schema) && !empty($data['sections'])) {
                // if we still have no schema, seed it from (new) sections
                $data['schema'] = $this->defaultSchemaForSections($data['sections']);
            }

            $form->update($data);

            return $this->successResponse(['form' => $form], 'Form updated successfully', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to update form: ' . $e->getMessage(), 500);
        }
    }

    /** Schema-only update used by the visual builder */
    public function updateFormSchema(Request $request, int $id)
    {
        try {
            $form = CreateProfileSetting::findOrFail($id);

            // Accept multiple shapes: schema (array), schema (JSON string), or { schema: [...]} / { sections: [...] }
            $schema = $request->input('schema');
            if ($schema === null) {
                $all = $request->all();
                if (is_array($all)) {
                    if (isset($all['sections']) && is_array($all['sections'])) {
                        $schema = $all['sections'];
                    } elseif (isset($all['schema']) && is_array($all['schema'])) {
                        $schema = $all['schema'];
                    }
                }
            }

            if (is_string($schema)) {
                $decoded = json_decode($schema, true);
                if (json_last_error() === JSON_ERROR_NONE) $schema = $decoded;
            }
            // If we got an associative array with 'schema' or 'sections' keys, unwrap it
            if (is_array($schema) && isset($schema['sections']) && is_array($schema['sections'])) {
                $schema = $schema['sections'];
            } elseif (is_array($schema) && isset($schema['schema']) && is_array($schema['schema'])) {
                $schema = $schema['schema'];
            }
            if (!is_array($schema)) {
                return $this->errorResponse('`schema` must be an array of sections', 422);
            }

            // Extract all section keys from schema
            $sectionKeys = [];
            foreach ($schema as $section) {
                if (isset($section['key'])) {
                    $sectionKeys[] = $section['key'];
                }
            }
            $form->update([
                'schema' => $schema,
                'sections' => $sectionKeys, // Update sections array with keys from schema
            ]);


            // Update or create presets for each section
            foreach ($schema as $section) {

                if (isset($section['key'])) {
                    $sectionKey = $section['key'];

                    // Check if preset exists for this section
                    $preset = CreateProfileSettingsPreset::where('sections', $sectionKey)->first();

                    if ($preset) {
                        // Update existing preset
                        $preset->update([
                            'schema' => $section['fields'] ?? []
                        ]);
                    } else {
                        $jsonSchema = json_encode($section['fields'] ?? []);
                        // Create new preset
                        CreateProfileSettingsPreset::create([
                            'sections' => $sectionKey,
                            'schema' => $jsonSchema
                        ]);
                    }
                }
            }

            return $this->successResponse(['form' => $form], 'Schema updated', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to update schema: ' . $e->getMessage(), 500);
        }
    }

    /** Admin: fetch one form by id (builder loads this) */
    public function show($id)
    {
        try {
            $form = CreateProfileSetting::findOrFail($id);
            // ensure admin always gets a schema (backfill but don't force-write)
            $form = $this->ensureSchemaBackfilled($form, false);
            return $this->successResponse($form, 'Form fetched', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Form not found', 404);
        }
    }

    /** Optional: alternate schema update that can also update title/description */
    public function updateSchema(Request $request, $id)
    {
        $form = CreateProfileSetting::findOrFail($id);

        $schema = $request->input('schema');
        if (!is_array($schema)) {
            return $this->errorResponse('schema must be an array of sections', 422);
        }

        $form->schema = $schema;
        if ($request->filled('title'))       $form->title       = (string) $request->input('title');
        if ($request->filled('description')) $form->description = (string) $request->input('description');

        $form->save();

        return $this->successResponse(['form' => $form], 'Schema updated', 200);
    }

    /**
     * Update a profile submission
     */
    public function updateSubmission(Request $request, int $id)
    {
        try {
            $submission = ProfileSubmission::findOrFail($id);

            $payload = $request->input('payload', []);
            if (!is_array($payload)) {
                $payload = [];
            }

            // Get the form to access schema for file handling
            $form = CreateProfileSetting::find($submission->profile_id);
            if (!$form) {
                return $this->errorResponse('Associated form not found', 404);
            }

            // Build schema
            $schema = is_array($form->schema) ? $form->schema : [];
            if (empty($schema) && is_array($form->sections) && !empty($form->sections)) {
                $schema = $this->defaultSchemaForSections($form->sections);
            }

            $fileKeys     = $this->schemaKeysByType($schema, 'file');
            $checkboxKeys = $this->schemaKeysByType($schema, 'checkbox');

            $disk     = 'public';
            $basePath = 'submissions/' . $form->id;

            // Merge existing payload with new data
            $existingPayload = is_array($submission->payload) ? $submission->payload : [];
            $payload = array_merge($existingPayload, $payload);

            // Handle file uploads
            $saveOne = function (string $key) use ($request, $disk, $basePath) {
                $file = $request->file('payload.' . $key);
                if (!$file) return null;
                return $file->store($basePath . '/' . $key, $disk);
            };

            $saveMany = function (string $key) use ($request, $disk, $basePath) {
                $files = $request->file('payload.' . $key);
                if (!$files || !is_array($files)) return [];
                $out = [];
                foreach ($files as $file) {
                    if ($file) $out[] = $file->store($basePath . '/' . $key, $disk);
                }
                return $out;
            };

            foreach ($fileKeys as $k) {
                $isMultiple = false;
                foreach ($this->flattenSchema($schema) as $f) {
                    if (($f['name'] ?? '') === $k && !empty($f['multiple'])) {
                        $isMultiple = true;
                        break;
                    }
                }

                if ($request->hasFile('payload.' . $k)) {
                    $payload[$k] = $isMultiple ? $saveMany($k) : $saveOne($k);
                }
            }

            // Normalize checkbox arrays
            $payload = $this->normalizeCheckboxArrays($payload, $checkboxKeys);

            // Update submission
            $submission->update(['payload' => $payload]);

            return $this->successResponse(['submission' => $submission], 'Submission updated successfully', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to update submission: ' . $e->getMessage(), 500);
        }
    }

    public function showSubmission($id)
    {
        try {
            $form = CreateProfileSetting::where('id', $id)->first();
            // ensure admin always gets a schema (backfill but don't force-write)
            $form = $this->ensureSchemaBackfilled($form, false);
            return $this->successResponse($form, 'Form fetched', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Form not found', 404);
        }
    }

    /**
     * Delete a profile submission
     */
    public function destory(Request $request, int $id)
    {
        try {
            $submission = CreateProfileSetting::findOrFail($id);
            $submission->delete();
            return $this->successResponse(['submission' => $submission], 'Submission deleted successfully', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to delete submission: ' . $e->getMessage(), 500);
        }
    }

    public function schemaForSections()
    {
        try {
            $predefinedSchema = CreateProfileSettingsPreset::get();
            return $this->successResponse($predefinedSchema, 'Schema fetched successfully', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Schema not found', 404);
        }
    }

    /**
     * Delete a preset section by its `sections` key
     */
    public function deleteSectionPreset(string $section)
    {
        try {
            $deleted = CreateProfileSettingsPreset::where('sections', $section)->delete();
            if ($deleted) {
                return $this->successResponse(null, 'Section deleted successfully', 200);
            }
            return $this->errorResponse('Section not found', 404);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to delete section: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update preset schema for a section key
     */
    public function updateSectionPreset(Request $request, string $section)
    {
        try {
            $schema = $request->input('schema');
            if (is_string($schema)) {
                $decoded = json_decode($schema, true);
                $schema = $decoded ?? [];
            }
            if (!is_array($schema)) {
                return $this->errorResponse('Invalid schema payload', 422);
            }

            $preset = CreateProfileSettingsPreset::where('sections', $section)->first();
            if (!$preset) {
                return $this->errorResponse('Section not found', 404);
            }
            $preset->schema = json_encode($schema);
            $preset->save();

            return $this->successResponse(['section' => $preset], 'Section schema updated', 200);
        } catch (\Throwable $e) {
            return $this->errorResponse('Failed to update section: ' . $e->getMessage(), 500);
        }
    }
}
