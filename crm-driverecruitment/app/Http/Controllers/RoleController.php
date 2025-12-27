<?php

namespace App\Http\Controllers;

use App\Models\ClientRoleList;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    use ApiResponse;
   public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|unique:client_role_lists,name',
        ]);

    $role = ClientRoleList::create($validated);
      return $this->successResponse($role, 'Role created Successfully', 201);
   }
   public function index(){
            $roles = ClientRoleList::all();
            return $this->successResponse($roles, 'All roles retrieved',200);
   }

   
}
