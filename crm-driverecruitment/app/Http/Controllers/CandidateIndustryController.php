<?php

namespace App\Http\Controllers;

use App\Models\CandidateIndustryList;
use App\Models\ClientIndustryList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CandidateIndustryController extends Controller
{
      use ApiResponse;
   public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:client_industry_lists,name',
        ]);

    $role = ClientIndustryList::create($validated);
      return $this->successResponse($role, 'Industry created Successfully', 201);
   }
   public function index(){
            $roles = ClientIndustryList::all();
            return $this->successResponse($roles, 'All industry retrieved',200);
   }
       public function deleteIndustry(Request $request){
        $role = ClientIndustryList::find($request->id);
        if(!$role){
            return $this->errorResponse('Industry not found', 404);
        }
        $role->delete();
        return $this->successResponse($role, 'Industry  deleted Successfully', 200);
    }
}
