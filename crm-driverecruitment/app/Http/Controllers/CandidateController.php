<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCandidateRequest;
use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateCandidateRequest;
use App\Models\Candidate;
use App\Traits\ApiResponse;
use App\Traits\FileUpload;
use App\Traits\ImageSaver;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Reader\Exception as SpreadsheetException;

class CandidateController extends Controller
{
    use ApiResponse, ImageSaver, FileUpload;

    public function index(Request $request)
    {
        $limit = $request->input('per_page', 15);
        $cursor = $request->input('next_cursor');

        $query = Candidate::query()->with('roles', 'industry', 'documents', 'areas', 'classes','jobs','profileSubmission',);

        // Search functionality (only for direct candidate fields)
        if ($request->has('search')) {
            $searchTerm = $request->input('search');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('name', 'like', '%' . $searchTerm . '%')
                    ->orWhere('phone', 'like', '%' . $searchTerm . '%')
                    ->orWhere('email', 'like', '%' . $searchTerm . '%')
                    // ->orWhere('class', 'like', '%' . $searchTerm . '%')
                    // ->orWhere('availability', 'like', '%' . $searchTerm . '%')
                    ->orWhere('created_at', 'like', '%' . $searchTerm . '%');
            });
        }

            if ($request->has('availability') && $request->input('availability') !== null) {
                $availability = $request->input('availability');
                $query->where('availability', $availability);
            }


        if ($request->filled('industry')) {
            $industryName = $request->input('industry');
            $query->whereHas('industry', function ($q) use ($industryName) {
                $q->where('name', $industryName); // exact match
                // For partial match: $q->where('name', 'like', "%$industryName%");
            });
        }
        if ($request->filled('role')) {
            // Note: using 'role' singular to match your filter
            $roleName = $request->input('role');
            $query->whereHas('roles', function ($q) use ($roleName) {
                $q->where('name', $roleName); // exact match
                // For partial match: $q->where('name', 'like', "%$roleName%");
            });
        }
        if ($request->filled('class')) {
            // Note: using 'class' singular to match your filter
            $className = $request->input('class');
            $query->whereHas('classes', function ($q) use ($className) {
                $q->where('name', $className); // exact match
                // For partial match: $q->where('name', 'like', "%$className%");
            });
        }
        if ($request->filled('area')) {
            // Note: using 'area' singular to match your filter
            $areaName = $request->input('area');
            $query->whereHas('areas', function ($q) use ($areaName) {
                $q->where('name', $areaName); // exact match
                // For partial match: $q->where('name', 'like', "%$areaName%");
            });
        }
        // Other filters
        if ($request->filled('include_in_roster')) {
            $include_in_roster = $request->input('include_in_roster');
            $query->where('include_in_roster', $include_in_roster);
        }

        // Sorting
        $sortField = $request->input('sort_by', 'id');
        $sortDirection = $request->input('sort_dir', 'desc');

        $allowedSortFields = ['name', 'status', 'last_contacted', 'next_contact_date', 'created_at', 'id'];
        $query->orderBy(in_array($sortField, $allowedSortFields) ? $sortField : 'id', $sortDirection);

        // Total BEFORE applying cursor window to ensure consistency across pages
        $totalCount = (clone $query)->toBase()->count();
        // Cursor Pagination
        $candidates = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

        return $this->successResponse(
            [
                'candidate' => $candidates->items(),
                'next_cursor' => $candidates->nextCursor()?->encode(),
                'prev_cursor' => $candidates->previousCursor()?->encode(),
                'per_page' => $limit,
                'has_more' => $candidates->hasMorePages(),
                'total' => (int) $totalCount,
            ],
            'Candidates fetched successfully',
            200,
        );
    }

    public function stats()
    {
        $row = DB::table('candidates')
            ->selectRaw("SUM(CASE WHEN LOWER(TRIM(include_in_roster)) = 'yes' THEN 1 ELSE 0 END) AS rostered")
            ->selectRaw("COUNT(*) AS total_candidates")
            ->first();

        return $this->successResponse([
            'rostered'         => (int)($row->rostered ?? 0),
            'total_candidates' => (int)($row->total_candidates ?? 0),
        ], 'OK', 200);
    }

    // public function store(StoreCandidateRequest $request)
    public function store(StoreCandidateRequest $request)
    {
        DB::beginTransaction();
        try {
            $validated = $request->validated();
            // Handle file uploads
            if ($request->hasFile('candidate_image')) {
                $validated['candidate_image'] = $this->saveImage($request->file('candidate_image'), 'candidates');
            }

            if ($request->hasFile('drivers_license')) {
                $validated['drivers_license'] = $this->saveImage($request->file('drivers_license'), 'candidates');
            }
            if ($request->hasFile('drivers_license_back')) {
                $validated['drivers_license_back'] = $this->saveImage($request->file('drivers_license_back'), 'candidates');
            }

            // Remove documents from validated data as they're handled separately
            unset($validated['attached_documents']);
            unset($validated['eligibility_to_work_evidence']);

            // Extract and unset pivot relation IDs
            $roleIds = $validated['role_list_ids'] ?? [];
            $areaIds = $validated['area_list_ids'] ?? [];
            $classIds = $validated['class_list_ids'] ?? [];
            $industryIds = $validated['industry_list_ids'] ?? [];
            unset($validated['role_list_ids'], $validated['class_list_ids'], $validated['area_list_ids'], $validated['industry_list_ids']);

            // Create the candidate record
            $candidate = Candidate::create($validated);

            // Handle multiple attached documents
            if ($request->hasFile('attached_documents')) {
                foreach ($request->file('attached_documents') as $file) {
                    $fileInfo = $this->uploadFile($file, 'candidates/documents', $file->getClientOriginalName(), 'public');

                    if ($fileInfo) {
                        $candidate->documents()->create([
                            'file_path' => $fileInfo['path'],
                            'original_name' => $fileInfo['original_name'],
                            'file_type' => $fileInfo['mime_type'],
                            'file_size' => $fileInfo['size'],
                        ]);
                    }
                }
            }

            // Handle eligibility to work evidence files
            if ($request->hasFile('eligibility_to_work_evidence')) {
                $eligibilityFiles = [];
                foreach ($request->file('eligibility_to_work_evidence') as $file) {
                    $fileInfo = $this->uploadFile($file, 'candidates/eligibility', $file->getClientOriginalName(), 'public');

                    if ($fileInfo) {
                        $eligibilityFiles[] = [
                            'path' => $fileInfo['path'],
                            'original_name' => $fileInfo['original_name'],
                            'mime_type' => $fileInfo['mime_type'],
                            'size' => $fileInfo['size'],
                        ];
                    }
                }
                if (!empty($eligibilityFiles)) {
                    $candidate->eligibility_to_work_evidence = json_encode($eligibilityFiles);
                    $candidate->save();
                }
            }

            $candidate->roles()->sync($roleIds);
            $candidate->classes()->sync($classIds);
            $candidate->areas()->sync($areaIds);
            $candidate->industry()->sync($industryIds);

            DB::commit();

            return $this->successResponse($candidate->load(['roles', 'industry', 'documents']), 'Candidate successfully created', 201);
        } catch (\Exception $e) {
            DB::rollBack();

            // Delete any uploaded files if transaction fails
            if (isset($validated['candidate_image'])) {
                $this->deleteFile($validated['candidate_image']);
            }
            if (isset($validated['drivers_license'])) {
                $this->deleteFile($validated['drivers_license']);
            }
            if (isset($validated['drivers_license_back'])) {
                $this->deleteFile($validated['drivers_license_back']);
            }
            \Log::error('Candidate creation failed: ' . $e->getMessage());

            return $this->errorResponse('Failed to create candidate. Please try again.', 500);
        }
    }
    public function show($id)
    {
        try {
            $candidate = Candidate::with(['classes', 'areas', 'roles', 'industry', 'documents', 'jobs.clients','profileSubmission'])->findOrFail($id);

            return $this->successResponse($candidate, 'candidate data successfully fetched!', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'candidate not found', 404);
        }
    }
