<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class EventCategory extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'color',
        'description',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the events for the category.
     */
    public function events()
    {
        return $this->hasMany(CalendarEvent::class, 'category_id');
    }

    /**
     * Get the count of events in this category.
     */
    public function getEventsCountAttribute()
    {
        return $this->events()->count();
    }
}

