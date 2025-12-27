<?php

namespace App\Http\Controllers;

use App\Models\FormSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FormSectionController extends Controller
{
    /**
     * Display a listing of all form sections.
     */
    public function index()
    {
        $sections = FormSection::orderBy('label', 'asc')->get();
        return response()->json(['data' => $sections]);
    }

    /**
     * Store a newly created form section.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'label' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Generate slug from label for the key
        $key = \Illuminate\Support\Str::slug($request->label, '_');

        // Check if key already exists and make it unique if needed
        $originalKey = $key;
        $counter = 1;
        while (FormSection::where('key', $key)->exists()) {
            $key = $originalKey . '_' . $counter;
            $counter++;
        }

        $section = FormSection::create([
            'key' => $key,
            'label' => $request->label,
        ]);

        return response()->json([
            'message' => 'Form section created successfully',
            'section' => $section
        ], 201);
    }

    /**
     * Display the specified form section.
     */
    public function show($id)
    {
        $section = FormSection::find($id);

        if (!$section) {
            return response()->json([
                'message' => 'Form section not found'
            ], 404);
        }

        return response()->json($section);
    }

    /**
     * Update the specified form section.
     */
    public function update(Request $request, $id)
    {
        $section = FormSection::find($id);

        if (!$section) {
            return response()->json([
                'message' => 'Form section not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'key' => 'sometimes|required|string|max:255|unique:form_sections,key,' . $id,
            'label' => 'sometimes|required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $section->update($request->only(['key', 'label']));

        return response()->json([
            'message' => 'Form section updated successfully',
            'section' => $section
        ]);
    }

    /**
     * Remove the specified form section.
     */
    public function destroy($id)
    {
        $section = FormSection::find($id);

        if (!$section) {
            return response()->json([
                'message' => 'Form section not found'
            ], 404);
        }

        $section->delete();

        return response()->json([
            'message' => 'Form section deleted successfully'
        ]);
    }
}
