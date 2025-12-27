<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use App\Models\Client;
use App\Traits\FileUpload;
use App\Traits\ApiResponse;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Reader\Exception as SpreadsheetException;
class ClientController extends Controller
{
    use ApiResponse, FileUpload;
    public function index(Request $request)
    {
        $limit = $request->input('per_page', 15);
        $cursor = $request->input('next_cursor');

        $query = Client::query()->with('roles', 'industry', 'documents');

        // Search functionality (only searches direct client fields)
        if ($request->has('search')) {
            $searchTerm = $request->input('search');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('company_name', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_name', 'like', "%$searchTerm%")
                    ->orWhere('secondary_contact_name', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_email', 'like', "%$searchTerm%")
                    ->orWhere('notes', 'like', "%$searchTerm%")
                    ->orWhere('website', 'like', "%$searchTerm%")
                    ->orWhere('class', 'like', "%$searchTerm%")
                    ->orWhere('active_rolls', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_name', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_phone', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_email', 'like', "%$searchTerm%")
                    ->orWhere('secondary_contact_area', 'like', "%$searchTerm%")
                    ->orWhere('secondary_contact_phone', 'like', "%$searchTerm%")
                    ->orWhere('secondary_contact_email', 'like', "%$searchTerm%")
                    ->orWhere('created_at', 'like', "%$searchTerm%")
                    ->orWhere('primary_contact_area', 'like', "%$searchTerm%");
            });
        }

        // STANDARD FILTERS (direct columns)
        $standardFilters = $request->only(['status', 'class', 'include_in_roster']);
        foreach ($standardFilters as $field => $value) {
            if (!is_null($value)) {
                if ($field === 'include_in_roster') {
                    $query->where($field, filter_var($value, FILTER_VALIDATE_BOOLEAN));
                } else {
                    $query->where($field, $value);
                }
            }
        }

        // RELATIONSHIP FILTERS (separated for clarity)

        // Industry filter (exact match)
        if ($request->filled('industry')) {
            $industryName = $request->input('industry');
            $query->whereHas('industry', function ($q) use ($industryName) {
                $q->where('name', $industryName); // exact match
                // For partial match: $q->where('name', 'like', "%$industryName%");
            });
        }

        // Role filter (exact match)
        if ($request->filled('role')) {
            // Note: using 'role' singular to match your filter
            $roleName = $request->input('role');
            $query->whereHas('roles', function ($q) use ($roleName) {
                $q->where('name', $roleName); // exact match
                // For partial match: $q->where('name', 'like', "%$roleName%");
            });
        }

        // DATE FILTERS
        if ($request->filled('last_contacted_from')) {
            $query->where('last_contacted', '>=', $request->input('last_contacted_from'));
        }
        if ($request->filled('last_contacted_to')) {
            $query->where('last_contacted', '<=', $request->input('last_contacted_to'));
        }

        // SORTING
        $sortField = $request->input('sort_by', 'id');
        $sortDir = $request->input('sort_dir', 'desc');
        $allowedSorts = ['company_name', 'status', 'last_contacted', 'next_contact_date', 'created_at', 'id'];
        $query->orderBy(in_array($sortField, $allowedSorts) ? $sortField : 'id', $sortDir);

        // Total BEFORE applying cursor window to ensure consistency across pages
        $totalCount = (clone $query)->toBase()->count();
        // PAGINATION
        $clients = $query->cursorPaginate($limit, ['*'], 'cursor', $cursor);

        return $this->successResponse(
            [
                'clients' => $clients->items(),
                'next_cursor' => $clients->nextCursor()?->encode(),
                'prev_cursor' => $clients->previousCursor()?->encode(),
                'per_page' => $limit,
                'has_more' => $clients->hasMorePages(),
                'total' => (int) $totalCount,
            ],
            'Clients fetched successfully',
            200,
        );
    }

    /**
     * Returns count for currently supplying (active) clients
     */
    public function stats(Request $request)
    {
        // exact value: "currently_supplying" (underscore)
        $base = Client::query();

        $currentlySupplying = (clone $base)
            ->whereNotNull('status')
            ->whereRaw("LOWER(TRIM(status)) = ?", ['currently_supplying'])
            ->count();

        $total = (clone $base)->count();

        return $this->successResponse([
            'currently_supplying' => (int) $currentlySupplying,
            'total_clients'       => (int) $total,
        ], 'Client stats fetched successfully', 200);
    }

    /**
     * Store a newly created client.
     */
    public function store(StoreClientRequest $request)
    {
        $validated = $request->validated();

        // attached_documents handled separately below
        unset($validated['attached_documents']);

        $roleIds = $validated['role_list_ids'] ?? [];
        unset($validated['role_list_ids']);

        $industryIds = $validated['industry_list_ids'] ?? [];
        unset($validated['industry_list_ids']);

        $client = Client::create($validated);

        if ($request->hasFile('attached_documents')) {
            foreach ($request->file('attached_documents') as $file) {
                $info = $this->uploadFile($file, 'clients/documents', $file->getClientOriginalName(), 'public');
                if ($info) {
                    $client->documents()->create([
                        'file_path' => $info['path'],
                        'original_name' => $info['original_name'],
                        'file_type' => $info['mime_type'],
                        'file_size' => $info['size'],
                    ]);
                }
            }
        }

        // Attach roles if provided
        if (!empty($roleIds)) {
            $client->roles()->sync($roleIds);
        }

        if (!empty($industryIds)) {
            $client->industry()->sync($industryIds);
        }

        // Handle multiple attached documents
        if ($request->hasFile('attached_documents')) {
            foreach ($request->file('attached_documents') as $file) {
                $fileInfo = $this->uploadFile($file, 'clients/documents', $file->getClientOriginalName(), 'public');

                if ($fileInfo) {
                    $client->documents()->create([
                        'file_path'     => $fileInfo['path'],
                        'original_name' => $fileInfo['original_name'],
                        'file_type'     => $fileInfo['mime_type'],
                        'file_size'     => $fileInfo['size'],
                    ]);
                }
            }
        }

        return $this->successResponse($client->load(['roles', 'industry']), 'Client successfully created', 201);
    }

    /**
     * Display the specified client.
     */
    public function show($id)
    {
        try {
            $client = Client::with(['roles', 'industry','jobs.candidates','documents'])->findOrFail($id);
            return $this->successResponse($client, 'Client data successfully fetched!', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'Client not found', 404);
        }
    }

    /**
     * Update the specified client.
     */
    public function update(UpdateClientRequest $request, $id)
    {
        try {
            $client = Client::findOrFail($id);
            $validated = $request->validated();
            unset($validated['attached_documents']);

            // Extract and unset role_list_ids and industry_list_ids
            $roleIds = $validated['role_list_ids'] ?? [];
            unset($validated['role_list_ids']);

            $industryIds = $validated['industry_list_ids'] ?? [];
            unset($validated['industry_list_ids']);

            // Prevent updating company_name
            unset($validated['company_name']);

            $client->update($validated);

            if (!empty($roleIds)) {
                $client->roles()->sync($roleIds);
            }

            if (!empty($industryIds)) {
                $client->industry()->sync($industryIds);
            }

            if ($request->has('deleted_document_ids')) {
                $ids = $request->input('deleted_document_ids');
                if (is_array($ids)) {
                    foreach ($ids as $docId) {
                        $doc = $client->documents()->find($docId);
                        if ($doc) {
                            $this->deleteFile($doc->file_path);
                            $doc->delete();
                        }
                    }
                }
            }

            if ($request->hasFile('attached_documents')) {
                foreach ($request->file('attached_documents') as $file) {
                    $baseName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
                    $existing = $client->documents()->where('original_name', $baseName)->first();
                    $fileInfo = $this->uploadFile($file, 'clients/documents', $file->getClientOriginalName(), 'public');
                    if ($fileInfo) {
                        if ($existing) {
                            $this->deleteFile($existing->file_path);
                            $existing->update([
                                'file_path' => $fileInfo['path'],
                                'file_type' => $fileInfo['mime_type'],
                                'file_size' => $fileInfo['size'],
                            ]);
                        } else {
                            $client->documents()->create([
                                'file_path'     => $fileInfo['path'],
                                'original_name' => $fileInfo['original_name'],
                                'file_type'     => $fileInfo['mime_type'],
                                'file_size'     => $fileInfo['size'],
                            ]);
                        }
                    }
                }
            }

            return $this->successResponse($client->load(['roles', 'industry', 'documents']), 'Client successfully updated', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'Client not found', 404);
        }
    }

    /**
     * Remove the specified client.
     */
    public function destroy($id)
    {
        try {
            $client = Client::findOrFail($id);

            $client->delete();
            return $this->successResponse(null, 'Client successfully deleted', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'Client not found', 404);
        }
    }

    public function bulkImportStore(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,xlsx,xls',
            'duplicate_handling' => 'sometimes|in:skip,error,update', // New option
        ]);

