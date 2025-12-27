<?php

namespace App\Http\Controllers;

use App\Models\CalendarEvent;
use App\Models\EventOrganizer;
use App\Models\EventParticipant;
use App\Models\Candidate;
use App\Models\Client;
use App\Notifications\EventInvitationNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class CalendarEventController extends Controller
{
    /**
     * Display a listing of calendar events.
     */
    public function index(Request $request)
    {
        $query = CalendarEvent::with(['category', 'creator','participants']);

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range if provided
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('start_date', [$request->start_date, $request->end_date]);
        }

        // Filter by upcoming events
        if ($request->has('upcoming') && $request->upcoming == 'true') {
            $query->upcoming();
        }

        // Filter by today's events
        if ($request->has('today') && $request->today == 'true') {
            $query->today();
        }

        $events = $query->orderBy('start_date', 'asc')
                       ->orderBy('start_time', 'asc')
                       ->get();

        // Load organizers with their details
        $events->each(function ($event) {
            $event->load('organizers');
            $event->load('participants');
            $event->organizers_data = $this->getOrganizersData($event);
        });

        return response()->json($events);
    }

    /**
     * Store a newly created event in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'all_day' => 'boolean',
            'location' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:event_categories,id',
            'status' => 'nullable|in:scheduled,completed,cancelled',
            'notes' => 'nullable|string',
            // Accept organizers if provided
            'organizers' => 'nullable|array',
            'organizers.*.type' => 'required|in:candidate,client',
            'organizers.*.id' => 'required|integer',
            // External participant name (optional)
            'participants' => 'nullable|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();

        try {
            $eventData = $validator->validated();
            $organizers = $request->input('organizers', []);
            $participants = $request->input('participants', null);
            unset($eventData['organizers']);
            unset($eventData['participants']);

            // Set created_by to authenticated user
            $eventData['created_by'] = auth()->id() ?? 1;

            $event = CalendarEvent::create($eventData);

            // Attach organizers
            if (!empty($organizers)) {
                $this->attachOrganizers($event, $organizers);
            }
            // Attach external participants
            if (!empty($participants)) {
                $this->attachParticipants($event, $participants);
            }

            // Load relationships
            $event->load(['category', 'creator', 'organizers', 'participants']);
            $event->organizers_data = $this->getOrganizersData($event);

            DB::commit();

            // Send email notifications to organizers
            $this->sendEventInvitations($event, $organizers, $participants);

            return response()->json([
                'message' => 'Event created successfully',
                'data' => $event
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create event',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified event.
     */
    public function show($id)
    {
        $event = CalendarEvent::with(['category', 'creator', 'organizers', 'participants'])
            ->findOrFail($id);

        $event->organizers_data = $this->getOrganizersData($event);

        return response()->json($event);
    }

    /**
     * Update the specified event in storage.
     */
    public function update(Request $request, $id)
    {
        $event = CalendarEvent::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'all_day' => 'boolean',
            'location' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:event_categories,id',
            'status' => 'nullable|in:scheduled,completed,cancelled',
            'notes' => 'nullable|string',
            'organizers' => 'nullable|array',
            'organizers.*.type' => 'required|in:candidate,client',
            'organizers.*.id' => 'required|integer',
            'participants' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();

        try {
            $eventData = $validator->validated();
            $organizers = $request->input('organizers', null);
            $participants = $request->input('participants', null);
            unset($eventData['organizers']);
            unset($eventData['participants']);

            $event->update($eventData);

            // Update organizers if provided
            $newOrganizers = [];
            if ($organizers !== null) {
                // Get existing organizers before updating
                $existingOrganizerIds = $event->organizers->pluck('organizer_type', 'organizer_id')->toArray();

                // Remove existing organizers
                EventOrganizer::where('event_id', $event->id)->delete();

                // Attach new organizers
                if (!empty($organizers)) {
                    $this->attachOrganizers($event, $organizers);

                    // Find newly added organizers (for email notifications)
                    foreach ($organizers as $organizer) {
                        $type = $organizer['type'] ?? null;
                        $id = $organizer['id'] ?? null;

                        if (is_string($id) && str_contains($id, '-')) {
                            $parts = explode('-', $id);
                            $type = $parts[0];
                            $id = (int) $parts[1];
                        }

                        // Check if this is a new organizer
                        if (!isset($existingOrganizerIds[$id]) || $existingOrganizerIds[$id] !== $type) {
                            $newOrganizers[] = ['type' => $type, 'id' => $id];
                        }
                    }
                }
            }
            // Update participants if provided
            $newParticipants = [];
            if ($participants !== null) {
                // Remove existing participants
                EventParticipant::where('event_id', $event->id)->delete();
                // Attach new participants (single name string)
                if (!empty($participants)) {
                    $this->attachParticipants($event, $participants);
                    $newParticipants = [$participants];
                }
            }

            // Load relationships
            $event->load(['category', 'creator', 'organizers', 'participants']);
            $event->organizers_data = $this->getOrganizersData($event);

            DB::commit();

            // Send email notifications to newly added organizers only
            if (!empty($newOrganizers) || !empty($newParticipants)) {
                $this->sendEventInvitations($event, $newOrganizers, $newParticipants);
            }

            return response()->json([
                'message' => 'Event updated successfully',
                'data' => $event
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to update event',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified event from storage.
     */
    public function destroy($id)
    {
        $event = CalendarEvent::findOrFail($id);
        $event->delete();

        return response()->json([
            'message' => 'Event deleted successfully'
        ]);
    }

    /**
     * Get dashboard statistics.
     */
    public function stats()
    {
        $totalEvents = CalendarEvent::count();
        $upcomingEvents = CalendarEvent::upcoming()->count();
        $todayEvents = CalendarEvent::today()->count();

        return response()->json([
            'total_events' => $totalEvents,
            'upcoming_events' => $upcomingEvents,
            'today_events' => $todayEvents,
        ]);
    }

    /**
     * Attach organizers to an event.
     */
    private function attachOrganizers($event, $organizers)
    {
        foreach ($organizers as $organizer) {
            // Parse organizer ID from frontend format (e.g., "candidate-1" or "client-2")
            $type = $organizer['type'] ?? null;
            $id = $organizer['id'] ?? null;

            // If ID is a string like "candidate-1", parse it
            if (is_string($id) && str_contains($id, '-')) {
                $parts = explode('-', $id);
                $type = $parts[0];
                $id = (int) $parts[1];
            }

            // Validate organizer exists
            if ($type === 'candidate') {
                $exists = Candidate::find($id);
            } elseif ($type === 'client') {
                $exists = Client::find($id);
            }

            if (isset($exists)) {
                EventOrganizer::create([
                    'event_id' => $event->id,
                    'organizer_type' => $type,
                    'organizer_id' => $id,
                ]);
            }
        }
    }

    /**
     * Attach external participants to an event.
     */
    private function attachParticipants($event, $participants)
    {
        // Current implementation expects a single participant name string
        if (is_string($participants) && trim($participants) !== '') {
            EventParticipant::create([
                'event_id' => $event->id,
                'name' => trim($participants),
            ]);
        } elseif (is_array($participants)) {
            foreach ($participants as $p) {
                if (is_string($p) && trim($p) !== '') {
                    EventParticipant::create([
                        'event_id' => $event->id,
                        'name' => trim($p),
                    ]);
                } elseif (is_array($p) && isset($p['name'])) {
                    EventParticipant::create([
                        'event_id' => $event->id,
                        'name' => trim((string) $p['name']),
                    ]);
                }
            }
        }
    }

    /**
     * Get organizers data with full details.
     */
    private function getOrganizersData($event)
    {
        $organizersData = [];

        foreach ($event->organizers as $organizer) {
            $data = [
                'id' => $organizer->organizer_type . '-' . $organizer->organizer_id,
                'type' => $organizer->organizer_type,
            ];

            if ($organizer->organizer_type === 'candidate') {
                $candidate = Candidate::find($organizer->organizer_id);
                if ($candidate) {
                    $data['name'] = $candidate->name;
                    $data['email'] = $candidate->email;
                    $data['phone'] = $candidate->phone;
                }
            } elseif ($organizer->organizer_type === 'client') {
                $client = Client::find($organizer->organizer_id);
                if ($client) {
                    $data['name'] = $client->company_name;
                    $data['email'] = $client->primary_contact_email;
                    $data['phone'] = $client->primary_contact_phone;
                }
            }

            $organizersData[] = $data;
        }

        return $organizersData;
    }

    /**
     * Send event invitation emails to organizers
     */
    private function sendEventInvitations($event, $organizers, $participants = [])
    {
        try {
            foreach ($organizers as $organizer) {
                $type = $organizer['type'] ?? null;
                $id = $organizer['id'] ?? null;

                // Parse organizer ID if it's in format "candidate-1"
                if (is_string($id) && str_contains($id, '-')) {
                    $parts = explode('-', $id);
                    $type = $parts[0];
                    $id = (int) $parts[1];
                }

                $notifiable = null;
                $name = '';

                if ($type === 'candidate') {
                    $candidate = Candidate::find($id);
                    if ($candidate && $candidate->email) {
                        $notifiable = $candidate;
                        $name = $candidate->name;
                    }
                } elseif ($type === 'client') {
                    $client = Client::find($id);
                    if ($client && $client->primary_contact_email) {
                        $notifiable = $client;
                        $name = $client->company_name;
                    }
                }

                // Send notification if valid email exists
                if ($notifiable && $name) {
                    try {
                        Notification::send(
                            $notifiable,
                            new EventInvitationNotification($event, $event->category, $name, $type)
                        );
                    } catch (\Exception $e) {
                        \Log::warning("Failed to send event invitation to {$type} {$id}: " . $e->getMessage());
                    }
                }
            }
            // Send to external participants
            if (is_array($participants)) {
                foreach ($participants as $p) {
                    $email = is_array($p) ? ($p['email'] ?? null) : null;
                    $name = is_array($p) ? ($p['name'] ?? '') : '';
                    if ($email) {
                        try {
                            \Illuminate\Support\Facades\Notification::route('mail', $email)
                                ->notify(new EventInvitationNotification($event, $event->category, $name, 'participant'));
                        } catch (\Exception $e) {
                            \Log::warning("Failed to send event invitation to participant {$email}: " . $e->getMessage());
                        }
                    }
                }
            }
        } catch (\Exception $e) {
            \Log::error("Error sending event invitations: " . $e->getMessage());
        }
    }
}
