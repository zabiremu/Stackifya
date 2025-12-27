<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProfileSubmission extends Model
{
   protected $guarded = [];

  protected $casts = [
    'payload' => 'array'
  ];

  public function candidate()
  {
    return $this->hasOne(Candidate::class, 'profile_submission_id','id');
  }
}