        if (!$request->hasFile('file')) {
            return $this->errorResponse([], 'Missing file', 422);
        }

        try {
            $startTime = microtime(true);
            $file = $request->file('file');
            $extension = strtolower($file->getClientOriginalExtension());
            $duplicateHandling = $request->input('duplicate_handling', 'skip');

            // Initialize counters
            $totalClients = 0;
            $totalIndustryPivots = 0;
            $totalRolePivots = 0;
            $duplicateCount = 0;
            $updatedCount = 0;

            // Get mappings with caching
            $industryMap = Cache::remember('client_industry_map', now()->addHour(), function () {
                return DB::table('client_industry_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
            });

            $roleMap = Cache::remember('client_role_map', now()->addHour(), function () {
                return DB::table('client_role_lists')->pluck('id', 'name')->mapWithKeys(fn($id, $name) => [strtoupper($name) => $id])->toArray();
            });

            $now = now();
            $yesNoMap = ['YES' => 1, 'NO' => 0];

            DB::beginTransaction();

            if ($extension === 'csv') {
                // Process CSV file
                $fileHandle = fopen($file->getRealPath(), 'r');
                $headers = array_map('trim', fgetcsv($fileHandle));

                $chunkSize = 500;
                $chunk = [];

                while (($row = fgetcsv($fileHandle)) !== false) {
                    $rowData = array_combine($headers, $row);
                    $client = $this->prepareClientData($rowData, $now, $yesNoMap);

                    $chunk[] = ['data' => $client, 'original' => $rowData];
                    $totalClients++;

                    if (count($chunk) >= $chunkSize) {
                        $this->processClientChunk($chunk, $headers, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots, $duplicateCount, $updatedCount, $duplicateHandling);
                        $chunk = [];
                    }
                }

                if (!empty($chunk)) {
                    $this->processClientChunk($chunk, $headers, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots, $duplicateCount, $updatedCount, $duplicateHandling);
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
                        $client = $this->prepareClientData($rowData, $now, $yesNoMap);

                        $chunk[] = ['data' => $client, 'original' => $rowData];
                        $totalClients++;

                        if (count($chunk) >= $chunkSize) {
                            $this->processClientChunk($chunk, $headers, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots, $duplicateCount, $updatedCount, $duplicateHandling);
                            $chunk = [];
                        }
                    }

                    if (!empty($chunk)) {
                        $this->processClientChunk($chunk, $headers, $industryMap, $roleMap, $now, $totalIndustryPivots, $totalRolePivots, $duplicateCount, $updatedCount, $duplicateHandling);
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
                    'total_records' => $totalClients,
                    'imported' => $totalClients - $duplicateCount,
                    'duplicates' => $duplicateCount,
                    'updated' => $updatedCount,
                    'industry_pivots' => $totalIndustryPivots,
                    'role_pivots' => $totalRolePivots,
                    'performance' => [
                        'execution_time' => $executionTime . ' seconds',
                        'memory_usage' => $memoryUsage . ' MB',
                        'file_type' => $extension,
                    ],
                ],
                'Bulk import completed',
                200,
            );
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->errorResponse(
                [
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString(),
                ],
                $e->getMessage(),
                500,
            );
        }
    }

