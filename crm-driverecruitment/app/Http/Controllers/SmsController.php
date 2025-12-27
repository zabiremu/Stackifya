<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class SmsController extends Controller
{
    use ApiResponse;
    /**
     * Get filtered candidates for SMS
     */
    public function getCandidates(Request $request)
    {
        try {
            $query = Candidate::query()
                ->select('id', 'name', 'phone', 'availability')
                ->with(['roles:id,name', 'industry:id,name', 'areas:id,name', 'classes:id,name']);

            // Search by name or phone
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%");
                });
            }

            // Filter by industry
            if ($request->filled('industry_id')) {
                $query->whereHas('industry', function ($q) use ($request) {
                    $q->where('candidate_industry_lists.id', $request->input('industry_id'));
                });
            }

            // Filter by role
            if ($request->filled('role_id')) {
                $query->whereHas('roles', function ($q) use ($request) {
                    $q->where('candidate_role_lists.id', $request->input('role_id'));
                });
            }

            // Filter by area
            if ($request->filled('area_id')) {
                $query->whereHas('areas', function ($q) use ($request) {
                    $q->where('candidate_area_lists.id', $request->input('area_id'));
                });
            }

            // Filter by class
            if ($request->filled('class_id')) {
                $query->whereHas('classes', function ($q) use ($request) {
                    $q->where('candidate_class_lists.id', $request->input('class_id'));
                });
            }

            // Filter by availability
            if ($request->filled('availability')) {
                $query->where('availability', $request->input('availability'));
            }

            // Filter by roster
            if ($request->filled('in_roster')) {
                $query->where('include_in_roster', $request->boolean('in_roster'));
            }

            // Filter by contractor
            if ($request->filled('contractor')) {
                $query->where('independent_contractor', $request->boolean('contractor'));
            }

            // Filter by has phone
            if ($request->filled('has_phone')) {
                if ($request->boolean('has_phone')) {
                    $query->whereNotNull('phone')->where('phone', '!=', '');
                }
            }

            // Order by most recent
            $query->orderBy('created_at', 'desc');

            // Paginate results
            $perPage = $request->input('per_page', 15);
            $candidates = $query->paginate($perPage);

            // Format the response
            $formattedCandidates = $candidates->map(function ($candidate) {
                return [
                    'id' => $candidate->id,
                    'name' => $candidate->name,
                    'phone' => $candidate->phone,
                    'availability' => $candidate->availability,
                    'industries' => $candidate->industry->pluck('name')->implode(', '),
                    'roles' => $candidate->roles->pluck('name')->implode(', '),
                    'areas' => $candidate->areas->pluck('name')->implode(', '),
                    'classes' => $candidate->classes->pluck('name')->implode(', '),
                ];
            });

            return $this->successResponse([
                'candidates' => $formattedCandidates,
                'total' => $candidates->total(),
                'per_page' => $candidates->perPage(),
                'current_page' => $candidates->currentPage(),
                'last_page' => $candidates->lastPage(),
                'from' => $candidates->firstItem(),
                'to' => $candidates->lastItem(),
            ], 'Candidates fetched successfully', 200);

        } catch (\Exception $e) {
            Log::error('SMS getCandidates error: ' . $e->getMessage());
            return $this->errorResponse('Failed to fetch candidates: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Send SMS to selected candidates
     */
    public function send(Request $request)
    {
        $request->validate([
            'numbers' => 'required|array|min:1',
            'numbers.*' => 'required|string',
            'message' => 'required|string|max:1000',
        ]);

        try {
            $numbers = $request->input('numbers');
            $message = $request->input('message');

            Log::info('SMS Send Request', [
                'received_numbers' => $numbers,
                'message_length' => strlen($message),
            ]);

            // Normalize phone numbers
            $msisdns = [];
            foreach ($numbers as $number) {
                $normalized = $this->normalizePhoneNumber($number);
                Log::info('Normalizing number', [
                    'original' => $number,
                    'normalized' => $normalized,
                    'length' => $normalized ? strlen($normalized) : 0,
                ]);

                if ($normalized) {
                    // Ensure the number is at least 10 digits (minimum for valid phone number)
                    if (strlen($normalized) >= 10) {
                        $msisdns[] = $normalized;
                    } else {
                        Log::warning('Phone number too short', ['number' => $number, 'normalized' => $normalized]);
                    }
                }
            }

            if (empty($msisdns)) {
                return $this->errorResponse('No valid phone numbers provided', 422);
            }

            // Remove duplicates
            $msisdns = array_unique($msisdns);

            // Get SMS credentials from environment
            $smsBase = rtrim(env('SMS_BASE', 'https://smseveryone.com/api'), '/');
            $smsUser = env('SMS_USER', 'driverecruitment');
            $smsPass = env('SMS_PASS', 'Drive1!');
            $smsFrom = env('SMS_FROM', '2310');

            // Log the normalized numbers for debugging
            Log::info('SMS Preparation', [
                'original_numbers' => $numbers,
                'normalized_numbers' => $msisdns,
                'count' => count($msisdns),
            ]);

            // Prepare payload
            $payload = [
                'Message' => $message,
                'Originator' => $smsFrom,
                'Destinations' => array_values($msisdns),
                'Action' => 'create',
            ];

            Log::info('SMS Payload', ['payload' => $payload]);

            // Send SMS via API
            $response = Http::withBasicAuth($smsUser, $smsPass)
                ->timeout(30)
                ->post($smsBase . '/campaign', $payload);

            if ($response->successful()) {
                Log::info('SMS sent successfully', [
                    'recipients' => count($msisdns),
                    'message_length' => strlen($message),
                ]);

                return $this->successResponse([
                    'sent_count' => count($msisdns),
                    'recipients' => $msisdns,
                ], 'Messages queued successfully', 200);
            } else {
                $responseBody = $response->json();
                Log::error('SMS API error', [
                    'status' => $response->status(),
                    'body' => $responseBody,
                    'sent_numbers' => $msisdns,
                ]);

                // Extract error message from API response
                $errorMsg = $responseBody['Message'] ?? 'Unknown error';

                return $this->errorResponse(
                    $errorMsg,
                    500
                );
            }

        } catch (\Exception $e) {
            Log::error('SMS send error: ' . $e->getMessage());
            return $this->errorResponse('Failed to send SMS: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Normalize phone number to international format
     * Returns the number WITHOUT the + prefix for SMS API
     */
    private function normalizePhoneNumber(string $number): ?string
    {
        // Remove all non-digit characters
        $digits = preg_replace('/\D+/', '', $number);

        if (empty($digits)) {
            return null;
        }

        // Handle NZ numbers - convert to international format (64...)
        if (str_starts_with($digits, '64')) {
            // Already in international format
            return $digits;
        }

        if (str_starts_with($digits, '0')) {
            // Convert 0XX to 64XX
            return '64' . substr($digits, 1);
        }

        // If it's already a valid international number (starts with country code)
        // Just return the digits
        return $digits;
    }

    /**
     * Get portal URL for opening SMS portal
     */
    public function getPortalUrl(Request $request)
    {
        $request->validate([
            'numbers' => 'required|array',
            'message' => 'nullable|string',
        ]);

        try {
            $numbers = $request->input('numbers');
            $message = $request->input('message', '');

            $portalBase = env('SMS_PORTAL_URL', '');
            $portalParam = env('SMS_PORTAL_PARAM', 'to');
            $portalMsgParam = env('SMS_PORTAL_MSG', 'text');
            $portalSep = env('SMS_PORTAL_SEP', ',');
            $maxPerSend = (int) env('SMS_PORTAL_MAX', 0);

            if (empty($portalBase)) {
                return $this->errorResponse('SMS portal not configured', 400);
            }

            // Normalize numbers
            $normalized = array_filter(array_map([$this, 'normalizePhoneNumber'], $numbers));

            // Build URL
            $queryParams = [
                $portalParam => implode($portalSep, $normalized),
            ];

            if ($message && $portalMsgParam) {
                $queryParams[$portalMsgParam] = $message;
            }

            $separator = str_contains($portalBase, '?') ? '&' : '?';
            $url = $portalBase . $separator . http_build_query($queryParams);

            return $this->successResponse([
                'url' => $url,
                'count' => count($normalized),
            ], 'Portal URL generated', 200);

        } catch (\Exception $e) {
            Log::error('SMS portal URL error: ' . $e->getMessage());
            return $this->errorResponse('Failed to generate portal URL: ' . $e->getMessage(), 500);
        }
    }
}
