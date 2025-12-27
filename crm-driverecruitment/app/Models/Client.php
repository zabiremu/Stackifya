<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Client extends Model
{
    use Notifiable;
    
    protected $guarded = [];

    public function roles()
    {
        return $this->belongsToMany(\App\Models\ClientRoleList::class, 'pivot_client_roles', 'client_id', 'role_list_id');
    }

    public function industry()
    {
        return $this->belongsToMany(\App\Models\ClientIndustryList::class, 'pivot_client_industries', 'client_id', 'industry_list_id');
    }

    public function jobs()
    {
        return $this->belongsToMany(JobPost::class, 'pivot_job_clients');
    }

    public function documents()
    {
        return $this->hasMany(ClientDocument::class);
    }

    /**
     * Route notifications for the mail channel.
     * Use primary_contact_email for clients
     */
    public function routeNotificationForMail($notification)
    {
        return $this->primary_contact_email;
    }
}
