<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CreateFormSetting extends Model
{
      protected $guarded = [];

      protected $casts = [
    'sections' => 'array'
];
    protected $appends = ['complete_link'];
    
    public function getCompleteLinkAttribute()
    {
        return env('FRONTEND_URL') . '/form-submission/token=' . $this->unique_link;
    }
       
}
