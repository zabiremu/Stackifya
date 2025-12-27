<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClientDocument extends Model
{
    //
    protected $fillable = [
        'client_id',
        'file_path',
        'original_name',
        'file_type',
        'file_size',
        'document_type',
        'description',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }
}