public function update(UpdateCandidateRequest $request, $id)
{
    DB::beginTransaction();

    try {
        $candidate = Candidate::findOrFail($id);
        $validated = $request->validated();

        $oldFiles = [];

        // Only process image if a new file is provided and it's different from existing
        if ($request->hasFile('candidate_image') && !$this->isSameFile($request->file('candidate_image'), $candidate->candidate_image)) {
            $oldFiles['candidate_image'] = $candidate->candidate_image;
            $validated['candidate_image'] = $this->saveImage($request->file('candidate_image'), 'candidates');
        } else {
            unset($validated['candidate_image']);
        }

        if ($request->hasFile('drivers_license') && !$this->isSameFile($request->file('drivers_license'), $candidate->drivers_license)) {
            $oldFiles['drivers_license'] = $candidate->drivers_license;
            $validated['drivers_license'] = $this->saveImage($request->file('drivers_license'), 'candidates');
        } else {
            unset($validated['drivers_license']);
        }

        if ($request->hasFile('drivers_license_back') && !$this->isSameFile($request->file('drivers_license_back'), $candidate->drivers_license_back)) {
            $oldFiles['drivers_license_back'] = $candidate->drivers_license_back;
            $validated['drivers_license_back'] = $this->saveImage($request->file('drivers_license_back'), 'candidates');
        } else {
            unset($validated['drivers_license_back']);
        }

        unset($validated['attached_documents']);
        unset($validated['eligibility_to_work_evidence']);

        // Extract and unset pivot relation IDs
        $classIds = $validated['class_list_ids'] ?? [];
        $areaIds = $validated['area_list_ids'] ?? [];
        $roleIds = $validated['role_list_ids'] ?? [];
        $industryIds = $validated['industry_list_ids'] ?? [];
        unset($validated['role_list_ids'], $validated['class_list_ids'], $validated['area_list_ids'], $validated['industry_list_ids']);

        $candidate->update($validated);

        // Handle deleted documents
        if ($request->has('deleted_document_ids')) {
            $deletedDocumentIds = $request->input('deleted_document_ids');
            if (is_array($deletedDocumentIds)) {
                foreach ($deletedDocumentIds as $documentId) {
                    $document = $candidate->documents()->find($documentId);
                    if ($document) {
                        // Delete the file from storage
                        $this->deleteFile($document->file_path);
                        // Delete the database record
                        $document->delete();
                    }
                }
            }
        }

        if ($request->hasFile('attached_documents')) {
            foreach ($request->file('attached_documents') as $file) {
                $baseName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
                $existingDocument = $candidate->documents()->where('original_name', $baseName)->first();

                if (!$existingDocument || !$this->isSameFile($file, $existingDocument->file_path)) {
                    $fileInfo = $this->uploadFile($file, 'candidates/documents', $file->getClientOriginalName(), 'public');

                    if ($fileInfo) {
                        if ($existingDocument) {
                            $this->deleteFile($existingDocument->file_path);
                            $existingDocument->update([
                                'file_path' => $fileInfo['path'],
                                'file_type' => $fileInfo['mime_type'],
                                'file_size' => $fileInfo['size'],
                            ]);
                        } else {
                            $candidate->documents()->create([
                                'file_path' => $fileInfo['path'],
                                'original_name' => $fileInfo['original_name'],
                                'file_type' => $fileInfo['mime_type'],
                                'file_size' => $fileInfo['size'],
                            ]);
                        }
                    }
                }
            }
        }

        // Handle eligibility to work evidence files update
        $eligibilityFiles = [];

        // Get existing files if any
        if ($candidate->eligibility_to_work_evidence) {
            $existingFiles = json_decode($candidate->eligibility_to_work_evidence, true);
            if (is_array($existingFiles)) {
                $eligibilityFiles = $existingFiles;
            }
        }

        // Handle deleted eligibility documents
        if ($request->has('deleted_eligibility_indexes')) {
            $deletedIndexes = $request->input('deleted_eligibility_indexes');
            if (is_array($deletedIndexes)) {
                // Delete files from storage and remove from array
                foreach ($deletedIndexes as $index) {
                    if (isset($eligibilityFiles[$index])) {
                        // Delete the file from storage
                        $this->deleteFile($eligibilityFiles[$index]['path']);
                        // Remove from array
                        unset($eligibilityFiles[$index]);
                    }
                }
                // Re-index the array
                $eligibilityFiles = array_values($eligibilityFiles);
            }
        }

        // Handle new eligibility files
        if ($request->hasFile('eligibility_to_work_evidence')) {
            foreach ($request->file('eligibility_to_work_evidence') as $file) {
                $fileInfo = $this->uploadFile($file, 'candidates/eligibility', $file->getClientOriginalName(), 'public');

                if ($fileInfo) {
                    $eligibilityFiles[] = [
                        'path' => $fileInfo['path'],
                        'original_name' => $fileInfo['original_name'],
                        'mime_type' => $fileInfo['mime_type'],
                        'size' => $fileInfo['size'],
                    ];
                }
            }
        }

        // Update the eligibility field
        if (!empty($eligibilityFiles)) {
            $candidate->eligibility_to_work_evidence = json_encode($eligibilityFiles);
            $candidate->save();
        } elseif ($request->has('deleted_eligibility_indexes')) {
            // If all files were deleted, set to null or empty array
            $candidate->eligibility_to_work_evidence = null;
            $candidate->save();
        }

        // Sync pivot relations
        $candidate->roles()->sync($roleIds);
        $candidate->areas()->sync($areaIds);
        $candidate->classes()->sync($classIds);
        $candidate->industry()->sync($industryIds);

        DB::commit();

        // Delete old files only after successful update
        foreach ($oldFiles as $oldFile) {
            if ($oldFile) {
                $this->deleteFile($oldFile);
            }
        }

        return $this->successResponse($candidate->fresh()->load(['roles', 'industry', 'documents']), 'Candidate successfully updated', 200);
    } catch (\Exception $e) {
        DB::rollBack();

        // Delete any newly uploaded files if transaction fails
        if (isset($validated['candidate_image'])) {
            $this->deleteFile($validated['candidate_image']);
        }
        if (isset($validated['drivers_license'])) {
            $this->deleteFile($validated['drivers_license']);
        }
        if (isset($validated['drivers_license_back'])) {
            $this->deleteFile($validated['drivers_license_back']);
        }

        \Log::error('Candidate update failed: ' . $e->getMessage());

        return $this->errorResponse('Failed to update candidate. Please try again.', 500);
    }
}

