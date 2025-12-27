<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CalendarEvent extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'start_date',
        'notes',
        'end_date',
        'start_time',
        'end_time',
        'all_day',
        'location',
        'category_id',
        'status',
        'created_by',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'all_day' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    protected $appends = [
        'start',
        'end',
    ];

    /**
     * Get the category that owns the event.
     */
    public function category()
    {
        return $this->belongsTo(EventCategory::class, 'category_id');
    }

    /**
     * Get the user who created the event.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the organizers for the event.
     */
    public function organizers()
    {
        return $this->hasMany(EventOrganizer::class, 'event_id');
    }

    /**
     * Get the notifications for the event.
     */
    public function notifications()
    {
        return $this->hasMany(EventNotification::class, 'event_id');
    }

    /**
     * Get external participants invited to this event.
     */
    public function participants()
    {
        return $this->hasOne(EventParticipant::class, 'event_id');
    }
 
    public function externalOrganizers()
    {
        return $this->hasMany(EventExternalOrganizer::class, 'event_id');
    }

    /**
     * Get candidates associated with this event.
     */
    public function candidates()
    {
        return $this->belongsToMany(
            Candidate::class,
            'event_organizers',
            'event_id',
            'organizer_id'
        )->wherePivot('organizer_type', 'candidate');
    }

    /**
     * Get clients associated with this event.
     */
    public function clients()
    {
        return $this->belongsToMany(
            Client::class,
            'event_organizers',
            'event_id',
            'organizer_id'
        )->wherePivot('organizer_type', 'client');
    }

    /**
     * Get the start datetime attribute for FullCalendar.
     */
    public function getStartAttribute()
    {
        if ($this->all_day) {
            return $this->start_date->format('Y-m-d');
        }

        $datetime = $this->start_date->format('Y-m-d');
        if ($this->start_time) {
            $datetime .= 'T' . $this->start_time;
        }

        return $datetime;
    }

    /**
     * Get the end datetime attribute for FullCalendar.
     */
    public function getEndAttribute()
    {
        if (!$this->end_date) {
            return null;
        }

        if ($this->all_day) {
            return $this->end_date->format('Y-m-d');
        }

        $datetime = $this->end_date->format('Y-m-d');
        if ($this->end_time) {
            $datetime .= 'T' . $this->end_time;
        }

        return $datetime;
    }

    /**
     * Scope a query to only include upcoming events.
     */
    public function scopeUpcoming($query)
    {
        return $query->where('start_date', '>=', now()->toDateString())
                    ->where('status', 'scheduled')
                    ->orderBy('start_date', 'asc');
    }

    /**
     * Scope a query to only include events for today.
     */
    public function scopeToday($query)
    {
        return $query->whereDate('start_date', now()->toDateString());
    }

    /**
     * Scope a query to filter by status.
     */
    public function scopeStatus($query, $status)
    {
        return $query->where('status', $status);
    }
}
