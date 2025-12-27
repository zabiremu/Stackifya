<?php

namespace App\Observers;

use App\Models\Candidate;
use App\Models\ProfileSubmission;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProfileSubmissionObserver
{
    /**
     * Handle the ProfileSubmission "created" event.
     */
    public function created(ProfileSubmission $submission): void
    {
        // Normalize payload to array
        $p = is_array($submission->payload)
            ? $submission->payload
            : (json_decode((string)$submission->payload, true) ?? []);

        // --------- Basic candidate fields (map from payload) -----------------
        $fullName = trim(implode(' ', array_filter([
            $p['first_name']  ?? null,
            $p['middle_name'] ?? null,
            $p['last_name']   ?? null,
        ])));

        $email = $p['driver_profile_email'] ?? null;
        $phone = $p['phone_number'] ?? null;

        // Base "path" for traceability (best effort)
        $basePath = 'submissions/' . ($submission->profile_id ?? $submission->id);

        $candidateData = [
            'name'                   => $fullName ?: null,
            'phone'                  => $phone,
            'email'                  => $email,
            'include_in_roster'      => 'In Progress',
            'area'                   => $p['driver_profile_area_code'] ?? ($p['area'] ?? null),
            'industry'               => $this->implodeValues($p['driver_profile_industry'] ?? null),
            'class'                  => $this->implodeValues($p['driver_profile_license_class'] ?? null),
            'hourly_rate'            => $this->numberOrNull($p['driver_profile_salary'] ?? null),
            'independent_contractor' => $this->ynToBit($p['builder_profile_own_tool'] ?? null),
            'opted_out_kiwisaver'    => (int)($p['opted_out_kiwisaver'] ?? 0),
            'moj'                    => (int)($p['moj'] ?? 0),
            'drug_screening'         => (int)($p['drug_screening'] ?? 0),
            'notes'                  => $this->buildNotes($p),

            // images on candidate row
            'candidate_image'        => $this->cleanPath($p['candidate_image'] ?? null),
            'drivers_license'        => $this->cleanPath($p['driver_license_front'] ?? null),
            'drivers_license_back'   => $this->cleanPath($p['driver_license_back'] ?? null),

            'item_type'              => 'candidate',
            'path'                   => $basePath,
        ];

        // --------- Pivot IDs (optional; only sync if provided) ---------------
        $roleIds     = $this->onlyIntIds(Arr::wrap($p['role_list_ids']     ?? []));
        $classIds    = $this->onlyIntIds(Arr::wrap($p['class_list_ids']    ?? []));
        $areaIds     = $this->onlyIntIds(Arr::wrap($p['area_list_ids']     ?? []));
        $industryIds = $this->onlyIntIds(Arr::wrap($p['industry_list_ids'] ?? []));

        // --------- Documents (store all these as attachments) ----------------
        $attachments = [];

        // Singles
        foreach (['visa_upload', 'candidate_cv', 'passport_or_birth_cert'] as $key) {
            if (!empty($p[$key])) {
                $norm = $this->cleanPath($p[$key]);
                if ($norm) $attachments[] = $norm;
            }
        }
        // Multiples
        foreach (Arr::wrap($p['other_documents'] ?? []) as $path) {
            $norm = $this->cleanPath($path);
            if ($norm) $attachments[] = $norm;
        }

        // --------- Upsert + relate in one transaction ------------------------
        DB::transaction(function () use (
            $candidateData, $email, $phone,
            $roleIds, $classIds, $areaIds, $industryIds,
            $attachments,
             $submission
        ) {
            // Prefer matching by email/phone; else create a new record.
            $match = array_filter([
                'email' => $email,
                'phone' => $phone,
            ], fn ($v) => filled($v));

            /** @var Candidate $candidate */
            $candidate = $match
                ? Candidate::firstOrNew($match)
                : new Candidate();

            // Fill new fields but don't overwrite existing populated values.
            foreach ($candidateData as $k => $v) {
                if (!is_null($v) && is_null($candidate->{$k})) {
                    $candidate->{$k} = $v;
                }
            }
          // Ensure we set profile_submission_id appropriately
            if (!$candidate->exists) {
                // brand new candidate — always link to this submission
                $candidate->profile_submission_id = $submission->id;
            } else {
                // existing candidate — set it only if not already set
                if (is_null($candidate->profile_submission_id)) {
                    $candidate->profile_submission_id = $submission->id;
                }
            }

            if (!$candidate->exists && empty($candidate->name)) {
                $candidate->name = $candidateData['name'] ?: 'Unnamed Candidate';
            }
            $candidate->save();

            // Sync pivots only when IDs are provided (avoid unintended detach)
            if (!empty($roleIds))     $candidate->roles()->sync($roleIds);
            if (!empty($classIds))    $candidate->classes()->sync($classIds);
            if (!empty($areaIds))     $candidate->areas()->sync($areaIds);
            if (!empty($industryIds)) $candidate->industry()->sync($industryIds);

            // Add documents; avoid duplicates with firstOrCreate on file_path
            foreach ($attachments as $path) {
                [$mime, $size, $original] = $this->probePublicDisk($path);

                $candidate->documents()->firstOrCreate(
                    ['file_path' => $path],
                    [
                        'original_name' => $original,
                        'file_type'     => $mime,
                        'file_size'     => $size,
                    ]
                );
            }
        });

        logger()->info('Candidate upserted from ProfileSubmission', [
            'submission_id' => $submission->id,
            'email' => $email,
            'phone' => $phone,
        ]);
    }

    // ===================== helpers =====================

    private function implodeValues($val): ?string
    {
        if (is_array($val)) {
            $val = array_filter($val, fn($v) => filled($v));
            return empty($val) ? null : implode(', ', $val);
        }
        return filled($val) ? (string)$val : null;
    }

    private function numberOrNull($v): ?float
    {
        if (!filled($v)) return null;
        $n = (float)preg_replace('/[^\d.\-]/', '', (string)$v);
        return is_finite($n) ? $n : null;
    }

    private function ynToBit($v): int
    {
        if (is_null($v)) return 0;
        $s = Str::lower((string)$v);
        return in_array($s, ['y', 'yes', '1', 'true'], true) ? 1 : 0;
    }

    private function buildNotes(array $p): ?string
    {
        $bits = [];
        if (!empty($p['driver_profile_ppe']))            $bits[] = 'PPE: ' . $this->implodeValues($p['driver_profile_ppe']);
        if (!empty($p['driver_profile_qualifications'])) $bits[] = 'Qualifications: ' . $this->implodeValues($p['driver_profile_qualifications']);
        if (!empty($p['driver_profile_gearbox']))        $bits[] = 'Gearbox: ' . $this->implodeValues($p['driver_profile_gearbox']);
        if (!empty($p['machinery']))                     $bits[] = 'Machinery: ' . $this->implodeValues($p['machinery']);
        if (!empty($p['work_experience']))               $bits[] = 'Work Exp: ' . $this->implodeValues($p['work_experience']);
        if (!empty($p['iea_max_lift']))                  $bits[] = 'Max lift: ' . $p['iea_max_lift'];
        return empty($bits) ? null : implode(' | ', $bits);
    }

    /**
     * Remove any accidental leading "storage/" and leading slashes.
     * Stores raw path like "submissions/1/visa_upload/abc.pdf"
     */
    private function cleanPath(?string $p): ?string
    {
        if (!$p) return null;
        return ltrim(preg_replace('#^storage/#', '', $p), '/');
    }

    private function onlyIntIds(array $ids): array
    {
        return array_values(array_filter(array_map('intval', $ids), fn ($i) => $i > 0));
    }

    /**
     * Probe the public disk for mime & size. Fallback gracefully if missing.
     */
    private function probePublicDisk(string $path): array
    {
        try {
            $disk = Storage::disk('public');
            $mime = $disk->mimeType($path) ?? null;
            $size = $disk->size($path) ?? null;
        } catch (\Throwable $e) {
            $mime = null;
            $size = null;
        }
        return [$mime, $size, basename($path)];
    }
    /**
     * Handle the ProfileSubmission "updated" event.
     */
    public function updated(ProfileSubmission $profileSubmission): void
    {
        //
    }

    /**
     * Handle the ProfileSubmission "deleted" event.
     */
    public function deleted(ProfileSubmission $profileSubmission): void
    {
        //
    }

    /**
     * Handle the ProfileSubmission "restored" event.
     */
    public function restored(ProfileSubmission $profileSubmission): void
    {
        //
    }

    /**
     * Handle the ProfileSubmission "force deleted" event.
     */
    public function forceDeleted(ProfileSubmission $profileSubmission): void
    {
        //
    }
}