/**
 * Check if the new file is the same as the existing one
 */
protected function isSameFile($newFile, $existingFilePath): bool
{
    if (!$existingFilePath) {
        return false;
    }

    // Compare file hashes
    $newFileHash = md5_file($newFile->getPathname());
    $existingFileHash = @md5_file(storage_path('app/public/' . ltrim($existingFilePath, '/')));

    return $newFileHash === $existingFileHash;
}
    public function destroy($id)
    {
        try {
            $client = Candidate::findOrFail($id);
            $client->delete();
            return $this->successResponse(null, 'candidate successfully deleted', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'candidate not found', 404);
        }
    }

    protected function formatArrayFieldToCommaSeparated($field): ?string
    {
        if (empty($field)) {
            return null;
        }

        // If already a simple string, return as-is (trimmed)
        if (is_string($field) && !str_starts_with(trim($field), '[')) {
            return trim($field);
        }

        // Handle JSON array format (like ["item1","item2"] or ["item1"])
        if (is_string($field) && str_starts_with(trim($field), '[') && str_ends_with(trim($field), ']')) {
            try {
                // Remove the outer brackets and quotes
                $cleanValue = trim($field, '[]"\'');

                // If there are still quotes inside (from original JSON), remove them
                $cleanValue = str_replace(['"', "'"], '', $cleanValue);

                return $cleanValue;
            } catch (\Exception $e) {
                // Fall through to return as string
            }
        }

        // If array, convert to comma-separated string
        if (is_array($field)) {
            // Remove empty values and trim each item
            $filtered = array_filter(array_map('trim', $field));
            return implode(',', $filtered);
        }

        // For any other case, convert to string and trim
        return trim((string) $field);
    }

    public function bulkImportStore(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,xlsx,xls',
        ]);

        if (!$request->hasFile('file')) {
            return $this->errorResponse([], 'Missing file', 422);
        }

        try {
            $startTime = microtime(true);
            $file = $request->file('file');
            $extension = strtolower($file->getClientOriginalExtension());

            // Initialize counters
            $totalCandidates = 0;
            $totalIndustryPivots = 0;
            $totalRolePivots = 0;

            // Get mappings with caching
            $industryMap = Cache::remember('industry_map', now()->addHour(), function () {
                return DB::table('candidate_industry_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
            });

            $roleMap = Cache::remember('role_map', now()->addHour(), function () {
                return DB::table('candidate_role_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
            });

            $now = now();
            $yesNoMap = [
                'YES' => 1,
                'NO' => 0,
                'Y' => 1,
                'N' => 0,
                'TRUE' => 1,
                'FALSE' => 0,
                '1' => 1,
                '0' => 0,
            ];

            $requiredBooleanFields = ['include_in_roster', 'independent_contractor', 'opted_out_kiwisaver', 'moj', 'drug_screening'];

            DB::beginTransaction();

            if ($extension === 'csv') {
                // Process CSV file
                $fileHandle = fopen($file->getRealPath(), 'r');
                $headers = array_map('trim', fgetcsv($fileHandle));

                $chunkSize = 500;
                $chunk = [];

                while (($row = fgetcsv($fileHandle)) !== false) {
                    $rowData = array_combine($headers, $row);
                    $preparedData = $this->prepareCandidateData($rowData, $now, $yesNoMap, $requiredBooleanFields);

                    $chunk[] = [
                        'candidate' => $preparedData['candidate_data'],
                        'industry' => $preparedData['industry_data'],
                        'roles' => $preparedData['roles_data'],
                    ];
                    $totalCandidates++;

                    if (count($chunk) >= $chunkSize) {
                        $this->processChunk($chunk, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots);
                        $chunk = [];
                    }
                }

                if (!empty($chunk)) {
                    $this->processChunk($chunk, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots);
                }

                fclose($fileHandle);
            } else {
                // Process Excel file (xlsx, xls)
                try {
                    $spreadsheet = IOFactory::load($file->getRealPath());
                    $sheet = $spreadsheet->getActiveSheet();
                    $rows = $sheet->toArray(null, true, true, true);

                    $headers = array_map('trim', array_shift($rows));
                    $chunkSize = 500;
                    $chunk = [];

                    foreach ($rows as $row) {
                        $rowData = array_combine($headers, $row);
                        $preparedData = $this->prepareCandidateData($rowData, $now, $yesNoMap, $requiredBooleanFields);

                        $chunk[] = [
                            'candidate' => $preparedData['candidate_data'],
                            'industry' => $preparedData['industry_data'],
                            'roles' => $preparedData['roles_data'],
                        ];
                        $totalCandidates++;

                        if (count($chunk) >= $chunkSize) {
                            $this->processChunk($chunk, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots);
                            $chunk = [];
                        }
                    }

                    if (!empty($chunk)) {
                        $this->processChunk($chunk, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots);
                    }
                } catch (SpreadsheetException $e) {
                    throw new \Exception('Failed to read Excel file: ' . $e->getMessage());
                }
            }

            DB::commit();

            $executionTime = round(microtime(true) - $startTime, 2);
            $memoryUsage = round(memory_get_peak_usage(true) / 1024 / 1024, 2);

            return $this->successResponse(
                [
                    'count' => $totalCandidates,
                    'industry_pivots' => $totalIndustryPivots,
                    'role_pivots' => $totalRolePivots,
                    'performance' => [
                        'execution_time' => $executionTime . ' seconds',
                        'memory_usage' => $memoryUsage . ' MB',
                        'file_type' => $extension,
                    ],
                ],
                'Candidates imported successfully',
                200,
            );
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->errorResponse(
                [
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString(),
                ],
                'Import failed',
                500,
            );
        }
    }

    protected function prepareCandidateData(array $rowData, $now, array $yesNoMap, array $requiredBooleanFields): array
    {
        $candidate = [
            'created_at' => $now,
            'updated_at' => $now,
        ];

        // Map CSV headers to database columns
        $columnMappings = [
            'Name' => 'name',
            'Include in roster' => 'include_in_roster',
            'Available' => 'availability',
            'Phone' => 'phone',
            'Email' => 'email',
            'Last contact' => 'last_contact',
            'Area' => 'area',
            'Class' => 'class',
            'Hourly rate $' => 'hourly_rate',
            'Independen contractor?' => 'independent_contractor',
            'opted out kiwisaver' => 'opted_out_kiwisaver',
            'MOJ' => 'moj',
            'Drug Screening' => 'drug_screening',
            'Notes' => 'notes',
            'Drivers license' => 'drivers_license',
            'Current Placement' => 'current_placement',
            'Item Type' => 'item_type',
            'Path' => 'path',
        ];

        foreach ($columnMappings as $csvHeader => $dbColumn) {
            if (!array_key_exists($csvHeader, $rowData)) {
                // Set default values for missing boolean fields
                if (in_array($dbColumn, $requiredBooleanFields)) {
                    $candidate[$dbColumn] = 0;
                }
                continue;
            }

            $value = $rowData[$csvHeader];

            // Special handling for Area and Class fields
            if ($dbColumn === 'area' || $dbColumn === 'class') {
                $candidate[$dbColumn] = $this->formatArrayFieldToCommaSeparated($value);

                continue;
            }

            // Convert all values to string first for consistent handling
            $value = is_array($value) ? implode(',', $value) : (string) $value;
            $value = trim($value);

            // Handle boolean fields
            if (in_array($dbColumn, $requiredBooleanFields)) {
                $upperValue = strtoupper($value);
                $candidate[$dbColumn] = isset($yesNoMap[$upperValue]) ? $yesNoMap[$upperValue] : 0;
                continue;
            }

            // Handle numeric fields
            if ($dbColumn === 'hourly_rate') {
                $candidate[$dbColumn] = is_numeric($value) ? $value : 0;
                continue;
            }

            // Handle date fields
            if ($dbColumn === 'last_contact' && !empty($value)) {
                try {
                    $candidate[$dbColumn] = \Carbon\Carbon::createFromFormat('m/d/Y', $value)->format('Y-m-d');
                } catch (\Exception $e) {
                    $candidate[$dbColumn] = null;
                }
                continue;
            }

            // Default handling for other fields
            $candidate[$dbColumn] = $value === '' ? null : $value;
        }

        // Extract industry and roles data separately (unchanged)
        $industryData = $rowData['Industry'] ?? null;
        $rolesData = $rowData['Roles'] ?? null;

        return [
            'candidate_data' => $candidate,
            'industry_data' => $industryData,
            'roles_data' => $rolesData,
        ];
    }

    /**
     * Convert array fields to comma-separated strings
     */

    protected function processChunk(array $chunk, array &$industryMap, array &$roleMap, $now, int &$totalIndustryPivots, int &$totalRolePivots): void
    {
        $candidateIds = [];

        // First insert all candidates
        foreach ($chunk as $item) {
            $candidateIds[] = DB::table('candidates')->insertGetId($item['candidate']);
        }

        $industryPivots = [];
        $rolePivots = [];

        // Then process relationships
        foreach ($chunk as $index => $item) {
            $candidateId = $candidateIds[$index];

            // Process industries
            if (!empty($item['industry'])) {
                $industries = $this->parseArrayField($item['industry']);
                foreach ($industries as $industry) {
                    $name = strtoupper(trim($industry));
                    if (!empty($name)) {
                        if (!isset($industryMap[$name])) {
                            $id = DB::table('candidate_industry_lists')->insertGetId([
                                'name' => ucwords(strtolower($name)),
                            ]);
                            $industryMap[$name] = $id;
                        }

                        $industryPivots[] = [
                            'candidate_id' => $candidateId,
                            'industry_list_id' => $industryMap[$name],
                        ];
                    }
                }
            }

            // Process roles
            if (!empty($item['roles'])) {
                $roles = $this->parseArrayField($item['roles']);
                foreach ($roles as $role) {
                    $name = strtoupper(trim($role));
                    if (!empty($name)) {
                        if (!isset($roleMap[$name])) {
                            $id = DB::table('candidate_role_lists')->insertGetId([
                                'name' => ucwords(strtolower($name)),
                            ]);
                            $roleMap[$name] = $id;
                        }

                        $rolePivots[] = [
                            'candidate_id' => $candidateId,
                            'role_list_id' => $roleMap[$name],
                        ];
                    }
                }
            }
        }

        // Batch insert pivots
        if (!empty($industryPivots)) {
            DB::table('pivot_candidate_industries')->insert($industryPivots);
            $totalIndustryPivots += count($industryPivots);
        }

        if (!empty($rolePivots)) {
            DB::table('pivot_candidate_roles')->insert($rolePivots);
            $totalRolePivots += count($rolePivots);
        }
    }

    /**
     * Parse a field that might be in array format (like ["item1","item2"]) or delimited string
     */
    protected function parseArrayField($field): array
    {
        // If the field is already an array, return it
        if (is_array($field)) {
            return $field;
        }

        // Handle JSON array format (like ["item1","item2"])
        if (str_starts_with(trim($field), '[') && str_ends_with(trim($field), ']')) {
            try {
                $decoded = json_decode($field, true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                    return $decoded;
                }
            } catch (\Exception $e) {
                // Fall through to delimiter parsing
            }
        }

        // Handle delimited strings (comma, semicolon, hash, or pipe separated)
        return preg_split('/[#;,|]+/', $field);
    }
}
