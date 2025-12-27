<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Candidate extends Model
{
    use Notifiable;
    
    protected $guarded = [];

    protected $casts = [
        'eligibility_to_work_evidence' => 'array',
    ];

    public function roles()
    {
        return $this->belongsToMany(\App\Models\CandidateRoleList::class, 'pivot_candidate_roles', 'candidate_id', 'role_list_id');
    }
    public function classes()
    {
        return $this->belongsToMany(\App\Models\CandidateClassList::class, 'pivot_candidate_classes', 'candidate_id', 'class_list_id');
    }
    public function areas()
    {
        return $this->belongsToMany(\App\Models\CandidateAreaList::class, 'pivot_candidate_areas', 'candidate_id', 'area_list_id');
    }
    public function industry()
    {
        return $this->belongsToMany(\App\Models\CandidateIndustryList::class, 'pivot_candidate_industries', 'candidate_id', 'industry_list_id');
    }

    public function documents()
    {
        return $this->hasMany(CandidateDocument::class);
    }
     public function jobs()
    {
        return $this->belongsToMany(JobPost::class, 'pivot_job_candidates');
    }

    public function profileSubmission()
{
    return $this->belongsTo(ProfileSubmission::class, 'profile_submission_id');
}
}
