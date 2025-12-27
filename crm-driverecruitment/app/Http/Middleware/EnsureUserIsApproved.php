<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsApproved
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->is_approved) {
            // If you use SPA/API, return JSON 403 instead
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Your account is pending admin approval.'
                ], 403);
            }

            auth()->logout();
            return redirect()->route('login')
                ->with('status', 'Your account is pending admin approval.');
        }

        return $next($request);
    }
}
