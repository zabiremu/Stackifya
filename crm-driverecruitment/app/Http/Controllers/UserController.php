<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\ResetLinkRequest;
use App\Http\Requests\UserRequest;
use App\Jobs\RegisteringUserJob;
use App\Models\User;


use App\Traits\ApiResponse;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\Registered;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Str;
use App\Traits\ImageSaver;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    use ApiResponse, ImageSaver;

    public function register(UserRequest $request)
    {


        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'phone' => $request->phone,
            'role' => $request->role,
            'status' => 'active'
        ]);
        $user->sendEmailVerificationNotification();
        event(new Registered($user));
        RegisteringUserJob::dispatch($user);

        return $this->successResponse(
            ['user' => $user],
            'user successfully created!',
            201
        );
    }

    /**
     * Login user and create token
     */
    public function login(LoginRequest $request)
    {

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->errorResponse([], 'Invalid credentials', 403);
        }

        if (!$user->hasVerifiedEmail()) {
            return $this->errorResponse([], 'Email not verified. Please check your email for verification link.', 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->successResponse([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ], 200);
    }

    /**
     * Logout user (revoke the token)
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->successResponse(['message' => 'Successfully logged out'], 200);
    }

    /**
     * Send password reset link
     */
    public function sendResetLink(ResetLinkRequest $request)
    {

        $status = Password::sendResetLink(
            $request->only('email')
        );

        return $status === Password::RESET_LINK_SENT
            ? response()->json(['message' => __($status)])
            : response()->json(['email' => __($status)], 422);
    }

    /**
     * Handle password reset
     */
    public function resetPassword(Request $request)
    {

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->forceFill([
                    'password' => Hash::make($password)
                ])->setRememberToken(Str::random(60));

                $user->save();

                event(new PasswordReset($user));
            }
        );

        return $status === Password::PASSWORD_RESET
            ? response()->json(['message' => __($status)])
            : response()->json(['email' => [__($status)]], 422);
    }

    /**
     * Resend email verification link
     */
    // public function resendVerificationEmail(Request $request)
    // {
    //     if ($request->user()->hasVerifiedEmail()) {
    //         return $this->errorResponse(['message'=> 'Email already verified.'],400);
    //     }

    //     $request->user()->sendEmailVerificationNotification();

    //     return $this->successResponse(['message' => 'Mail Verified!'], 200);
    // }


    public function verifyEmail($id, $hash)
    {
        $user = User::find($id);

        if (!$user) {
            return redirect()->to(config('app.frontend_url') . '/verification-error?reason=user_not_found');
        }

        if (!hash_equals($hash, sha1($user->email))) {
            return redirect()->to(config('app.frontend_url') . '/verification-error?reason=invalid_hash');
        }

        if ($user->hasVerifiedEmail()) {
            return redirect()->to(config('app.frontend_url') . '/already-verified');
        }

        $user->markEmailAsVerified();

        // Redirect with success flag
        return redirect()->to(config('app.frontend_url') . '/email-verified?user_id=' . $user->id);
    }
    /**
     * Resend verification email
     */
    public function resendVerificationEmail(Request $request)
    {
        $request->user()->sendEmailVerificationNotification();

        return response()->json([
            'message' => 'Verification link sent to your email'
        ]);
    }

    public function checkVerificationStatus(Request $request)
    {


        // Get authenticated user
        $authUser = $request->query('user_id');
        $requestedUser = User::findOrFail($authUser);

        // Verify the authenticated user is checking their own status

        return $this->successResponse([
            'verified' => $requestedUser->hasVerifiedEmail(),
            'email' => $requestedUser->email,
            'verified_at' => $requestedUser->email_verified_at?->toDateTimeString()
        ], 'Verification status fetched successfully', 200);
    }


    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        //
    }

    public function updateMe(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'fullName'   => ['nullable', 'string', 'min:1'],
            'phone'  => ['nullable', 'string'],
            'email'  => ['nullable', 'email'],
            'avatar' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:5120'],
        ]);

        if (array_key_exists('fullName', $validated) && $validated['fullName'] !== null) {
            $user->name = $validated['fullName'];
        }
        if (array_key_exists('phone', $validated)) {
            $user->phone = $validated['phone'];
        }
        if (array_key_exists('email', $validated)) {
            $user->email = $validated['email'];
        }
        if ($request->hasFile('avatar')) {
            $path = $this->saveImage($request->file('avatar'), 'avatars');
            if ($path) {
                $user->avatar = $path;
            }
        }

        $user->save();

        return $this->updatedResponse([
            'id'     => $user->id,
            'name'   => $user->name,
            'email'  => $user->email,
            'phone'  => $user->phone,
            'avatar' => $user->avatar,
        ], 'Profile updated successfully');
    }
}
