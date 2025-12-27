<?php

// app/Models/TradeMeToken.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TradeMeToken extends Model
{
    protected $table = 'trademe_tokens';
    protected $fillable = [
        'user_id','oauth_token','oauth_token_secret','is_sandbox','account_username','revoked_at',
    ];
}