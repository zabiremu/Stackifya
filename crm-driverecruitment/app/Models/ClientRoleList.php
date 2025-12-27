<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClientRoleList extends Model
{
  protected $guarded = [];

  public function clients()
{
    return $this->belongsToMany(
        \App\Models\Client::class,
        'pivot_client_roles',
        'role_list_id',
        'client_id'
    );
}
}
