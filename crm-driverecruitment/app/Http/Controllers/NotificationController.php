<?php

namespace App\Http\Controllers;

use App\Notifications\CandidateFollowUpNotification;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ApiResponse;
   public function index(Request $request)
    {
 
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notifications = $user->notifications()
       
            ->where('type', CandidateFollowUpNotification::class)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($note) {
                return [
                    'id' => $note->id,
                    'follow_up_note' => $note->data['follow_up_note'] ?? null,
                    'follow_up_date' => $note->data['follow_up_date'] ?? null,
                    'read_at' => $note->read_at,
                    'created_at' => $note->created_at,
                ];
            });

        return $this->successResponse([
            'follow_up' => $notifications,
        ], 'Candidate follow-up notifications loaded!', 200);
    }

    public function markRead(Request $request, string $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notification = $user->notifications()
            ->where('type', CandidateFollowUpNotification::class)
            ->where('id', $id)
            ->firstOrFail();

        $notification->markAsRead();

        return $this->successResponse([], 'Notification marked as read.', 200);
    }
}
