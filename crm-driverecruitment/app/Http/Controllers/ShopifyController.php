<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class ShopifyController extends Controller
{

    public function index(Request $request){

        $http = Http::get("https://api.judge.me/api/v1/reviews?api_token=Z6X9QOwHYl_aWYUKyTdDC1ep0ag&shop_domain=0312ce-80.myshopify.com&per_page={$request->per_page}&page={$request->page}");
        $response = $http->json();
        $reviews = $response['reviews'];

        return response()->json($response);
    }
}
