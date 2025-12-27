<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CandidateAreaList extends Model
{
     protected $guarded = [];
      public function candidate()
{
    return $this->belongsToMany(
        \App\Models\Candidate::class,
        'pivot_candidate_areas',
        'area_list_id',
        'candidate_id'
    );
}
}
