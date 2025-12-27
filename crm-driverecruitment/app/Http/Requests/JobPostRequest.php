<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class JobPostRequest extends FormRequest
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
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'requirements' => 'required|string',
            'responsibilities' => 'required|string',
            'job_type' => 'required|in:full_time,part_time,contract,temporary,internship,volunteer',
            'location' => 'required|string|max:255',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0|gte:salary_min',
            'salary_currency' => 'required|string|size:3',
            'salary_type' => 'nullable|in:hourly,weekly,monthly,yearly',
            'is_remote' => 'nullable|boolean',
            'experience_level' => 'nullable|in:entry,mid,senior,executive',
            'education_level' => 'nullable|in:high_school,associate,bachelor,master,doctorate',
            'department_id' => 'nullable|exists:departments,id',
            'hiring_manager_id' => 'nullable|exists:users,id',
            'recruiter_id' => 'nullable|exists:users,id',
            'status' => 'nullable|in:draft,published,closed,archived',
            'application_deadline' => 'nullable|date|after_or_equal:today',
            'posted_to_facebook' => 'nullable|boolean',
            'posted_to_trademe' => 'nullable|boolean',
            'facebook_image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }
      public function messages()
    {
        return [
            'salary_max.gte' => 'The maximum salary must be greater than or equal to the minimum salary.',
            'application_deadline.after_or_equal' => 'The application deadline must be today or in the future.',
        ];
    }
}
