<?php
namespace App\Services;

use App\Models\Job;

class TradeMeMapper
{
    /**
     * Map our Job model to /v1/Jobs/Positions.json payload.
     * Minimal viable: Title, PublishedState, one PositionListing with core fields.
     */
    public static function positionFromJob(Job $job, array $opts = []): array
    {
        // fallbacks / options
        $categoryId = (int)($opts['category_id'] ?? (int)config('services.trademe.jobs_category_id', 0)); // or map from job.industry
        $districtId = (int)($opts['district_id'] ?? 1); // TODO: map from job.location
        $published  = (string)($opts['published_state'] ?? TradeMeEnums::EXTERNAL); // Draft|External
        $refId      = (string)($opts['reference_id'] ?? 'JOB-'.$job->id);

        // contact defaults
        $contactName  = $opts['contact_name']  ?? ($job->contact_name  ?? 'Hiring Manager');
        $contactEmail = $opts['contact_email'] ?? ($job->contact_email ?? 'jobs@example.com');
        $applyUrl     = $opts['application_url'] ?? route('jobs.apply', ['job' => $job->id]); // or external ATS URL

        // pay
        $payType = $opts['pay_type'] ?? TradeMeEnums::SALARY; // Salary|Hourly
        $payMin  = $opts['pay_min']  ?? ($job->salary_min ?? null);
        $payMax  = $opts['pay_max']  ?? ($job->salary_max ?? null);

        // employment
        $empType     = $opts['employment_type']      ?? TradeMeEnums::FULL_TIME;
        $empDuration = $opts['employment_duration']  ?? TradeMeEnums::PERMANENT;

        // descriptions — TM supports multiple typed descriptions; keep one "Main" text
        $descText = strip_tags($job->description ?? $job->summary ?? $job->title);

        $payload = [
            'Title'          => $job->title,
            'PositionListings' => [[
                // omit PositionListingId when creating a new listing
                'ShortDescription' => mb_substr($job->summary ?? $job->title, 0, 140),
                'ReferenceId'      => $refId,
                'PayAndBenefits'   => $job->benefits ?? null,
                'ContactDetails'   => [
                    'ContactName'               => $contactName,
                    'PreferredApplicationMethod'=> $applyUrl ? 'External' : 'Email',
                    'EmailAddress'              => $contactEmail,
                    'ApplicationUrl'            => $applyUrl,
                    // optional phones:
                    // 'PhoneNumbers' => [['Prefix'=>'', 'Number'=>'' ]]
                ],
                'Descriptions'     => [[
                    'Type' => 'Main',
                    'Text' => $descText,
                ]],
                // Promotions, PhotoIds, VideoKey, SalaryOptIn ... all optional
            ]],
            'PositionCompanyName'   => $job->company_name ?? ($opts['company_name'] ?? null),
            'CategoryIds'           => $categoryId ? [ $categoryId ] : null, // TM currently supports one
            'PayType'               => $payType,
            'PayMin'                => $payMin,
            'PayMax'                => $payMax,
            'EmploymentDurationType'=> $empDuration,
            'EmploymentType'        => $empType,
            'Locations'             => [[ 'DistrictId' => $districtId ]],
            'PublishedState'        => $published, // Draft | External
            'IsEntryLevel'          => (bool)($job->is_entry_level ?? false),
            'IsWorkFromHome'        => (bool)($job->is_remote ?? false),
            // 'DraftId'            => null, // if you use job smart drafts
        ];

        // Remove nulls to keep payload clean
        $clean = static::arrayFilterNull($payload);

        return $clean;
    }

    private static function arrayFilterNull(array $a): array
    {
        foreach ($a as $k => $v) {
            if (is_array($v)) {
                $a[$k] = static::arrayFilterNull($v);
            }
            if ($a[$k] === null) unset($a[$k]);
        }
        return $a;
    }
}