    protected function processClientChunk(array $chunk, array $headers, array $industryMap, array $roleMap, $now, int &$totalIndustryPivots, int &$totalRolePivots, int &$duplicateCount, int &$updatedCount, string $duplicateHandling = 'skip'): void
    {
        $clientIds = [];
        $industryPivots = [];
        $rolePivots = [];
        $duplicateCompanies = [];

        foreach ($chunk as $item) {
            $client = $item['data'];
            $rowData = $item['original'];

            try {
                // Check for existing client
                $existingClient = DB::table('clients')->where('company_name', $client['company_name'])->first();

                if ($existingClient) {
                    if ($duplicateHandling === 'error') {
                        $duplicateCompanies[] = $client['company_name'];
                        continue;
                    }

                    if ($duplicateHandling === 'update') {
                        // Update existing record
                        DB::table('clients')->where('id', $existingClient->id)->update($client);

                        // Clear existing pivots
                        DB::table('pivot_client_industries')->where('client_id', $existingClient->id)->delete();

                        DB::table('pivot_client_roles')->where('client_id', $existingClient->id)->delete();

                        $clientId = $existingClient->id;
                        $updatedCount++;
                    } else {
                        // Default is 'skip'
                        $duplicateCount++;
                        continue;
                    }
                } else {
                    // Insert new record
                    $clientId = DB::table('clients')->insertGetId($client);
                }

                // Process industries
                if (!empty($rowData['industry'])) {
                    $industries = preg_split('/[#;,]+/', $rowData['industry']);
                    foreach ($industries as $industry) {
                        $name = strtoupper(trim($industry));
                        if (isset($industryMap[$name])) {
                            $industryPivots[] = [
                                'client_id' => $clientId,
                                'industry_list_id' => $industryMap[$name],
                                'created_at' => $now,
                                'updated_at' => $now,
                            ];
                        }
                    }
                }

                // Process roles
                if (!empty($rowData['roles'])) {
                    $roles = preg_split('/[#;,]+/', $rowData['roles']);
                    foreach ($roles as $role) {
                        $name = strtoupper(trim($role));
                        if (isset($roleMap[$name])) {
                            $rolePivots[] = [
                                'client_id' => $clientId,
                                'role_list_id' => $roleMap[$name],
                                'created_at' => $now,
                                'updated_at' => $now,
                            ];
                        }
                    }
                }
            } catch (\Exception $e) {
                \Log::warning("Failed to process client {$client['company_name']}: " . $e->getMessage());
                $duplicateCount++;
                continue;
            }
        }

        // Throw exception if duplicates found and handling is 'error'
        if ($duplicateHandling === 'error' && !empty($duplicateCompanies)) {
            throw new \Exception('Duplicate company names found: ' . implode(', ', array_unique($duplicateCompanies)));
        }

        // Batch insert pivots
        if (!empty($industryPivots)) {
            DB::table('pivot_client_industries')->insert($industryPivots);
            $totalIndustryPivots += count($industryPivots);
        }

        if (!empty($rolePivots)) {
            DB::table('pivot_client_roles')->insert($rolePivots);
            $totalRolePivots += count($rolePivots);
        }
    }

