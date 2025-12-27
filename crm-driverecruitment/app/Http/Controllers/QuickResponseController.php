<?php

namespace App\Http\Controllers;

use App\Models\QuickResponse;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class QuickResponseController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $type = $request->query('type');
        $q = QuickResponse::query();
        if ($type && in_array($type, ['sms','email'])) {
            $q->where('type', $type);
        }
        $items = $q->orderByDesc('created_at')->get();
        return $this->successResponse(['items' => $items], 'Quick responses fetched', 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:sms,email',
            'subject' => 'nullable|string|required_if:type,email|max:255',
            'message' => 'required|string',
        ]);

        $item = QuickResponse::create($validated);
        return $this->successResponse($item, 'Quick response saved', 201);
    }
}