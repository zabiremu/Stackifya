<?php

namespace App\Http\Controllers;

use App\Models\CandidateAreaList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CandidateAreaController extends Controller
{
    use ApiResponse;
    public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:candidate_area_lists,name',
        ]);

        $role = CandidateAreaList::create($validated);
        return $this->successResponse($role, 'Area created Successfully', 201);
    }
    public function index(){
        $roles = CandidateAreaList::all();
        return $this->successResponse($roles, 'All area retrieved',200);
    }

    public function deleteArea(Request $request){
        $role = CandidateAreaList::find($request->id);
        if(!$role){
            return $this->errorResponse('Area not found', 404);
        }
        $role->delete();
        return $this->successResponse($role, 'Area deleted Successfully', 200);
    }

}