    protected function prepareClientData(array $rowData, $now, array $yesNoMap): array
    {
        if (empty($rowData['Company'])) {
            throw new \Exception('Company name is required for all client records');
        }
        $client = [
            'created_at' => $now,
            'updated_at' => $now,
            'company_name' => $rowData['Company'],
        ];

        $columnMappings = [
            'include_in_roster' => 'include_in_roster',
            'status' => 'status',
            'website' => 'website',
            'class' => 'class',
            'active_rolls' => 'active_rolls',
            'last_contacted' => 'last_contacted',
            'next_contact_date' => 'next_contact_date',
            'notes' => 'notes',
            'primary_contact_area' => 'primary_contact_area',
            'primary_contact_name' => 'primary_contact_name',
            'primary_contact_title' => 'primary_contact_title',
            'primary_contact_phone' => 'primary_contact_phone',
            'primary_contact_email' => 'primary_contact_email',
            'primary_contact_address' => 'primary_contact_address',
            'secondary_contact_area' => 'secondary_contact_area',
            'secondary_contact_name' => 'secondary_contact_name',
            'secondary_contact_title' => 'secondary_contact_title',
            'secondary_contact_phone' => 'secondary_contact_phone',
            'secondary_contact_email' => 'secondary_contact_email',
            'secondary_contact_address' => 'secondary_contact_address',
            'item_type' => 'item_type',
            'path' => 'path',
            'industry' => 'industry',
            'roles' => 'roles',
        ];

        foreach ($rowData as $key => $value) {
            $key = strtolower(trim($key));

            // Skip if not in our mappings or if it's a relationship field
            if (!isset($columnMappings[$key])) {
                continue;
            }

            $dbColumn = $columnMappings[$key];
            $value = trim($value ?? '');

            // Handle boolean fields
            if (in_array($dbColumn, ['include_in_roster', 'active_rolls'])) {
                $value = isset($yesNoMap[strtoupper($value)]) ? $yesNoMap[strtoupper($value)] : 0;
            }

            // Handle date fields
            if (in_array($dbColumn, ['last_contacted', 'next_contact_date']) && !empty($value)) {
                try {
                    $value = \Carbon\Carbon::createFromFormat('m/d/Y', $value)->format('Y-m-d');
                } catch (\Exception $e) {
                    $value = null;
                }
            }

            // Handle URL fields
            if ($dbColumn === 'website' && !empty($value) && !str_starts_with($value, 'http')) {
                $value = 'http://' . $value;
            }

            $client[$dbColumn] = $value === '' ? null : $value;
        }

        return $client;
    }


    public function getAllData(Request $request)
    {
        $clients = Client::with(['industries', 'roles'])->get();
        return response()->json($clients);
    }

}
