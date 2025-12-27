<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCandidateRequest extends FormRequest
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
            'email' => 'required|email|max:255|unique:candidates,email,' . $this->id,
            'last_contact' => 'nullable|date',
            // 'area' => 'nullable|string|max:255',
            'industry' => 'nullable|string',
            // 'class' => 'nullable|string|max:255',
            'hourly_rate' => 'nullable|numeric|min:0|max:999999.99',
            'independent_contractor' => 'boolean',
            'opted_out_kiwisaver' => 'boolean',
            'follow_up_date' => 'nullable|date',
            'follow_up_note' => 'nullable|string',
            'moj' => 'boolean',
            'drug_screening' => 'boolean',
            'candidate_image' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'drivers_license' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'drivers_license_back' => 'nullable|image|mimes:jpg,jpeg,png,webp',
            'notes' => 'nullable|string',
            'current_placement' => 'nullable|string|max:255',
            'item_type' => 'nullable|string|max:255',
            'path' => 'nullable|string|max:255',
            'industry_list_ids' => 'nullable|array',
            'industry_list_ids.*' => 'exists:candidate_industry_lists,id',
            'role_list_ids' => 'nullable|array',
            'role_list_ids.*' => 'exists:candidate_role_lists,id',
            'class_list_ids' => 'nullable|array',
            'class_list_ids.*' => 'exists:candidate_class_lists,id',
            'area_list_ids' => 'nullable|array',
            'area_list_ids.*' => 'exists:candidate_area_lists,id',
            'attached_documents' => 'nullable|array', // Changed to plural for consistency
            'attached_documents.*' => 'file',
            'eligibility_to_work_status' => 'nullable|string',
        ];
    }
    public function messages()
    {
        return [
            'include_in_roster.required' => 'The candidate status is required',
            'hourly_rate.regex' => 'The hourly rate must be a number with up to 2 decimal places',
            'email.unique' => 'This email is already in use by another candidate'
        ];
    }
}
