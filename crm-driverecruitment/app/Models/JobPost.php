<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobPost extends Model
{
    /**
     * We’ll keep everything mass-assignable as you had it.
     * Make sure you’ve added the columns via the migration I sent.
     */
    protected $guarded = [];

    /**
     * Helpful native casts for TM fields + your existing deadline.
     */
    protected $casts = [
        'deadline'             => 'datetime',
        'application_deadline' => 'datetime',

        // Pay
        'salary_min'           => 'decimal:2',
        'salary_max'           => 'decimal:2',

        // Location / category ids
        'category_id'          => 'integer',
        'district_id'          => 'integer',

        // Flags
        'is_entry_level'       => 'boolean',
        'is_remote'            => 'boolean',

        // Returned by Trade Me after publish
        'trademe_position_id'  => 'integer',
        'trademe_listing_id'   => 'integer',
    ];

    /**
     * Relations
     */
    public function clients()
    {
        return $this->belongsToMany(Client::class, 'pivot_job_clients');
    }

    public function candidates()
    {
        return $this->belongsToMany(Candidate::class, 'pivot_job_candidates');
    }
}
