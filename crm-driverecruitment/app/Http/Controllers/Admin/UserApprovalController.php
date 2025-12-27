<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class UserApprovalController extends Controller
{
    /** Centralise the check so we can call it in every action */
    private function authorizeAdmin(): void
    {
        // Gate is defined in AuthServiceProvider ('manage-users')
        Gate::authorize('manage-users');
    }

    /** GET /api/admin/users/pending */
    public function pending(Request $request)
    {
        $this->authorizeAdmin();

        $q = User::query()
            // If you want to show only verified people, call with ?only_verified=1
            ->when(
                $request->boolean('only_verified'),
                fn ($q) => $q->whereNotNull('email_verified_at')
            )
            ->where(function ($q) {
                $q->where('is_approved', false)->orWhereNull('is_approved');
            })
            // ⬇️ include email_verified_at so FE can show status + disable Approve
            ->select(['id', 'name', 'email', 'is_approved', 'email_verified_at', 'approved_at']);

        $paginate = $request->boolean('paginate', false);

        return $paginate
            ? $q->orderByDesc('id')->paginate(20)
            : $q->orderByDesc('id')->get();
    }

    /** GET /api/admin/users/approved */
    public function approved(Request $request)
    {
        $this->authorizeAdmin();

        $q = User::query()
            ->where('is_approved', true)
            // ⬇️ include verification/approved timestamps for display
            ->select(['id', 'name', 'email', 'is_approved', 'email_verified_at', 'approved_at']);

        $paginate = $request->boolean('paginate', false);

        return $paginate
            ? $q->orderByDesc('id')->paginate(20)
            : $q->orderByDesc('id')->get();
    }

    /** POST /api/admin/users/{user}/approve */
    public function approve(User $user)
    {
        $this->authorizeAdmin();

        // Block approval until email verified
        $isVerified = method_exists($user, 'hasVerifiedEmail')
            ? $user->hasVerifiedEmail()
            : !is_null($user->email_verified_at);

        if (!$isVerified) {
            return response()->json([
                'message' => 'User must verify their email before approval.',
            ], 422);
        }

        $user->forceFill([
            'is_approved' => true,
            'approved_at' => now(),
        ])->save();

        return response()->json(['ok' => true]);
    }

    /** POST /api/admin/users/{user}/revoke */
    public function revoke(User $user)
    {
        $this->authorizeAdmin();

        $user->forceFill([
            'is_approved' => false,
            'approved_at' => null,
        ])->save();

        return response()->json(['ok' => true]);
    }

    /** DELETE /api/admin/users/{user} */
    public function destroy(User $user)
    {
        $this->authorizeAdmin();

        if (auth()->id() === $user->id) {
            return response()->json(['message' => "You can't delete your own account."], 422);
        }

        $user->delete();

        return response()->json(['ok' => true]);
    }
}
