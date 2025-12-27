<?php

namespace App\Http\Controllers;

use App\Models\CandidateClassList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CandidateClassController extends Controller
{
    use ApiResponse;
    public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:candidate_class_lists,name',
        ]);

        $role = CandidateClassList::create($validated);
        return $this->successResponse($role, 'Class created Successfully', 201);
    }
    public function index(){
        $roles = CandidateClassList::all();
        return $this->successResponse($roles, 'All classes retrieved',200);
    }

       public function deleteClass(Request $request){
        $role = CandidateClassList::find($request->id);
        if(!$role){
            return $this->errorResponse('Class not found', 404);
        }
        $role->delete();
        return $this->successResponse($role, 'Class deleted Successfully', 200);
    }
}
