<?php

namespace App\Http\Controllers;

use App\Http\Requests\JobPostRequest;
use App\Jobs\PostToFacebookJob;
use App\Models\JobPost;
use App\Traits\ApiResponse;
use App\Traits\ImageSaver;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Jobs\PostToTradeMeJob;

class JobPostController extends Controller
{
    use ApiResponse, ImageSaver;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $limit = (int) $request->input('limit', 10);
        $limit = min($limit, 100);

        $query = JobPost::with(['clients', 'candidates']);

        if ($request->filled('search')) {
            $searchTerm = $request->string('search')->toString();
            $query->where(function ($q) use ($searchTerm) {
                $q->where('title', 'like', "%{$searchTerm}%")
                  ->orWhere('description', 'like', "%{$searchTerm}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', (string) $request->string('status')->toString());
        }
        if ($request->filled('exclude_status')) {
            $query->where('status', '!=', (string) $request->string('exclude_status')->toString());
        }

        $jobPosts = $query->orderByDesc('id')->cursorPaginate($limit);

        return $this->successResponse(
            [
                'jobs'        => $jobPosts->items(),
                'next_cursor' => $jobPosts->nextCursor()?->encode(),
                'prev_cursor' => $jobPosts->previousCursor()?->encode(),
                'per_page'    => $jobPosts->perPage(),
                'has_more'    => $jobPosts->hasMorePages(),
            ],
            'Job posts fetched successfully',
            200
        );
    }

    /**
     * Returns count for active and new jobs
     */
    public function stats(Request $request)
    {
        // Use Eloquent clones for clean, readable counts.
        $base    = JobPost::query(); // status is an enum: draft/published/closed/archived
        $active  = (clone $base)->where('status', 'published')->count();
        $new     = (clone $base)->where('status', 'draft')->count();
        $pending = $new; // per your spec
        $total   = (clone $base)->count();

        return $this->successResponse([
            'active_jobs'  => $active,
            'new_jobs'     => $new,
            'pending_jobs' => $pending,
            'total_jobs'   => $total,
        ], 'Job stats fetched successfully', 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(JobPostRequest $request)
    {
        // 1) validate first (throws 422 automatically if bad)
        $validated = $request->validated();

        // 2) normalise empty strings to null so DB “NOT NULL” / numeric casts don’t choke
        $validated = collect($validated)->map(function ($v) {
            return $v === '' ? null : $v;
        })->toArray();

        // 3) file (optional)
        if ($request->hasFile('facebook_image')) {
            $validated['facebook_image'] = $this->saveImage($request->file('facebook_image'), 'jobs');
        }

        // 4) merge defaults
        $jobData = array_merge([
            'status'       => 'draft',
            'recruiter_id' => Auth::id(),
        ], $validated);

        try {
            DB::beginTransaction();

            $jobPost = JobPost::create($jobData);

            if ($request->has('clients')) {
                $jobPost->clients()->attach($request->input('clients'));
            }
            if ($request->has('candidates')) {
                $jobPost->candidates()->attach($request->input('candidates'));
            }

            if ($request->boolean('posted_to_facebook')) {
                DB::afterCommit(fn () => PostToFacebookJob::dispatch($jobPost->id));
            }

            if ($request->boolean('posted_to_trademe')) {
                DB::afterCommit(fn () => PostToTradeMeJob::dispatch($jobPost->id));
            }

            DB::commit();

            // ✅ pass the model directly; ApiResponse will wrap it as { data: <model> }
            return $this->successResponse($jobPost, 'Job Post Successfully Created!', 201);

        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Job post creation failed', [
                'error' => $e->getMessage(),
                'line'  => $e->getLine(),
                'file'  => $e->getFile(),
            ]);

            // When APP_DEBUG=true, show the actual message so the FE can see it
            $msg = config('app.debug') ? $e->getMessage() : 'Failed to create job post. Please try again.';
            return $this->errorResponse([], $msg, 500);
        }
    }


    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $jobPost = JobPost::with(['clients', 'candidates'])->find($id);

        return $this->successResponse(['data' => $jobPost], 'job post successfully fetched!', 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update($id, JobPostRequest $request)
    {
        $jobPost = JobPost::findOrFail($id);
        if (!auth()->user()->can('update', $jobPost)) {
            return $this->errorResponse([], 'You are not authorized to update this job post', 403);
        }

        DB::beginTransaction();
        try {
            $validated = $request->validated();

            if ($request->hasFile('facebook_image')) {
                $validated['facebook_image'] = $this->saveImage($request->file('facebook_image'), 'jobs');
            }

            if (isset($validated['status']) && $validated['status'] !== $jobPost->status) {
                $this->handleStatusChange($jobPost, $validated['status']);
            }

            $jobPost->update($validated);

            if ($request->has('clients')) {
                $jobPost->clients()->sync($request->input('clients'));
            }
            if ($request->has('candidates')) {
                $jobPost->candidates()->sync($request->input('candidates'));
            }

            if ($request->boolean('posted_to_facebook') && empty($jobPost->facebook_post_id)) {
                DB::afterCommit(function () use ($jobPost) {
                    PostToFacebookJob::dispatch($jobPost->id);
                });
            }

            if ($request->boolean('posted_to_trademe') /* && empty($jobPost->trademe_listing_id) */) {
                DB::afterCommit(function () use ($jobPost) {
                    PostToTradeMeJob::dispatch($jobPost->id);
                });
            }

            DB::commit();

            return $this->successResponse(['data' => $jobPost], 'Job post updated successfully', 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Job post update failed', [
                'job_post_id' => $id,
                'error'       => $e->getMessage(),
            ]);
            return $this->errorResponse([], 'Failed to update job post. Please try again.', 500);
        }
    }

    protected function handleStatusChange(JobPost $jobPost, string $newStatus)
    {
        if ($newStatus === 'published' && $jobPost->status !== 'published') {
            $jobPost->published_at = now();
        }

        if ($newStatus === 'closed' && $jobPost->status !== 'closed') {
            $jobPost->closed_at = now();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            $jobPost = JobPost::findOrFail($id);

            if (!auth()->user()->can('delete', $jobPost)) {
                return $this->errorResponse([], 'You are not authorized to delete this job post', 403);
            }

            if ($jobPost->status === 'published') {
                return $this->errorResponse([], 'Cannot delete published job posts. Close it first.', 422);
            }

            DB::transaction(function () use ($jobPost) {
                $jobPost->delete();
            });

            return $this->successResponse([], 'Job Post successfully deleted', 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->errorResponse([], 'Job post not found', 404);
        }
    }

    public function repostOrComplete($id, Request $request)
    {
        $action = (string) $request->string('action')->toString();
        if (!in_array($action, ['repost','completed'], true)) {
            return $this->errorResponse([], 'Invalid action', 422);
        }

        $jobPost = JobPost::findOrFail($id);
        if (!auth()->user()->can('update', $jobPost)) {
            return $this->errorResponse([], 'You are not authorized to update this job post', 403);
        }

        DB::beginTransaction();
        try {
            if ($action === 'completed') {
                if ($jobPost->status !== 'closed') {
                    $this->handleStatusChange($jobPost, 'closed');
                    $jobPost->status = 'closed';
                }
            } else {
                $base = $jobPost->application_deadline ? Carbon::parse($jobPost->application_deadline) : Carbon::now();
                if ($base->isPast()) {
                    $base = Carbon::now();
                }
                $jobPost->application_deadline = $base->copy()->addMonth()->toDateString();
            }

            $jobPost->save();
            DB::commit();
            return $this->successResponse(['data' => $jobPost], 'Action applied successfully', 200);
        } catch (\Throwable $e) {
            DB::rollBack();
            return $this->errorResponse([], 'Failed to apply action', 500);
        }
    }
}
