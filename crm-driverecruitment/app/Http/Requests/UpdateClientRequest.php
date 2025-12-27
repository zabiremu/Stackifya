<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClientRequest extends FormRequest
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
        'include_in_roster' => 'boolean',
        'industry' => 'nullable|string|max:100',
        'status' => 'nullable|string|max:50',
        'website' => 'nullable|url|max:255',
        'industry_list_ids' => 'nullable|array',
        'industry_list_ids.*' => 'exists:client_industry_lists,id',
        'role_list_ids' => 'nullable|array',
        'role_list_ids.*' => 'exists:client_role_lists,id',
        'class' => 'nullable|string|max:50',
        'active_rolls' => 'nullable|boolean',
        'last_contacted' => 'nullable|date',
        'next_contact_date' => 'nullable|date|after_or_equal:today',
        'notes' => 'nullable|string|max:1000',

        // Primary Contact
        'primary_contact_area' => 'nullable|string|max:100',
        'primary_contact_name' => 'nullable|string|max:100',
        'primary_contact_title' => 'nullable|string|max:100',
        'primary_contact_phone' => 'nullable|string|max:20|regex:/^[\d\s\-\+\(\)]+$/',
        'primary_contact_email' => 'nullable|email|max:100|unique:clients,primary_contact_email,' . $this->id,
        'primary_contact_address' => 'nullable|string|max:255',

        // Secondary Contact
        'secondary_contact_area' => 'nullable|string|max:100',
        'secondary_contact_name' => 'nullable|string|max:100',
        'secondary_contact_title' => 'nullable|string|max:100',
        'secondary_contact_phone' => 'nullable|string|max:20|regex:/^[\d\s\-\+\(\)]+$/',
        'secondary_contact_email' => 'nullable|email|max:100',
        'secondary_contact_address' => 'nullable|string|max:255',

        // Metadata
        'item_type' => 'nullable|string|max:50',
        'path' => 'nullable|string|max:255',

        'attached_documents' => 'nullable|array',
        'attached_documents.*' => 'file|mimes:pdf,doc,docx,jpg,png,jpeg,eml'
        ,
        'deleted_document_ids' => 'nullable|array',
        'deleted_document_ids.*' => 'integer|exists:client_documents,id'
        ];
    }
}
