<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function tradeMeToken(Request $request){
        Log::info($request->all());
    }
}
