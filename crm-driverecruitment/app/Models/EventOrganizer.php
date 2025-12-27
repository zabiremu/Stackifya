<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EventOrganizer extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'organizer_type',
        'organizer_id',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the event that owns the organizer.
     */
    public function event()
    {
        return $this->belongsTo(CalendarEvent::class, 'event_id');
    }

    /**
     * Get the organizer model (candidate or client).
     */
    // public function organizer()
    // {
    //     if ($this->organizer_type === 'candidate') {
    //         return $this->belongsTo(Candidate::class, 'organizer_id');
    //     } elseif ($this->organizer_type === 'client') {
    //         return $this->belongsTo(Client::class, 'organizer_id');
    //     }

    //     return null;
    // }

    /**
     * Get candidate if organizer type is candidate.
     */
    // public function candidate()
    // {
    //     return $this->belongsTo(Candidate::class, 'organizer_id');
    // }

    // /**
    //  * Get client if organizer type is client.
    //  */
    // public function client()
    // {
    //     return $this->belongsTo(Client::class, 'organizer_id');
    // }
}

