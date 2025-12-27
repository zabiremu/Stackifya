<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCandidateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'include_in_roster' => 'required|string|max:255',
            'availability' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:candidates,email',
            'last_contact' => 'nullable|date',
            'industry' => 'nullable|string',
            'hourly_rate' => 'nullable|numeric|min:0|max:999999.99',
            'independent_contractor' => 'boolean',
            'opted_out_kiwisaver' => 'boolean',
            'moj' => 'boolean',
            'candidate_image' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'drivers_license' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'drivers_license_back' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'drug_screening' => 'boolean',
            'notes' => 'nullable|string',
            'current_placement' => 'nullable|string|max:255',
            'item_type' => 'nullable|string|max:255',
            'path' => 'nullable|string|max:255',
            'follow_up_date' => 'nullable|date',
            'follow_up_note' => 'nullable|string',
            'industry_list_ids' => 'nullable|array',
            'industry_list_ids.*' => 'exists:candidate_industry_lists,id',
            'role_list_ids' => 'nullable|array',
            'role_list_ids.*' => 'exists:candidate_role_lists,id',
            'class_list_ids' => 'nullable|array',
            'class_list_ids.*' => 'exists:candidate_class_lists,id',
            'area_list_ids' => 'nullable|array',
            'area_list_ids.*' => 'exists:candidate_area_lists,id',
            'attached_documents' => 'nullable|array',  // Added array validation
            'attached_documents.*' => 'file|mimes:pdf,doc,docx,jpg,png,jpeg,eml',
            'eligibility_to_work_status' => 'nullable|string',
        ];
    }
    
    public function messages()
    {
        return [
            'include_in_roster.required' => 'The candidate status is required',
            'hourly_rate.regex' => 'The hourly rate must be a number with up to 2 decimal places',
            'attached_documents.*.mimes' => 'Only PDF, DOC, and DOCX files are allowed',
        ];
    }
}
