<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EmailController extends Controller
{
    use ApiResponse;

    /**
     * Get filtered candidates for Email
     */
    public function getCandidates(Request $request)
    {
        try {
            $query = Candidate::query()
                ->select('id', 'name', 'email', 'availability')
                ->with(['roles:id,name', 'industry:id,name', 'areas:id,name', 'classes:id,name']);

            // Search by name or email
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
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

            // Filter by has email
            if ($request->filled('has_email')) {
                if ($request->boolean('has_email')) {
                    $query->whereNotNull('email')->where('email', '!=', '');
                }
            }

            // Order by most recent
            $query->orderBy('created_at', 'desc');

            // Paginate results (supports ?page=N)
            $perPage = (int) $request->input('per_page', 15);
            $candidates = $query->paginate($perPage);

            // Format the response
            $formattedCandidates = $candidates->map(function ($candidate) {
                return [
                    'id' => $candidate->id,
                    'name' => $candidate->name,
                    'email' => $candidate->email,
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
            Log::error('Email getCandidates error: ' . $e->getMessage());
            return $this->errorResponse('Failed to fetch candidates: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Send Email to selected candidates
     */
    public function send(Request $request)
    {
        $request->validate([
            'emails' => 'required|array|min:1',
            'emails.*' => 'required|email',
            'subject' => 'required|string|max:500',
            'message' => 'required|string',
        ]);

        try {
            $emails = $request->input('emails');
            $subject = $request->input('subject');
            $message = $request->input('message');

            Log::info('Email Send Request', [
                'received_emails' => $emails,
                'subject' => $subject,
                'message_length' => strlen($message),
            ]);

            // Validate and deduplicate emails
            $validEmails = array_unique(array_filter($emails, function($email) {
                return filter_var($email, FILTER_VALIDATE_EMAIL);
            }));

            if (empty($validEmails)) {
                return $this->errorResponse('No valid email addresses provided', 422);
            }

            // Send email using Laravel Mail
            $successCount = 0;
            $failedEmails = [];

            foreach ($validEmails as $email) {
                try {
                    Mail::raw($message, function ($mail) use ($email, $subject) {
                        $mail->to($email)
                             ->subject($subject)
                             ->from(config('mail.from.address'), config('mail.from.name'));
                    });
                    $successCount++;
                } catch (\Exception $e) {
                    Log::error('Failed to send email to: ' . $email, ['error' => $e->getMessage()]);
                    $failedEmails[] = $email;
                }
            }

            if ($successCount > 0) {
                Log::info('Emails sent successfully', [
                    'success_count' => $successCount,
                    'failed_count' => count($failedEmails),
                ]);

                $message = count($failedEmails) > 0
                    ? "Sent {$successCount} emails, {count($failedEmails)} failed"
                    : "All {$successCount} emails sent successfully";

                return $this->successResponse([
                    'sent_count' => $successCount,
                    'failed_count' => count($failedEmails),
                    'failed_emails' => $failedEmails,
                ], $message, 200);
            } else {
                return $this->errorResponse('Failed to send any emails', 500);
            }

        } catch (\Exception $e) {
            Log::error('Email send error: ' . $e->getMessage());
            return $this->errorResponse('Failed to send emails: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get portal URL for opening Email client
     */
    public function getPortalUrl(Request $request)
    {
        $request->validate([
            'emails' => 'required|array',
            'subject' => 'nullable|string',
            'message' => 'nullable|string',
        ]);

        try {
            $emails = $request->input('emails');
            $subject = $request->input('subject', '');
            $message = $request->input('message', '');

            // Validate emails
            $validEmails = array_filter($emails, function($email) {
                return filter_var($email, FILTER_VALIDATE_EMAIL);
            });

            if (empty($validEmails)) {
                return $this->errorResponse('No valid email addresses provided', 400);
            }

            // Build mailto: URL
            $mailto = 'mailto:' . implode(',', $validEmails);
            $params = [];

            if ($subject) {
                $params['subject'] = $subject;
            }

            if ($message) {
                $params['body'] = $message;
            }

            if (!empty($params)) {
                $mailto .= '?' . http_build_query($params);
            }

            return $this->successResponse([
                'url' => $mailto,
                'count' => count($validEmails),
            ], 'Email URL generated', 200);

        } catch (\Exception $e) {
            Log::error('Email portal URL error: ' . $e->getMessage());
            return $this->errorResponse('Failed to generate email URL: ' . $e->getMessage(), 500);
        }
    }
}
