<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CreateProfileSetting extends Model
{
    use SoftDeletes;

    protected $guarded = [];

    protected $casts = [
        'sections' => 'array',
        'schema'   => 'array',
    ];

    protected $appends = ['complete_link'];

    public function getCompleteLinkAttribute()
    {
        return env('FRONTEND_URL') . '/form-submission/token=' . $this->unique_link;
    }
}
