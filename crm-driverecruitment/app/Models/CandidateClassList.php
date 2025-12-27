<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CandidateClassList extends Model
{
     protected $guarded = [];
      public function candidate()
{
    return $this->belongsToMany(
        \App\Models\Candidate::class,
        'pivot_candidate_classes',
        'class_list_id',
        'candidate_id'
    );
}
}
