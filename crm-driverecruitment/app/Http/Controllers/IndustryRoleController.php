<?php

namespace App\Http\Controllers;

use App\Models\CandidateIndustryList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class IndustryRoleController extends Controller
{
    use ApiResponse;
   public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:candidate_industry_lists,name',
        ]);

    $role = CandidateIndustryList::create($validated);
      return $this->successResponse($role, 'Industry created Successfully', 201);
   }
   public function index(){
            $roles = CandidateIndustryList::all();
            return $this->successResponse($roles, 'All Industry retrieved',200);
   }
}
