<?php

namespace App\Http\Controllers;

use App\Models\CalendarEvent;
use App\Models\EventExternalOrganizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EventExternalOrganizerController extends Controller
{
    public function index($eventId)
    {
        $event = CalendarEvent::findOrFail($eventId);
        $items = EventExternalOrganizer::where('event_id', $event->id)
            ->orderBy('name', 'asc')
            ->get();
        return response()->json($items);
    }

    public function store(Request $request, $eventId)
    {
        $event = CalendarEvent::findOrFail($eventId);

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $item = EventExternalOrganizer::create([
            'event_id' => $event->id,
            'name' => $request->input('name'),
            'email' => $request->input('email'),
        ]);

        return response()->json([
            'message' => 'Organizer added',
            'data' => $item,
        ], 201);
    }

    public function destroy($eventId, $id)
    {
        $event = CalendarEvent::findOrFail($eventId);

        $item = EventExternalOrganizer::where('event_id', $event->id)
            ->where('id', $id)
            ->firstOrFail();

        $item->delete();

        return response()->json([
            'message' => 'Organizer removed',
        ]);
    }
}

