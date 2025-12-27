<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CandidateIndustryList extends Model
{
 protected $guarded = [];

       public function candidate()
{
    return $this->belongsToMany(
        \App\Models\Candidate::class,
        'pivot_candidate_industries',
        'industry_list_id',
        'candidate_id'
    );
}
}
