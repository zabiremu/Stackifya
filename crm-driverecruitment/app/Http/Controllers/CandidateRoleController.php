<?php

namespace App\Http\Controllers;

use App\Models\CandidateRoleList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CandidateRoleController extends Controller
{
    use ApiResponse;
   public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:candidate_role_lists,name',
        ]);

    $role = CandidateRoleList::create($validated);
      return $this->successResponse($role, 'Role created Successfully', 201);
   }
   public function index(){
            $roles = CandidateRoleList::all();
            return $this->successResponse($roles, 'All roles retrieved',200);
   }
       public function deleteRole(Request $request){
        $role = CandidateRoleList::find($request->id);
        if(!$role){
            return $this->errorResponse('Role not found', 404);
        }
        $role->delete();
        return $this->successResponse($role, 'Role deleted Successfully', 200);
    }

}
